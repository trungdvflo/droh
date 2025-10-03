var mongoose = require("mongoose");
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "invoice",
  type: "model"
};
var logObj = "";
var invoiceModel = require("../schema")["invoice"];
var config = require("../config/config.json");
var path = require("path");
var scriptName = path.basename(__filename);
module.exports = {
  Model: invoiceModel,
  GetList: function(options, callback) {
    logModel.funcName = "GetList";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetList!!!", logObj);
    try {
      options = options || {};
      var limit = config.paging_option.limit || 25;
      var offset = 0;
      var sort = { created_time: -1 };
      if (options.page && options.page > 1) {
        offset = (options.page - 1) * limit;
      }

      invoiceModel
        .aggregate()
        .match({ deleted: { $ne: 1 } })
        .sort(sort)
        .skip(offset)
        .limit(limit)
        .lookup({
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user"
        })
        .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "prescriptions",
          localField: "prescriptions",
          foreignField: "_id",
          as: "prescription"
        })
        .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "paraclinical",
          localField: "paraclinical",
          foreignField: "_id",
          as: "paraclinical"
        })
        .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "rooms-chat",
          localField: "chat",
          foreignField: "_id",
          as: "chat"
        })
        .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "order",
          localField: "service",
          foreignField: "_id",
          as: "service"
        })
        .unwind({ path: "$service", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "appointment",
          localField: "appointment",
          foreignField: "_id",
          as: "appointment"
        })
        .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
        .lookup({
          from: "call-history",
          localField: "callHistory",
          foreignField: "_id",
          as: "callHistory"
        })
        .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
        .exec(function(err, result) {
          if (err) {
            console.log("error ", err);
            logger.error(err);
            callback(err);
          }

          callback(null, result);
        });
    } catch (ex) {
      callback(ex);
    }
  },
  Create: function(invoice, callback) {
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call Create!!!", logObj);
    try {
      invoiceModel.create(invoice, function(err, result) {
        if (err) {
          console.log("error", err);
          logger.error(err);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      console.log("error ", ex);
      logger.error(ex);
      callback(ex);
    }
  },
  UpdateByID: function(id, updateInfo, callback) {
    logModel.funcName = "UpdateByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call UpdateByID!!!", logObj);
    try {
      invoiceModel.update({ _id: id }, { $set: updateInfo }, function(
        err,
        result
      ) {
        if (err) {
          console.log("error ", err);
          logger.error(err);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      console.log(ex);
      callback(ex);
    }
  },
  GetListV2: function(options) {
    logModel.funcName = "GetListV2";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetListV2!!!", logObj);
    console.log(scriptName + " - GetListV2");
    return new Promise(function(resolve, reject) {
      try {
        options = Helper.DefaultListOption(options);
        var match = { deleted: { $ne: 1 }, virtual: { $ne: true } };
        if (options.userid)
          match.user = mongoose.Types.ObjectId(options.userid);
        if (options.app_patient) {
          // match["$or"] = [
          //   {
          //     $and: [
          //       {
          //         invoiceType: "prescription"
          //       },
          //       {
          //         status: "paid"
          //       }
          //     ]
          //   },
          //   {
          //     invoiceType: { $ne: "prescription" }
          //   }
          // ];
        }
        console.log("match == ", match);
        invoiceModel
          .aggregate()
          .match(match)
          .match({ deleted: { $ne: 1 } })
          .sort(options.sort)
          .skip(options.offset)
          .limit(options.limit)
          .lookup({
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user"
          })
          .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "prescriptions",
            localField: "prescriptions",
            foreignField: "_id",
            as: "prescription"
          })
          .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "paraclinical",
            localField: "paraclinical",
            foreignField: "_id",
            as: "paraclinical"
          })
          .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "rooms-chat",
            localField: "chat",
            foreignField: "_id",
            as: "chat"
          })
          .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "order",
            localField: "service",
            foreignField: "_id",
            as: "service"
          })
          .unwind({ path: "$service", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "appointment",
            localField: "appointment",
            foreignField: "_id",
            as: "appointment"
          })
          .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "call-history",
            localField: "callHistory",
            foreignField: "_id",
            as: "callHistory"
          })
          .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "lixihistorys",
            localField: "lixiId",
            foreignField: "_id",
            as: "lixi_information"
          })
          .unwind({
            path: "$lixi_information",
            preserveNullAndEmptyArrays: true
          })
          .then(function(result) {
            resolve(result);
          })
          .catch(function(error) {
            throw error;
          });
      } catch (ex) {
        reject(ex);
      }
    });
  },
  FindById: function(id, options) {
    logModel.funcName = "FindById";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindById!!!", logObj);
    console.log(scriptName + " - FindById ");
    return new Promise(function(resolve, reject) {
      try {
        invoiceModel
          .aggregate()
          .match({ _id: mongoose.Types.ObjectId(id), deleted: { $ne: 1 } })
          .lookup({
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user"
          })
          .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "prescription_new",
            localField: "prescription_new",
            foreignField: "_id",
            as: "prescription_new"
          })
          .unwind({ path: "$prescription_new", preserveNullAndEmptyArrays: true })

          .lookup({
            from: "prescriptions",
            localField: "prescription",
            foreignField: "_id",
            as: "prescription"
          })
          .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "users",
            localField: "prescription.doctor",
            foreignField: "_id",
            as: "prescription.doctor"
          })
          .unwind({
            path: "$prescription.doctor",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "users",
            localField: "prescription.patient",
            foreignField: "_id",
            as: "prescription.patient"
          })
          .unwind({
            path: "$prescription.patient",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "paraclinical",
            localField: "paraclinical",
            foreignField: "_id",
            as: "paraclinical"
          })
          .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "rooms-chat",
            localField: "chat",
            foreignField: "_id",
            as: "chat"
          })
          .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "users",
            localField: "chat.from",
            foreignField: "_id",
            as: "chat.from"
          })
          .unwind({ path: "$chat.from", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "users",
            localField: "chat.to",
            foreignField: "_id",
            as: "chat.to"
          })
          .unwind({ path: "$chat.to", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "order",
            localField: "order",
            foreignField: "_id",
            as: "order"
          })
          .unwind({ path: "$order", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "health_service",
            localField: "order.service",
            foreignField: "_id",
            as: "order.service"
          })
          .unwind({ path: "$order.service", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "images",
            localField: "order.service.banner",
            foreignField: "_id",
            as: "order.service.banner"
          })
          .unwind({
            path: "$order.service.banner",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "images",
            localField: "order.service.service_img",
            foreignField: "_id",
            as: "order.service.service_img"
          })
          .unwind({
            path: "$order.service.service_img",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "appointments",
            localField: "appointment",
            foreignField: "_id",
            as: "appointment"
          })
          .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "users",
            localField: "appointment.doctor",
            foreignField: "_id",
            as: "appointment.doctor"
          })
          .unwind({
            path: "$appointment.doctor",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "call_history",
            localField: "callHistory",
            foreignField: "_id",
            as: "callHistory"
          })
          .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "users",
            localField: "callHistory.from",
            foreignField: "_id",
            as: "callHistory.from"
          })
          .unwind({
            path: "$callHistory.from",
            preserveNullAndEmptyArrays: true
          })
          .lookup({
            from: "users",
            localField: "callHistory.to",
            foreignField: "_id",
            as: "callHistory.to"
          })
          .unwind({ path: "$callHistory.to", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "1pay_payment",
            localField: "onePay",
            foreignField: "_id",
            as: "onePay"
          })
          .unwind({ path: "$onePay", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "promotion_new",
            localField: "promotion",
            foreignField: "_id",
            as: "promotion"
          })
          .unwind({ path: "$promotion", preserveNullAndEmptyArrays: true })
          .lookup({
            from: "lixihistorys",
            localField: "lixiId",
            foreignField: "_id",
            as: "lixi_information"
          })
          .unwind({
            path: "$lixi_information",
            preserveNullAndEmptyArrays: true
          })
          .project({
            "appointment.doctor.password": 0,
            "appointment.doctor.token": 0,
            "appointment.doctor.secret": 0,
            "prescription.doctor.password": 0,
            "prescription.doctor.token": 0,
            "prescription.doctor.secret": 0,
            "prescription.patient.password": 0,
            "prescription.patient.token": 0,
            "prescription.patient.secret": 0,
            "promotion.promotionCodes": 0,
            "promotion.active": 0,
            "promotion.count": 0,
            "promotion.used": 0,
            "promotion.options": 0,
            "promotion.targetType": 0,
            "promotion.createdById": 0,
            "promotion.update": 0,
            "promotio.delete": 0,
            "promotion.created_time": 0
          })
          .then(function(docs) {
            var result = {};
            docs = docs || [];
            if (docs.length > 0) result = docs[0];

            if (result.order && result.order.service) {
              var url = config.image.url;
              if (
                result.order.service.banner &&
                result.order.service.banner.url
              ) {
                if (result.order.service.banner.url.indexOf(url) == -1) {
                  result.order.service.banner.url =
                    url + result.order.service.banner.url;
                }
              }

              if (
                result.order.service.service_img &&
                result.order.service.service_img.url
              ) {
                if (result.order.service.service_img.url.indexOf(url) == -1) {
                  result.order.service.service_img.url =
                    url + result.order.service.service_img.url;
                }
              }
            }
            resolve(result);
          })
          .catch(function(error) {
            throw error;
          });
      } catch (ex) {
        console.log(ex);
        reject(ex);
      }
    });
  }
};
