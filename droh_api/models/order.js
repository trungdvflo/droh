/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "order",
  type: "model"
};
var logObj = "";
var mongoose = require("mongoose");
try {
  var OrderModel = require("../schema/index")["order"];
  //console.log(UserModelDB)
} catch (ex) {
  console.log(ex);
}

// config
var limit = 100;
var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });

if (nconf.get("paging_option")) {
  var paging_option = nconf.get("paging_option");
  if (paging_option.limit) {
    limit = paging_option.limit;
  }
}

var imageConf = nconf.get("image");
var separateFolder = "\\";
if (nconf.get("separateFolder")) {
  separateFolder = nconf.get("separateFolder");
}
var url = "localhost/";
var physical_path =
  "C:" +
  separateFolder +
  "inetpub" +
  separateFolder +
  "wwwroot" +
  separateFolder;

if (imageConf) {
  if (imageConf.url) {
    url = imageConf.url;
  }

  if (imageConf.physical_path) {
    physical_path = imageConf.physical_path;
  }
}

var Order = {
  Model: OrderModel,
  GetList: function(callback, options) {
    logModel.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetAll!!!", logObj);
    try {
      var sort = { created_time: -1 };
      var offset = 0;
      var limitRecord = 100;
      var fields = {};
      var condition = {
        deleted: { $ne: 1 },
        categoryType : { $in : ['examination','normal','request_paraclinical'] }
      };
      var conditionSearch = {};
      var showAll = false;

      fields = {
        "user._id": 1,
        "service._id": 1,
        "service.title": 1,
        "service.service_img.url": 1,
        first_name: 1,
        last_name: 1,
        phone: 1,
        note: 1,
        status: 1,
        code: 1,
        total_money: 1,
        total_credit: 1,
        created_time:1,
        modified_time:1,
        order_status:1
      };

      if (options) {
        if (options.status) {
          condition["status"] = parseInt(options.status);
        }

        if (options.showAll) {
          showAll = true;
        }

        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limit;
        }

        if (options.user) {
          condition["user._id"] = mongoose.Types.ObjectId(options.user);
        }

        if (options.service) {
          condition["service._id"] = mongoose.Types.ObjectId(options.service);
        }

        if (options.search) {
          conditionSearch = {
            $text: { $search: '"' + options.search + '"' }
          };
        }

        if(options.category_type == 'take_blood'){
          condition["categoryType"] = options.category_type;
          fields.takeblood_info = 1;
        }
      }

      if (showAll) {
        limitRecord = 1000;
        offset = 0;
      } else {
        limitRecord = limit;
      }

      OrderModel.aggregate(
        [
          {
            $match: conditionSearch
          },
          {
            $lookup: {
              from: "users",
              localField: "user",
              foreignField: "_id",
              as: "user"
            }
          },
          {
            $unwind: {
              path: "$user",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "health_service",
              localField: "service",
              foreignField: "_id",
              as: "service"
            }
          },
          {
            $unwind: {
              path: "$service",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "images",
              localField: "service.service_img",
              foreignField: "_id",
              as: "service.service_img"
            }
          },
          {
            $unwind: {
              path: "$service.service_img",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $match: condition
          },
          {
            $sort: sort
          },
          {
            $skip: offset
          },
          {
            $limit: limitRecord
          },
          {
            $project: fields
          }
        ],
        function(err, result) {
          if (err) {
            callback(err);
            logger(err, logObj);
            Helper.ConsoleLog(err);
            return;
          }

          for (var i = 0; i < result.length; i++) {
            if (
              result[i].service.service_img &&
              result[i].service.service_img.url
            ) {
              if (result[i].service.service_img.url.indexOf(url) == -1) {
                result[i].service.service_img.url =
                  url + result[i].service.service_img.url;
              }
            }
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  FindOneByID: function(id, callback, options) {
    logModel.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByID!!!", logObj);
    try {
      var fields = {};
      var condition = {
        deleted: { $ne: 1 },
        _id: mongoose.Types.ObjectId(id)
      };

      fields = {
        "user._id": 1,
        "user.first_name": 1,
        "user.last_name": 1,
        "service._id": 1,
        "service.title": 1,
        "service.service_img.url": 1,
        "service.status": 1,
        "user.sex": 1,
        first_name: 1,
        payment_type: 1,
        last_name: 1,
        phone: 1,
        location: 1,
        note: 1,
        status: 1,
        code: 1,
        total_credit: 1,
        total_money: 1,
        discount: 1,
        created_time: 1,
        modified_time: 1,
        invoice: 1,
        send_patient: 1,
        paraclinicals: 1,
        categoryType: 1,
        profile: 1,
        takeblood_info:1
      };

      return OrderModel.aggregate(
        [
          {
            $lookup: {
              from: "users",
              localField: "user",
              foreignField: "_id",
              as: "user"
            }
          },
          {
            $unwind: {
              path: "$user",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "profiles",
              localField: "profile",
              foreignField: "_id",
              as: "profile"
            }
          },
          {
            $unwind: {
              path: "$profile",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "health_service",
              localField: "service",
              foreignField: "_id",
              as: "service"
            }
          },
          {
            $unwind: {
              path: "$service",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "invoices",
              localField: "invoice",
              foreignField: "_id",
              as: "invoice"
            }
          },
          {
            $unwind: {
              path: "$invoice",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "images",
              localField: "service.service_img",
              foreignField: "_id",
              as: "service.service_img"
            }
          },
          {
            $unwind: {
              path: "$service.service_img",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $match: condition
          },
          {
            $project: fields
          }
        ],
        function(err, result) {
          if (err) {
            callback(err);
            logger(err, logObj);
            Helper.ConsoleLog(err);
            return;
          }

          for (var i = 0; i < result.length; i++) {
            if (
              result[i].service.service_img &&
              result[i].service.service_img.url
            ) {
              if (result[i].service.service_img.url.indexOf(url) == -1) {
                result[i].service.service_img.url =
                  url + result[i].service.service_img.url;
              }
            }
          }
          return callback(null, result);
        }
      );
    } catch (ex) {
      return callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  FindOneByIDV2: function(id, callback, options) {
    logModel.funcName = "FindOneByIDV2";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByIDV2!!!", logObj);

    return new Promise(function(resolve, reject) {
      try {
        var fields = {};
        var condition = {
          deleted: { $ne: 1 },
          _id: mongoose.Types.ObjectId(id)
        };

        fields = {
          "user._id": 1,
          "user.first_name": 1,
          "user.last_name": 1,
          "service._id": 1,
          "service.title": 1,
          "service.service_img.url": 1,
          "service.status": 1,
          "user.sex": 1,
          first_name: 1,
          payment_type: 1,
          last_name: 1,
          phone: 1,
          location: 1,
          note: 1,
          status: 1,
          code: 1,
          total_credit: 1,
          total_money: 1,
          discount: 1,
          created_time: 1,
          modified_time: 1,
          invoice: 1
        };

        OrderModel.aggregate(
          [
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user"
              }
            },
            {
              $unwind: {
                path: "$user",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $lookup: {
                from: "health_service",
                localField: "service",
                foreignField: "_id",
                as: "service"
              }
            },
            {
              $unwind: {
                path: "$service",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $lookup: {
                from: "invoices",
                localField: "invoice",
                foreignField: "_id",
                as: "invoice"
              }
            },
            {
              $unwind: {
                path: "$invoice",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $lookup: {
                from: "images",
                localField: "service.service_img",
                foreignField: "_id",
                as: "service.service_img"
              }
            },
            {
              $unwind: {
                path: "$service.service_img",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $match: condition
            },
            {
              $project: fields
            }
          ],
          function(err, result) {
            if (err) {
              reject(err);
              logger(err, logObj);
              Helper.ConsoleLog(err);
              return;
            }

            for (var i = 0; i < result.length; i++) {
              if (
                result[i].service.service_img &&
                result[i].service.service_img.url
              ) {
                if (result[i].service.service_img.url.indexOf(url) == -1) {
                  result[i].service.service_img.url =
                    url + result[i].service.service_img.url;
                }
              }
            }
            if (result.length > 0) {
              resolve(result[0]);
            } else {
              resolve(null);
            }
          }
        );
      } catch (ex) {
        reject(ex);
        Helper.ConsoleLog(ex);
        logger.error(ex, logObj);
      }
    });
  },
  Create: function(order, callback) {
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call Create!!!", logObj);
    try {
      OrderModel.create(order, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  UpdateByID: function(id, updateInfo, callback) {
    logModel.funcName = "UpdateByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call UpdateByID!!!", logObj);
    try {
      return OrderModel.update(
        { _id: id },
        {
          $set: updateInfo
        },
        function(err, result) {
          if (err) {
            return callback(err);
            Helper.ConsoleLog(err);
            logger.error(err, logObj);
            return;
          }

          return callback(null, result);
        }
      );
    } catch (ex) {
      return callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  ListFeedbackByShipperId: async (shipperId, options) => {
    try {
        options = Helper.DefaultListOption(options);
        let match = {
            categoryType:"take_blood",
            "takeblood_info.feedback.rating": {$ne: null},
            "takeblood_info.shipper": shipperId,
            deleted: { $ne: 1 }
        };

        let aggregateOpt = [{ $match: match }];

        // Default Lookup
        aggregateOpt = aggregateOpt.concat([
        { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "images",localField: "user.avatar", foreignField: "_id", as: "user.avatar"}},
        { $unwind: { path: "$user.avatar", preserveNullAndEmptyArrays: true } },
        ])

        if (options.sort) { 
          aggregateOpt.push({ $sort: {"takeblood_info.feedback.created_time": -1}}) 
        };
        if (options.offset) { 
          aggregateOpt.push({$skip: options.offset}) 
        };
        if (options.limit) { 
          aggregateOpt.push({$limit: options.limit}) 
        };

        let fields = {
          _id: 1,
          status: "$user.status",
          type: "$user.type",
          username: "$user.username",
          created_time: "$takeblood_info.feedback.created_time",
          sex: "$user.sex",
          first_name: "$user.first_name",
          last_name: "$user.last_name",
          "avatar.url": {$concat:[imageConf.url,"","$user.avatar.url"]},
          "avatar._id": "$user.avatar._id",
          birthday: "$user.birthday",
          address: "$user.address",
          email: "$user.email",
          feedback:"$takeblood_info.feedback"
        };

        let group = {
          _id: "$_id",
          status: {$first: "$status"},
          type: {$first: "$type"},
          username: {$first: "$username"},
          created_time: {$first: "$created_time"},
          sex: {$first: "$sex"},
          first_name: {$first: "$first_name"},
          last_name: {$first: "$last_name"},
          avatar: {$first: "$avatar"},
          birthday: {$first: "$birthday"},
          address: {$first: "$address"},
          email: {$first: "$email"},
          "feedback": {$first: {content: "$feedback.content", rating: "$feedback.rating"}},
          "list_image": {$push: "$feedback.list_img"}
        }

        aggregateOpt.push({$project: fields});

        //List image feedback
        aggregateOpt = aggregateOpt.concat([
          { $unwind: { path: "$feedback.list_img", preserveNullAndEmptyArrays: true } },
          { $lookup: { from: "images", localField: "feedback.list_img", foreignField: "_id", as: "feedback.list_img" } },
          { $unwind: { path: "$feedback.list_img", preserveNullAndEmptyArrays: true } },
        ]);
        aggregateOpt.push({$project: {
          _id: 1,
          status: 1,
          type: 1,
          username: 1,
          created_time: 1,
          sex: 1,
          first_name: 1,
          last_name: 1,
          avatar: 1,
          birthday: 1,
          address: 1,
          email: 1,
          "feedback.content": 1,
          "feedback.rating": 1,
          "feedback.list_img": {_id: "$feedback.list_img._id", url: {$concat:[imageConf.url,"","$feedback.list_img.url"]}}
        }});

        aggregateOpt.push({$group: group});
        aggregateOpt.push({$project: {
          _id: 1,
          status: 1,
          type: 1,
          username: 1,
          created_time: 1,
          sex: 1,
          first_name: 1,
          last_name: 1,
          avatar: 1,
          birthday: 1,
          address: 1,
          email: 1,
          "feedback.list_img": "$list_image",
          "feedback.content":1,
          "feedback.rating":1
        }});

        let list = await OrderModel.aggregate(aggregateOpt);
        return list;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      return false;
    }
  }
};

module.exports = Order;
