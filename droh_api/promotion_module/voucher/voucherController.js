var mongoose = require("mongoose");
var Helper = require("../../helper/helper");
var CustomError = require("../../helper/error");
var logger = require("../../helper/logger");
var logController = {
  funcName: "",
  fileName: "voucherModule",
  type: "controller"
};
var logObj = "";
var ObjectID = mongoose.Types.ObjectId;
const VoucherModel = require("./voucherModel");
var config = require("../../config/config.json");
var moment = require("moment");
var ImageModel = require("../../models/image");

var PromotionCtrl = require("../promotion/promotionController");
const ExchangeModel = require("../exchange/exchangeVoucher");
var _ = require("underscore");
const UserGroupMapping = require("../../groups_user/groupMapping/groupMapping.js");
const PromotionModel = require("../promotion/promotionModel");
const VoucherTypeModel = require("./voucherType");
const PointAccountModel = require("../point/pointModel");
const HisPointAccModel = require("../point/hisPointModel");
const { setValueFromKey, durationList } = require("../../helper/redis_connect");

const UrBoxVoucher = require("./urBoxVoucher");

const addSpecialUserField = compareArray => ({
  $size: {
    $setIntersection: ["$userGroups", compareArray]
  }
});

const getUserInGroupQuery = user => {
  return [
    {
      $match: {
        user,
        delete: false
      }
    },
    {
      $lookup: {
        from: "open_user_groups",
        localField: "groups",
        foreignField: "_id",
        as: "groups"
      }
    },
    {
      $project: {
        _id: false,
        groups: {
          $filter: {
            input: "$groups",
            as: "item",
            cond: {
              $eq: ["$$item.active", true]
            }
          }
        }
      }
    }
  ];
};

const getSortQuery = priority => {
  let result = {};
  switch (priority) {
    case "popular": {
      result = {
        used: -1
      };
      break;
    }
    case "highest": {
      result = {
        rewards: -1
      };
      break;
    }
    case "lowest": {
      result = {
        rewards: 1
      };
      break;
    }
    default: {
      result = {
        created_time: -1
      };
    }
  }
  return result;
};

// /api/voucher/mobile/list?category_id=5c495e23028ca107bc6493bd&point_range=200,300&priority=popular
// param category_id (String) id của category
// param point_range (Array) mảng 2 phần tử, lần lượt là thấp nhất => cao nhất
// param priority (String) enum [newest, popular, highest, lowest]

const LOWEST_POINT = 0;
const HIGHEST_POINT = 3000;
const getQuery = (userPointBalance, pointRange, categoryId = "") => {
  let result = {
    voucherTypeId: {
      $ne: null
    },
    active: true,
    rewards: {
      $gte: pointRange[0]
    },
    $and: [
      {
        $or: [{ pointType: "royal_tea", rewards: { $lte: userPointBalance } }, { pointType: { $ne: "royal_tea" } }]
      },
      {
        $or: [
          {
            urboxInfo: { $exists: true },
            urbox_update_time: { $exists: true },
            isUrBox: true,
            cmpUsedToTotal: -1
          },
          {
            cmpUsedToTotal: 1
          }
        ]
      },
      {
        $or: [
          {
            unshowMobile: false
          },
          {
            unshowMobile: {
              $exists: false
            }
          }
        ]
      },
      {
        $or: [
          {
            end: {
              $gt: new Date()
            }
          },
          {
            isUrBox: true,
            end: {
              $exists: false
            }
          }
        ]
      },
      {
        $or: [
          {
            userGroup_count: 0
          },
          {
            specialUser: {
              $gte: 1
            }
          }
        ]
      }
    ]
  };
  if (pointRange.length >= 2) {
    result["rewards"]["$lte"] = pointRange[1];
  }
  if (categoryId !== "") {
    result["voucherTypeId"] = ObjectID(categoryId);
  }
  return result;
};

module.exports = {
  PATCH: async function(req, res, next) {
    var data = req.body.one_health_msg;
    if (!data) return Helper.ResponseFormat(res, false, {}, CustomError.GetError("002"));

    try {
      var currentUserId = req.user._id;
      var update = {
        time: new Date(),
        user: currentUserId
      };
      const promiseArr = [];
      if (data._id) {
        data.update.push(update);
        var id = JSON.parse(JSON.stringify(data._id));
        delete data._id;
        const updateVoucherPromise = VoucherModel.Model.update(
          {
            _id: id
          },
          {
            $set: data
          },
          {
            new: true
          }
        );
        const clearCachePromise = VoucherModel.Model.clearAllCaches();
        promiseArr.push(updateVoucherPromise);
        promiseArr.push(clearCachePromise);
        const [result, clearCache] = await Promise.all(promiseArr);
        return Helper.ResponseFormat(res, true, result);
      } else {
        data.update = [update];
        data.createdById = currentUserId;
        const createVoucherPromise = VoucherModel.Model.create(data);
        const clearCachePromise = VoucherModel.Model.clearAllCaches();
        promiseArr.push(createVoucherPromise);
        promiseArr.push(clearCachePromise);
        const [result, clearCache] = await Promise.all(promiseArr);
        return Helper.ResponseFormat(res, true, result);
      }
    } catch (error) {
      console.log("error", error);

      return Helper.ResponseFormat(res, false, {}, CustomError.GetError("002"));
    }
  },

  GETLIST: async function(req, res, next) {
    try {
      var headers = req.headers || {};

      const limit = parseInt(headers["limit"]) || 10;
      const page = parseInt(headers["page"]) || 1;
      let active = headers["active"] || "true";
      let start = headers["start"] || null;
      let end = headers["end"] || null;
      const sort = {
        created_time: -1
      };

      var skip = (page - 1) * limit;
      var fields = {
        start: 1,
        end: 1,
        title: 1,
        image: 1,
        rewards: 1,
        active: 1,
        total: 1,
        created_time: 1,
        used: 1,
        delete: 1,
        isUrBox: 1,
        urboxInfo: 1,
        voucher_type_info: {
          $arrayElemAt: ["$voucher_type_info", 0]
        }
      };
      var filter = {
        delete: false
        // $or: [
        //   {
        //     end: { $exists: false }
        //   }
        // ]
      };

      if (active == "true") filter["active"] = true;
      if (active == "false") filter["active"] = false;

      if (start) {
        start = new Date(start).setHours(0, 0, 0, 1);
        filter["created_time"] = {
          $gte: start
        };
      }

      if (end) {
        end = new Date(end).setHours(23, 59, 59, 59);
        if (filter["created_time"]) {
          filter["created_time"]["$lte"] = end;
        } else {
          filter["created_time"] = {
            $lte: end
          };
        }
      }

      // if (start && end) {
      //   start = new Date(start).setHours(0, 0, 0, 1);
      //   end = new Date(end).setHours(23, 59, 59, 59);
      //   filter["$or"].push({
      //     end: { $exists: true },
      //     end: {
      //       $gte: new Date(start),
      //       $lte: new Date(end)
      //     }
      //   });
      // } else {
      //   if (start) {
      //     start = new Date(start).setHours(0, 0, 0, 1);
      //   } else {
      //     start = new Date();
      //     start.setFullYear(2000, 1, 1);
      //     start.setHours(0, 0, 0, 1);
      //   }
      //   if (end) {
      //     end = new Date(end).setHours(23, 59, 59, 59);
      //   } else {
      //     end = new Date().setHours(23, 59, 59, 59);
      //   }
      //   filter["$or"].push({
      //     end: { $exists: true },
      //     end: {
      //       $gte: new Date(start),
      //       $lte: new Date(end)
      //     }
      //   });
      // }
      // else {
      //   // let currentDate = new Date();
      //   // filter["$or"] = [
      //   //   { end: { $exists: false } },
      //   //   { end: { $gte: currentDate } }
      //   // ];
      // }
      // console.log("filter", JSON.stringify(filter, null, 2));
      const promiseArr = [];
      const countPromise = VoucherModel.Model.count(filter);
      const dataPromise = VoucherModel.Model.aggregate([
        {
          $match: filter
        },
        {
          $sort: sort
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        },
        {
          $lookup: {
            from: "voucher_types",
            localField: "voucherTypeId",
            foreignField: "_id",
            as: "voucher_type_info"
          }
        },
        {
          $project: fields
        }
      ]);
      promiseArr.push(dataPromise);
      promiseArr.push(countPromise);
      const [data, totals] = await Promise.all(promiseArr);
      var reData = {
        data,
        totals
      };
      return Helper.ResponseFormat(res, true, reData);
      // return .then(function(counts) {
      //   // VoucherModel.Model.aggregate()
      //   //     .match(filter)
      //   //     .sort(sort)
      //   //     .skip(skip)
      //   //     .limit(limit)
      //   //     .project(fields)
      //   //     .exec(function (err, data) {
      //   //         console.log('page', data)
      //   //         var reData = {
      //   //             data: data,
      //   //             totals: counts
      //   //         }
      //   //         return Helper.ResponseFormat(res, true, reData)
      //   //     })

      //   return VoucherModel.Model.aggregate([{
      //       $match: filter
      //     },
      //     {
      //       $sort: sort
      //     },
      //     {
      //       $skip: skip
      //     },
      //     {
      //       $limit: limit
      //     },
      //     {
      //       $lookup: {
      //         from: "voucher_types",
      //         localField: "voucherTypeId",
      //         foreignField: "_id",
      //         as: "voucher_type_info"
      //       }
      //     },
      //     {
      //       $project: fields
      //     }
      //   ]).exec(function(err, data) {
      //     // console.log("page", data);
      //     var reData = {
      //       data: data,
      //       totals: counts
      //     };
      //     return Helper.ResponseFormat(res, true, reData);
      //   });
      // });
    } catch (error) {
      console.log("error", error);
    }
  },
  DETAIL: function(req, res, next) {
    try {
      var id = req.params.id;

      VoucherModel.Model.findById(id).then(function(data) {
        var result = JSON.parse(JSON.stringify(data));
        ImageModel.Model.findOne({
          _id: data.image
        }).then(function(img) {
          // console.log("img === ", img);
          if (img) result.imageUrl = config.image.url + img.url;

          return Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (error) {
      console.log("error", error);
    }
  },

  MOBILE_SUMMARY: async (req, res, next) => {
    try {
      const royalTeaPoint = await HisPointAccModel.GetPoint("royal_tea", req.user._id);
      let userInGroups = await UserGroupMapping.Model.aggregate(getUserInGroupQuery(req.user._id));
      let voucherInGroup = (userInGroups.groups || []).map(item => item._id);
      const currentDate = new Date();
      let aggregateCond = [
        {
          $addFields: {
            userGroup_count: {
              $size: "$userGroups"
            },
            specialUser: addSpecialUserField(voucherInGroup),
            cmpUsedToTotal: {
              $cmp: ["$total", "$used"]
            }
          }
        },
        {
          $match: {
            voucherTypeId: {
              $ne: null
            },
            active: true,
            $and: [
              // Ẩn voucher royal_tea cao hơn điểm người dùng đang có
              {
                $or: [{ pointType: "royal_tea", rewards: { $lte: royalTeaPoint } }, { pointType: { $ne: "royal_tea" } }]
              },
              // Ẩn voucher vượt quá số lần sử dụng cho phép
              {
                $or: [
                  {
                    urboxInfo: { $exists: true },
                    urbox_update_time: { $exists: true },
                    isUrBox: true,
                    cmpUsedToTotal: -1
                  },
                  {
                    cmpUsedToTotal: 1
                  }
                ]
              },
              {
                $or: [
                  {
                    unshowMobile: false
                  },
                  {
                    unshowMobile: {
                      $exists: false
                    }
                  }
                ]
              },
              // Lọc voucher còn hạn sử dụng
              {
                $or: [
                  {
                    end: {
                      $gt: currentDate
                    }
                  },
                  {
                    isUrBox: true,
                    end: {
                      $exists: false
                    }
                  }
                ]
              },
              // Lọc voucher áp dụng chỉ cho 1 nhóm người dùng cố định
              {
                $or: [
                  {
                    userGroup_count: 0
                  },
                  {
                    specialUser: {
                      $gte: 1
                    }
                  }
                ]
              }
            ]
          }
        },
        {
          $lookup: {
            from: "voucher_types",
            localField: "voucherTypeId",
            foreignField: "_id",
            as: "voucherTypeId"
          }
        },
        {
          $project: {
            voucherTypeId: {
              $arrayElemAt: ["$voucherTypeId", 0]
            }
          }
        },
        {
          $group: {
            _id: {
              id: "$voucherTypeId._id",
              name: "$voucherTypeId.name",
              icon: "$voucherTypeId.icon_image"
            },
            count: {
              $sum: 1
            }
          }
        },
        {
          $project: {
            _id: 0,
            typeId: "$_id.id",
            typeName: "$_id.name",
            icon: "$_id.icon",
            total: "$count"
          }
        },
        {
          $lookup: {
            from: "images",
            localField: "icon",
            foreignField: "_id",
            as: "icon"
          }
        },
        {
          $project: {
            typeId: "$typeId",
            typeName: "$typeName",
            icon: {
              $arrayElemAt: ["$icon", 0]
            },
            total: "$total"
          }
        },
        {
          $project: {
            typeId: "$typeId",
            typeName: "$typeName",
            icon: "$icon.url",
            total: "$total"
          }
        },
        {
          $match: {
            typeId: {
              $ne: null
            },
            typeName: {
              $ne: null
            }
          }
        }
      ];
      // console.log("test cond", JSON.stringify(aggregateCond));
      let summary = await VoucherModel.Model.aggregate(aggregateCond);
      let finalResult = [];
      for (const item of summary) {
        let newItem = {
          ...item
        };
        let queryCond = [
          {
            $sort: {
              used: -1
            }
          },
          {
            $addFields: {
              userGroup_count: {
                $size: "$userGroups"
              },
              specialUser: addSpecialUserField(voucherInGroup)
            }
          },
          {
            $match: {
              active: true,
              voucherTypeId: newItem.typeId,
              $and: [
                {
                  $or: [
                    { pointType: "royal_tea", rewards: { $lte: royalTeaPoint } },
                    { pointType: { $ne: "royal_tea" } }
                  ]
                },
                {
                  $or: [
                    {
                      unshowMobile: false
                    },
                    {
                      unshowMobile: {
                        $exists: false
                      }
                    }
                  ]
                },
                {
                  $or: [
                    {
                      end: {
                        $gt: currentDate
                      }
                    },
                    {
                      end: {
                        $exists: false
                      }
                    }
                  ]
                },
                {
                  $or: [
                    {
                      userGroup_count: 0
                    },
                    {
                      specialUser: {
                        $gte: 1
                      }
                    }
                  ]
                }
              ]
            }
          },
          {
            $limit: 5
          },
          {
            $lookup: {
              from: "images",
              localField: "image",
              foreignField: "_id",
              as: "image"
            }
          },
          {
            $project: {
              title: "$title",
              rewards: "$rewards",
              isUrBox: 1,
              urboxInfo: 1,
              image: {
                $arrayElemAt: ["$image", 0]
              }
            }
          }
        ];
        let getData = await VoucherModel.Model.aggregate(queryCond);
        if (newItem && newItem.icon) {
          newItem["icon"] = config.image.url + newItem.icon;
        }
        newItem["datas"] = (getData || []).map(item => {
          // console.log("item", item);
          if (item.isUrBox) {
            item.image = {};
            item.image.url = item.urboxInfo.image;
            delete item["isUrBox"];
            delete item["urboxInfo"];
          } else if (item.image && item.image.url) {
            item.image.url = config.image.url + item.image.url;
          }
          return item;
        });
        finalResult.push(newItem);
      }
      if (req.redisKey) {
        await setValueFromKey(req.redisKey, finalResult, durationList.ONE_HOUR * 3);
      }
      return Helper.ResponseFormat(res, true, finalResult);
    } catch (error) {
      return Helper.exceptionHandler(res, error);
    }
  },
  MOBILE_LIST_V2: async (req, res, next) => {
    const royalTeaPoint = await HisPointAccModel.GetPoint("royal_tea", req.user._id);
    let userInGroups = await UserGroupMapping.Model.aggregate(getUserInGroupQuery(req.user._id));
    let voucherInGroup = (userInGroups.groups || []).map(item => item._id);
    let { query } = req;
    let category_id = query.category_id || "";
    let pointRange = query.point_range ? query.point_range.split(",").map(item => parseInt(item)) : [0];
    let matchCond = getQuery(royalTeaPoint, pointRange, category_id);
    let sortCond = getSortQuery(query.priority);
    let page = parseInt(query.page) || 1;
    let limit = parseInt(query.limit) || 20;
    let skip = (page - 1) * limit;
    let aggregateCond = [
      {
        $sort: sortCond
      },
      {
        $addFields: {
          userGroup_count: {
            $size: "$userGroups"
          },
          specialUser: addSpecialUserField(voucherInGroup),
          cmpUsedToTotal: {
            $cmp: ["$total", "$used"]
          }
        }
      },
      {
        $match: matchCond
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: "images",
          localField: "image",
          foreignField: "_id",
          as: "image"
        }
      },
      {
        $project: {
          title: "$title",
          rewards: "$rewards",
          isUrBox: 1,
          urboxInfo: 1,
          image: {
            $arrayElemAt: ["$image", 0]
          }
        }
      }
    ];
    let finalResult = [];
    // console.log("test", JSON.stringify(aggregateCond));
    let getData = await VoucherModel.Model.aggregate(aggregateCond);
    finalResult = (getData || []).map(item => {
      if (item.isUrBox) {
        item.image = {};
        item.image.url = item.urboxInfo.image;
      } else if (item.image && item.image.url) {
        item.image.url = config.image.url + item.image.url;
      }
      return item;
    });
    // console.log({ getData: getData.length, finalResult: finalResult.length });
    if (req.redisKey) {
      await setValueFromKey(req.redisKey, finalResult, durationList.ONE_HOUR * 3);
    }
    return Helper.ResponseFormat(res, true, finalResult);
  },
  MOBILE_LIST: async (req, res, next) => {
    try {
      var query = req.query || {};

      var limit = parseInt(query["limit"]) || 20,
        page = parseInt(query["page"]) || 1,
        sort = query["sort"] || {
          created_time: -1
        };

      var skip = (page - 1) * limit;
      var fields = {
        start: 1,
        end: 1,
        title: 1,
        image: 1,
        rewards: 1,
        total: 1,
        created_time: 1,
        used: 1,
        cmpTotalWithUsed: {
          $cmp: ["$total", "$used"]
        }
      };

      var today = new Date().setHours(0, 0, 0, 1);

      let data = await ExchangeModel.Model.aggregate([
        {
          $match: {
            buyer: req.user._id,
            voucher: {
              $exists: true
            }
          }
        },

        {
          $lookup: {
            from: "voucher",
            localField: "voucher",
            foreignField: "_id",
            as: "voucher"
          }
        },
        {
          $unwind: {
            path: "$voucher",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            "voucher._id": 1,
            "voucher.title": 1,
            "voucher.codeThirdParty": 1
          }
        },
        {
          $match: {
            "voucher.codeThirdParty": {
              $ne: null
            }
          }
        }
      ]);
      var ids;
      if (data) {
        ids = _.uniq(
          data.map(function(element) {
            return element.voucher._id;
          })
        );
      } else ids = null;
      // console.log("ids", data, ids);

      countinueGet(req, ids, sort, skip, limit, fields);
    } catch (error) {
      console.log("error", error);
    }

    async function countinueGet(req, ids, sort, skip, limit, fields) {
      var filterQuery = {
        $and: [
          {
            end: {
              $gte: new Date(today)
            }
          },
          {
            delete: false
          },
          {
            active: true
          },
          {
            $or: [
              {
                unshowMobile: false
              },
              {
                unshowMobile: {
                  $exists: false
                }
              }
            ]
          }
        ]
      };
      if (ids) {
        filterQuery["$and"].push({
          _id: {
            $nin: ids
          }
        });
      }

      let groupExits = await UserGroupMapping.GetGroupUserExit(req.user._id);
      if (groupExits) {
        filterQuery["$and"].push({
          $or: [
            {
              userGroups: {
                $in: groupExits
              }
            },
            {
              userGroups: {
                $exists: false
              }
            },
            {
              userGroups: []
            }
          ]
        });
      }

      let counts = await VoucherModel.Model.aggregate([
        {
          $match: filterQuery
        },
        {
          $project: fields
        },
        {
          $match: {
            cmpTotalWithUsed: {
              $gt: 0
            }
          }
        },
        {
          $count: "totals"
        }
      ]);
      // console.log("$total", counts);
      let totals = (counts && counts.length && counts[0].totals) || 0;
      let data = await VoucherModel.Model.aggregate([
        {
          $match: filterQuery
        },
        {
          $project: fields
        },
        {
          $match: {
            cmpTotalWithUsed: {
              $gt: 0
            }
          }
        },
        {
          $sort: sort
        },
        {
          $lookup: {
            from: "images",
            localField: "image",
            foreignField: "_id",
            as: "image"
          }
        },
        {
          $unwind: {
            path: "$image",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        }
      ]);

      // .project(fields)
      // .match({
      //     cmpTotalWithUsed: {
      //         $gt: 0
      //     }
      // })
      // .sort(sort)
      // .lookup({
      //     from: 'images',
      //     localField: 'image',
      //     foreignField: '_id',
      //     as: 'image'
      // })
      // .unwind({
      //     path: '$image',
      //     preserveNullAndEmptyArrays: true
      // })
      // .skip(skip)
      // .limit(limit)

      var reData = JSON.parse(JSON.stringify(data));

      reData.forEach(function(element) {
        element.type = "voucher";
        delete element.used;
        delete element.cmpTotalWithUsed;
        if (element.image && element.image.url) element.image.url = config.image.url + element.image.url;
      }, this);

      // console.log("data", reData.length);

      //to do get data from urBox

      if (reData.length == 0 || reData.length < 20) {
        // console.log("skip, totals", skip, totals);

        let urData = await UrBoxVoucher.getData(totals, page);
        reData = [...reData, ...urData];
      }
      //   console.log("data here", reData);

      return Helper.ResponseFormat(res, true, reData);
    }
  },
  DELETE: async function(req, res, next) {
    try {
      var currentUserId = req.user._id;
      var update = {
        time: new Date(),
        user: currentUserId
      };
      var id = req.params.id;
      if (!id) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError("002"));
      }
      const promiseArr = [];
      const updateVoucherPromise = VoucherModel.Model.update(
        {
          _id: id
        },
        {
          $set: {
            delete: true
          },
          $addToSet: {
            update: update
          }
        },
        {
          new: true
        }
      );
      const clearCachePromise = VoucherModel.Model.clearAllCaches();
      promiseArr.push(updateVoucherPromise);
      promiseArr.push(clearCachePromise);
      const [result, clearCache] = await Promise.all(promiseArr);
      return Helper.ResponseFormat(res, true, result);
    } catch (error) {
      console.log("error", error);

      return Helper.ResponseFormat(res, false, {}, CustomError.GetError("002"));
    }
  },
  MOBILE_DETAIL: async function(req, res, next) {
    try {
      var id = req.params.id;
      // let check = UrBoxVoucher.CheckIdUrBox(id);
      // if (check) {
      //   let result = await UrBoxVoucher.detail(id);
      //   return Helper.ResponseFormat(res, true, result);
      // }
      const fetchData = await VoucherModel.Model.findById(id, {
        update: 0,
        active: 0,
        delete: 0,
        createdById: 0,
        exChangeTime: 0,
        total: 0
      });
      if (!fetchData) {
        return PromotionCtrl.DetailMobile(req, res, next);
        // return Helper.exceptionHandler(res, new Error("Không tìm thấy thông tin voucher !"));
      }
      const voucherDetail = { ...fetchData._doc };
      if (voucherDetail.isUrBox) {
        voucherDetail["image"] = {
          url: voucherDetail.urboxInfo.image || ""
        };
        delete voucherDetail["urboxInfo"];
      } else {
        const imageInfo = await ImageModel.Model.findOne({
          _id: voucherDetail.image
        });
        if (imageInfo) {
          voucherDetail["image"] = {
            url: config.image.url + imageInfo.url
          };
        }
      }
      voucherDetail["type"] = "voucher";
      if (req.redisKey) {
        await setValueFromKey(req.redisKey, voucherDetail, durationList.ONE_HOUR * 3);
      }
      return Helper.ResponseFormat(res, true, voucherDetail);
    } catch (error) {
      console.log("err", error);
    }
  },
  GETTYPELIST: async (req, res, next) => {
    let page = parseInt(req.headers.page) || 1;
    let limit = parseInt(req.headers.limit) || 20;
    let sort = {
      createdDate: -1
    };
    let skip = (page - 1) * limit;
    let aggregateCond = [
      {
        $match: {
          deleted: false
        }
      },
      {
        $sort: sort
      },
      {
        $lookup: {
          from: "images",
          localField: "icon_image",
          foreignField: "_id",
          as: "icon_info"
        }
      },
      {
        $project: {
          name: 1,
          createdDate: 1,
          active: 1,
          isUrBox: 1,
          urBoxId: 1,
          icon_info: {
            $arrayElemAt: ["$icon_info", 0]
          }
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }
    ];
    // console.log("aggregateCond", aggregateCond);
    let typeList = await VoucherTypeModel.aggregate(aggregateCond);
    let totals = await VoucherTypeModel.count();
    let finalResult = {
      data: typeList,
      totals
    };
    return Helper.ResponseFormat(res, true, finalResult);
  },
  GETTYPEDETAIL: async (req, res, next) => {
    let id = req.params.id;
    if (id === "all") {
      let typeList = await VoucherTypeModel.find();
      return Helper.ResponseFormat(res, true, typeList);
    }
    let typeDetail = await VoucherTypeModel.findOne({
      _id: id
    });
    return Helper.ResponseFormat(res, true, typeDetail);
  },
  ADDNEWTYPE: async (req, res, next) => {
    let clientData = req.body.one_health_msg;
    // console.log("clientData", clientData);
    let { title, isUrBox, idUrBox, active } = clientData;
    let newVoucherType = {
      name: title,
      active,
      isUrBox
    };
    if (isUrBox) {
      newVoucherType["urBoxId"] = idUrBox;
    }
    try {
      let addStatus = await VoucherTypeModel.create(newVoucherType);
      return Helper.ResponseFormat(res, true, addStatus);
    } catch (error) {
      return Helper.ResponseFormat(res, false, {}, error.message);
    }
  },
  UPDATEVOUCHERTYPE: async (req, res, next) => {
    let id = req.params.id;
    let clientData = req.body.one_health_msg;
    let { title, isUrBox, idUrBox, active } = clientData;
    let updateData = {
      name: title,
      active,
      isUrBox
    };
    if (!isUrBox) {
      updateData["urBoxId"] = "";
    } else {
      updateData["urBoxId"] = idUrBox;
    }
    let updateStatus = await VoucherTypeModel.findOneAndUpdate(
      {
        _id: id
      },
      {
        $set: updateData
      }
    );
    return Helper.ResponseFormat(res, true, updateStatus);
  },
  DELETEVOUCHERTYPE: async (req, res, next) => {
    let id = req.params.id;
    let deleteStatus = await VoucherTypeModel.findOneAndUpdate(
      {
        _id: id
      },
      {
        deleted: true
      },
      {
        new: true
      }
    );
    return Helper.ResponseFormat(res, true, deleteStatus);
  }
};
