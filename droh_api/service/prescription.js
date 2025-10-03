/**
 * Created by Admin on 7/3/2017.
 */
var mongoose = require("mongoose");
var UserModel = require("../models/user");
var PrescriptionModel = require("../models/prescription");
var DeliveryInfoModel = require("../models/delivery_info");
var FireBaseModel = require("../models/firebase_token");
var Error = require("../helper/error");
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var Validator = require("../helper/validator");
var randomstring = require("randomstring");
var request = require("request");
var PushNotification = require("../helper/push_notification");
var OHCardHelper = require("../helper/oh_card");
var InvoiceModel = require("../models/invoice");
var logModel = {
  funcName: "",
  fileName: "answer_question",
  type: "service"
};
var logObj = "";
var ObjectId = require("mongoose").Types.ObjectId;
const DRAFT = "draft";
const PROCESSING = "processing";
const PENDING = "pending";
const ON_HOLD = "on-hold";
const COMPLETED = "completed";
const SHIPPED = "shipped";
const CANCELED = "canceled";
const REFUNDED = "refunded";
const FAILED = "failed";
const RETURN_TO_PHA = "return-to-pha";
var Constant = require("../contants");

/*private $statusOrder  = array(
        self::DRAFT => 'Chưa thu tiền',
    self::PROCESSING => 'Thu tiền trước',
    self::PENDING => 'Đã xuất kho',
    self::ON_HOLD => 'Tạm giữ',
    self::SHIPPED => 'Đã chuyển hàng',
    self::COMPLETED => 'Khách đã nhận',
    self::CANCELED => 'Đã huỷ',
    self::REFUNDED => 'Đã hoàn lại tiền',
//self::FAILED => 'Thất bại'*/
var UpdateRefund = function(prescription, payment) {
  return new Promise(function(resolve, reject) {
    if (!prescription || !prescription._id || !prescription.order_code) {
      throw new Error("Prescription invalid format");
      return;
    }

    if (!payment || !payment.transaction || !payment.modified_time) {
      throw new Error("Payment invalid format");
      return;
    }

    var path = Constant.PHA_UPDATE_ORDER_URL;
    if (his_server && his_server.use == 1) {
      url = his_server.one_health.url;
    } else {
      url = his_server.his.url;
    }

    var full_url = url + path;
    full_url = full_url.replace(":code", prescription.order_code);
    var header = {
      "X-OH-TOKEN": his_server.one_health.key
    };

    if (his_server.use == 1) {
      header = {
        "X-OH-TOKEN": his_server.one_health.key,
        "content-type": "application/json"
      };
    } else {
      header = {
        "X-OH-TOKEN": his_server.his.key,
        "content-type": "application/json"
      };
    }
    var dataReq = {
      order_meta: {
        status: "refund",
        third_party_id: prescription._id,
        trace_number: payment.transaction,
        trace_date: payment.modified_time
      }
    };

    var opt = {
      url: full_url,
      method: "PUT",
      body: dataReq,
      rejectUnhauthorized: false,
      headers: header,
      auth: {
        user: Constant.PHA_USER,
        pass: Constant.PHA_PAS,
        sendImmediately: false
      },
      json: true
    };

    Helper.RequestPromise(opt)
      .then(function(result) {
        resolve(result);
      })
      .catch(function(err) {
        reject(err);
      });
  });
};

var PrescriptionService = {
  StatPrescriptionByDayMonthYear: function(type, day, month, year, callback) {
    logModel.funcName = "StatPrescriptionByDayMonthYear";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call StatPrescriptionByDayMonthYear!!!", logObj);
    try {
      var condition = {};
      var currentDate = Helper.GetCurrentDate();
      var newDate = new Date().getDate();
      if (!type) {
        callback(null, null, Error.GetError("001", "Request invalid format"));
        return;
      }

      var dateResult = Helper.FindDateFromToByType(type, day, month, year);
      if (!dateResult.status) {
        callback(null, null, Error.GetError("001", "Request invalid format"));
        return;
      }

      Helper.ConsoleLog(dateResult);
      condition = {
        created_time: {
          $gt: dateResult.data.fromDate.toISOString(),
          $lt: dateResult.data.toDate.toISOString()
        }
      };

      Helper.ConsoleLog(JSON.stringify(condition));
      PrescriptionModel.ReportPrescriptionByOption(condition, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        callback(err, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  PostToHis: function(data, callback) {
    logModel.funcName = "PostToHis";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call PostToHis!!!", logObj);
    try {
      Helper.ConsoleLog("PostToHis");
      var url = "";
      var path = "";
      if (his_server && his_server.use == 1) {
        url = his_server.one_health.url;
        path = his_server.one_health.order_path;
      } else {
        url = his_server.his.url;
        path = his_server.his.order_path;
      }

      //path = "/v101/users/droh_test/order"

      PrescriptionModel.FindAllInfoByIDV2(data.prescription.id, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          callback(null, null, Error.GetError("P001", "Prescription is not existed"));
          return;
        }

        var prescription_info = result[0];
        // Find delivery info
        DeliveryInfoModel.FindOneByID(data.delivery_info.id, async function(err, result) {
          if (err) {
            callback(err);
            return;
          }

          if (result.length == 0) {
            callback(null, null, Error.GetError("DL001", "Delivery info is not existed"));
            return;
          }

          var delivery_info = result[0];
          var dataReq = {
            billing_first_name: delivery_info.first_name,
            billing_last_name: delivery_info.last_name,
            billing_address_1: delivery_info.address,
            billing_address_2: delivery_info.address,
            billing_city: delivery_info.province.vi_name,
            billing_email: "",
            billing_phone: delivery_info.mobile,
            shipping_first_name: delivery_info.first_name,
            shipping_last_name: delivery_info.last_name,
            shipping_address_1: delivery_info.address,
            shipping_address_2: delivery_info.address,
            shipping_city: delivery_info.province.vi_name,
            shipping_email: "",
            shipping_phone: delivery_info.mobile,
            order_details: [],
            order_meta: []
          };

          for (var i = 0; i < prescription_info.prescription.length; i++) {
            if (prescription_info.prescription[i] && prescription_info.prescription[i].drug) {
              var drug = {
                id: prescription_info.prescription[i].drug.drug_material_id,
                code: prescription_info.prescription[i].drug.code,
                name: prescription_info.prescription[i].drug.proprietary_name,
                total_original_price: prescription_info.prescription[i].drug.price,
                unit_original_price: prescription_info.prescription[i].drug.price,
                unit_price: prescription_info.prescription[i].drug.price,
                quantity: prescription_info.prescription[i].total_quantity,
                total_price:
                  prescription_info.prescription[i].drug.price * prescription_info.prescription[i].total_quantity,
                total_product_price:
                  prescription_info.prescription[i].drug.price * prescription_info.prescription[i].total_quantity
              };
              dataReq.order_details.push(drug);
            }
          }

          var invoiceId = null;
          if (prescription_info.invoice) {
            invoiceId = prescription_info.invoice._id || prescription_info.invoice;
          }

          var invoice = null;
          if (invoiceId) invoice = await InvoiceModel.Model.findOne({ _id: invoiceId });

          if (!invoice) {
            invoice = {
              originMoney: prescription_info.total,
              totalMoney: prescription_info.total,
              discount: 0,
              code: prescription_info.code,
              _id: prescription_info._id
            };
          }

          dataReq.order_meta = {
            drug_store_list: [248],
            product_name: "pa",
            type: 1,
            subtotal_price: invoice.originMoney || prescription_info.total,
            total_price: invoice.totalMoney || prescription_info.total,
            total_discount: invoice.discount || 0,
            shipping_price: 0,
            order_date: Helper.GetCurrentDate(),
            order_code: invoice.code,
            third_party_id: prescription_info._id,
            trace_number: "",
            note: "DrOH"
          };

          if (prescription_info.status == 3 && prescription_info.payment_type == 1) {
            dataReq.order_meta.status = PROCESSING;
            if (!prescription_info.payment || !prescription_info.payment._id) {
              callback("Not found payment transaction");
              logger.error("Not found payment transaction", logObj);
              Helper.ConsoleLog("Not found payment transaction");
              return;
            }
            dataReq.order_meta.trace_number = prescription_info.payment.transaction;
            dataReq.order_meta.trace_date = prescription_info.payment.modified_time;
          } else {
            dataReq.order_meta.status = DRAFT;
          }
          console.log("Update dataReq to His");
          Helper.ConsoleLog(JSON.stringify(dataReq));
          logger.error(JSON.stringify(dataReq));

          var header = {
            "X-OH-TOKEN": his_server.one_health.key
          };

          if (his_server.use == 1) {
            header = {
              "X-OH-TOKEN": his_server.one_health.key
            };
          } else {
            header = {
              "X-OH-TOKEN": his_server.his.key
            };
          }

          var full_url = url + path;
          Helper.ConsoleLog(full_url);
          Helper.ConsoleLog(dataReq);

          //callback(null ,dataReq)
          request(
            {
              url: full_url,
              method: "POST",
              body: JSON.stringify(dataReq),
              rejectUnhauthorized: false,
              headers: header,
              auth: {
                user: "dev",
                pass: "cntt2020",
                sendImmediately: false
              }
            },
            function(err, httpResponse, body) {
              if (err) {
                callback(err);
                Helper.ConsoleLog(err);
                logger.error(err, logObj);
                return;
              }

              //Helper.ConsoleLog("httpResponse === ",httpResponse);
              Helper.ConsoleLog("body === ", body);
              var resultOH = null;
              try {
                if (body) {
                  resultOH = JSON.parse(body);
                }
              } catch (exOH) {
                //resultOH =body;
                Helper.ConsoleLog(exOH);
                callback(exOH);
                return;
              }

              if (!resultOH) {
                Helper.ConsoleLog("Request OH problem");
                callback("Request OH problem");
                return;
              }
              if (resultOH.success.toString() != "true") {
                callback(resultOH.errMsg);
                Helper.ConsoleLog(resultOH.errMsg);
                logger.error(resultOH.errMsg);
                return;
              }

              Helper.ConsoleLog("resultOH.data");
              Helper.ConsoleLog(resultOH.data);

              PrescriptionModel.UpdateByID(
                prescription_info._id,
                {
                  $set: {
                    status: 5,
                    order_ticket_id: resultOH.data.order_id,
                    order_status: resultOH.data.order_status,
                    order_code: resultOH.data.order_code
                  }
                },
                function(err, result) {
                  if (err) {
                    callback(err);
                    return;
                  }

                  var responseData = {};
                  if (result.nModified > 0) {
                    responseData.order_ticket_id = resultOH.data.order_id;
                  }
                  callback(null, responseData);
                }
              );
            }
          );
        });
      });
    } catch (ex) {
      callback(ex);
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  Create: function(prescription, callback) {
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call Create!!!", logObj);
    try {
      OHCardHelper.GenCodeBySeq("prescriptions", "seq", "PC-", function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        prescription.seq = result.seq;
        prescription.code = result.code;

        PrescriptionModel.Create(prescription, function(err, result) {
          if (err) {
            callback(err);
            return;
          }

          callback(null, result);
        });
      });
    } catch (ex) {
      callback(ex);
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  FindPrescriptionAndOrderInfoByCode: function(order_code, callback) {
    logModel.funcName = "FindPrescriptionAndOrderInfo";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindPrescriptionAndOrderInfo!!!", logObj);
    try {
      PrescriptionModel.FindOptionV2({ order_code: order_code }, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          callback(null, result);
          return;
        }

        var prescriptionInfo = result[0];
        // Find Delivery Info
        DeliveryInfoModel.FindByPrescription(prescriptionInfo._id, function(err, result) {
          if (err) {
            callback(err);
            return;
          }

          prescriptionInfo.delivery_info = [];
          if (result.length > 0) {
            prescriptionInfo.delivery_info = result[0];
          }

          callback(null, prescriptionInfo);
        });
      });
    } catch (ex) {
      callback(ex);
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  UpdateRefund: UpdateRefund
};

module.exports = PrescriptionService;
