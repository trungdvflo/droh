/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "group_user",
  type: "model"
};
var logObj = "";
var mongoose = require("mongoose");
try {
  var HealthServiceModel = require("../schema/index")["health_service"];
  //console.log(UserModelDB)
} catch (ex) {
  console.log(ex);
}

var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });
var limit = 25;
if (nconf.get("paging_option")) {
  var paging_option = nconf.get("paging_option");
  if (paging_option.limit) {
    limit = paging_option.limit;
  }
}

var url_server = "localhost:3000/";
if (nconf.get("url_server")) {
  url_server = nconf.get("url_server");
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

var HealthService = {
  Model: HealthServiceModel,
  GetList: function(callback, options) {
    logModel.funcName = "GetList";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetList!!!", logObj);
    try {
      options = options || {};
      var showContent = false;
      var showAll = false;
      var offset = 0;
      var condition = {
        deleted: { $ne: 1 },
        $or: [{ show_type: "all" }, { show_type: null }],
        status: 1
      };

      var sort = {
        created_time: -1
      };
      var limitRecord = limit || 100;

      var conditionSearch = {};
      var fields = {
        _id: 1,
        title: 1,
        code: 1,
        url: 1,
        price: 1,
        created_time: 1,
        modified_time: 1,
        status: 1,
        deleted: 1,
        provider: 1,
        "group._id": 1,
        "group.name": 1,
        "banner.url": 1,
        "banner._id": 1,
        "service_img.url": 1,
        "service_img._id": 1,
        type: 1,
        originPrice: 1
      };

      if (options) {
        if (options.showContent) {
          fields["content"] = 1;
        }

        if (options.group) {
          condition["group._id"] = mongoose.Types.ObjectId(options.group);
        }

        if (options.search) {
          conditionSearch = {
            $text: { $search: '"' + options.search + '"' }
          };
        }

        if (options.fields) {
          fields = options.fields;
        }

        if (options.showAll) {
          showAll = true;
        }

        if (options.limit) limitRecord = options.limit;

        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limitRecord;
        }

        if (options.status) {
          condition["status"] = parseInt(options.status);
        }

        if (options.phone) {
          if (!condition["$or"]) condition["$or"] = [];

          condition["$or"].push({
            show_type: "phone_list",
            phones: options.phone
          });
        }

        if (options.groups) {
          condition["$or"].push({
            show_type: "group_user",
            group_user: { $in: options.groups }
          });
        }
      }

      if (showAll) {
        limitRecord = 1000;
        offset = 0;
      }

      console.log("test service ", JSON.stringify(condition));
      //console.log("limitRecord == ",limitRecord);
      var query = [
        {
          $sort: sort
        },
        {
          $lookup: {
            from: "group_health_service",
            localField: "group",
            foreignField: "_id",
            as: "group"
          }
        },
        {
          $unwind: {
            path: "$group",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $match: condition
        },
        {
          $skip: offset
        },
        {
          $limit: limitRecord
        },
        {
          $lookup: {
            from: "images",
            localField: "banner",
            foreignField: "_id",
            as: "banner"
          }
        },
        {
          $unwind: {
            path: "$banner",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: "images",
            localField: "service_img",
            foreignField: "_id",
            as: "service_img"
          }
        },
        {
          $unwind: {
            path: "$service_img",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: fields
        }
      ];

      if (options.categoryType) {
        query.unshift({
          $match: { group: mongoose.Types.ObjectId(options.categoryType) }
        });
      }

      query.unshift({
        $match: conditionSearch
      });
      HealthServiceModel.aggregate(query, function(err, result) {
        if (err) {
          logger.error(err, logObj);
          callback(err, null);
          return;
        }

        for (var i = 0; i < result.length; i++) {
          if (result[i].banner && result[i].banner.url) {
            if (result[i].banner.url.indexOf(url) == -1) {
              result[i].banner.url = url + result[i].banner.url;
            }
          }

          if (result[i].service_img && result[i].service_img.url) {
            if (result[i].service_img.url.indexOf(url) == -1) {
              result[i].service_img.url = url + result[i].service_img.url;
            }
          }

          if (options.lixi && result[i].originPrice) {
            result[i].price = result[i].originPrice;
            delete result[i].originPrice;
          }

          if (result[i].originPrice === 0) delete result[i].originPrice;
        }
        callback(err, result);
      });
    } catch (err2) {
      Helper.ConsoleLog(err2);
      callback(err2);
      logger.error(err2, logObj);
    }
  },
  FindOneByID: function(id, callback, options) {
    logModel.funcName = "GetList";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetList!!!", logObj);
    try {
      var showContent = false;
      var condition = {
        _id: mongoose.Types.ObjectId(id)
      };
      var fields = {
        _id: 1,
        title: 1,
        code: 1,
        price: 1,
        url: 1,
        created_time: 1,
        modified_time: 1,
        status: 1,
        deleted: 1,
        area: 1,
        provider: 1,
        "group._id": 1,
        "group.name": 1,
        "banner.url": 1,
        "banner._id": 1,
        "service_img.url": 1,
        "service_img._id": 1,
        type: 1,
        categoryType: 1,
        services: 1,
        originPrice: 1,
        payment_only: 1,
        only: 1,
        diagnose: 1,
        action_req: 1,
        his_service_pack: 1,
        his_service_pack_code: 1,
        source : 1
      };

      if (options) {
        if (options.showContent) {
          fields["content"] = 1;
        }

        if (options.html) {
          fields["html"] = 1;
        }
      }

      HealthServiceModel.aggregate(
        [
          {
            $match: condition
          },
          {
            $lookup: {
              from: "group_health_service",
              localField: "group",
              foreignField: "_id",
              as: "group"
            }
          },
          {
            $unwind: {
              path: "$group",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "images",
              localField: "banner",
              foreignField: "_id",
              as: "banner"
            }
          },
          {
            $unwind: {
              path: "$banner",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: "images",
              localField: "service_img",
              foreignField: "_id",
              as: "service_img"
            }
          },
          {
            $unwind: {
              path: "$service_img",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $project: fields
          }
        ],
        function(err, result) {
          if (err) {
            logger.error(err, logObj);
            callback(err, null);
            return;
          }

          for (var i = 0; i < result.length; i++) {
            if (result[i].url) {
              result[i].url = url_server + result[i].url;
            }

            if (result[i].banner && result[i].banner.url) {
              if (result[i].banner.url.indexOf(url) == -1) {
                result[i].banner.url = url + result[i].banner.url;
              }
            }

            if (result[i].service_img && result[i].service_img.url) {
              if (result[i].service_img.url.indexOf(url) == -1) {
                result[i].service_img.url = url + result[i].service_img.url;
              }
            }
          }

          callback(err, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  }
};

module.exports = HealthService;
