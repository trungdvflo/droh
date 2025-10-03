/*
 * controllers/PrescriptionController
 */

var Helper = require('../helper/helper');
var cron = require('node-cron');
var Error = require('../helper/error');
var Transaction = require('../helper/transaction');
var PushNotification = require('../helper/push_notification');
var prescriptionModel = require('../models/prescription');
var DeliveryInfoModel = require('../models/delivery_info');
//var roomModel = require('../models/room-list');
var callHistoryModel = require('../models/call_history');
var firebaseModel = require('../models/firebase_token');
var userModel = require('../models/user');
var repoCommon = require('../service/common');
var InvoiceService = require('../service/invoice');
var SalePresModel = require('../models/sale_prescription');
var nconf = require('nconf');
const banthuocConfig = require('../config/ban_thuoc_qua_toa.js');

nconf
  .argv()
  .env()
  .file({
    file: appRoot + '/config/config.json'
  });
var drug_version = 1;
if (nconf.get('drug_version')) {
  drug_version = nconf.get('drug_version');
}
var drugModel = null;
if (drug_version == 2) {
  var drugModel = require('../models/drug').DrugV2;
} else {
  var drugModel = require('../models/drug').Drug;
}
var accountModel = require('../models/account');
var PaymentHisModel = require('../models/payment_his');
// Service
var DeliveryInfoServie = require('../service/delivery_info');
var PrescriptionService = require('../service/prescription');
var logger = require('../helper/logger');
var logController = {
  funcName: '',
  fileName: 'prescription',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({
    file: appRoot + '/config/config.json'
  });
// import constant file
var Constant = require('../constant');
var request = require('request');

const createHisRequest = (url, method, headers = {}, body = {}) => {
  return new Promise((resolve, reject) => {
    if (typeof url !== 'string' || url === '') {
      return reject('Url is id valid !');
    }
    const allMethods = ['get', 'post', 'patch', 'put', 'delete'];
    if (typeof method !== 'string' || !allMethods.includes(method.toLowerCase())) {
      return reject('Method is id valid !');
    }
    const requestOptions = {
      url,
      method: method.toUpperCase(),
      rejectUnhauthorized: false,
      headers,
      body,
      json: true
    };
    console.log('requestOptions', JSON.stringify(requestOptions));
    return request(requestOptions, function(err, httpResponse, body) {
      if (err) {
        return reject(err);
      }
      return resolve(body);
    });
  });
};

var PrescriptionController = {
  GetAll(req, res) {
    logController.funcName = 'GetAll';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call GetAll!!!', logObj);
    Helper.ConsoleLog('GetAll - Prescription Controller', req.headers, req.body);
    try {
      var options = PrescriptionController.getOptions(req);
      prescriptionModel.GetList((err, result) => {
        if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  FindOneByID(req, res) {
    logController.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByID!!!', logObj);
    Helper.ConsoleLog('FindOneByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      prescriptionModel.FindOneByID(id, async function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        if (result.length > 0) {
          result = JSON.parse(JSON.stringify(result));
          var invoice = await InvoiceService.FindInvoiceById(result[0].invoice);
          result[0].invoice = invoice;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  DeleteByID(req, res) {
    logController.funcName = 'DeleteByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call DeleteByID!!!', logObj);
    Helper.ConsoleLog('DeleteByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      prescriptionModel.DeleteByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  Create(req, res) {
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog('Create - Prescription Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var prescription = body.one_health_msg.prescription;
      //Valid prescription
      var valid = Validator.ValidPrescriptionCreate(prescription);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      //Check id doctor
      userModel.GetOneByID(prescription.doctor.id, function(err, result) {
        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020'));
          return;
        }
        var doctor = result[0];
        logger.info(JSON.stringify(doctor), logObj);
        userModel.GetOneByID(prescription.patient.id, function(err, result) {
          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023'));
            return;
          }
          accountModel.FindOneByUserID(prescription.patient.id, function(err, result) {
            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A007'));
              return;
            }
            //var patientAccount = result[0];
            accountModel.FindOneByUserID(doctor._id, function(err, result) {
              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('A006'));
                return;
              }
              // var doctorAccount = result[0];

              //Check valid drug
              var drugsCount = prescription.prescription.length;
              var listDrug = [];
              for (var i = 0; i < prescription.prescription.length; i++) {
                if (prescription.prescription[i].drug) {
                  listDrug.push(prescription.prescription[i].drug);
                }
              }

              if (drugsCount != listDrug.length) {
                Helper.ConsoleLog('drugsCount difference');
                Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                return;
              }

              drugModel.FindByListDrug(listDrug, function(err, result) {
                Helper.ConsoleLog(result);
                Helper.ConsoleLog('Drug count : %s', drugsCount);
                Helper.ConsoleLog('result lenght %s', result.length);
                // reparse to clear RowDataPacket
                result = JSON.parse(JSON.stringify(result));
                var total = 0;
                for (var i = 0; i < prescription.prescription.length; i++) {
                  if (prescription.prescription[i].drug) {
                    for (var j = 0; j < result.length; j++) {
                      if (result[j].drug_material_id == prescription.prescription[i].drug.drug_material_id) {
                        prescription.prescription[i].drug = result[j];
                        total += result[j].price * prescription.prescription[i].total_quantity;
                        result.splice(j, 1);
                        break;
                      }
                    }
                  }
                }

                var new_prescription = {
                  doctor: prescription.doctor.id,
                  patient: prescription.patient.id,
                  diagnose: prescription.diagnose,
                  summary_note: prescription.summary_note,
                  status: 1,
                  total: total,
                  created_time: Helper.GetCurrentDate(),
                  modified_time: Helper.GetCurrentDate(),
                  prescription: prescription.prescription,
                  created_by_web: 1,
                  //"order_ticket_id" : "3072",
                  //"order_status" : "canceled",
                  //"order_code" : "MO171110-0052",
                  //"seq" : 346,
                  //"code" : "PC-000346",
                  deleted: 0
                };

                if (prescription.icd10) {
                  new_prescription.icd10 = prescription.icd10;
                }

                if (prescription.room) {
                  new_prescription.room = prescription.room;
                }

                /* status prescription
                                 1 : doctor complete patient,
                                 2 patient confirm not delivery drug,
                                 3 wait delivery
                                 4 complete with delivery drug
                                 */
                // auto update status to 2 -- because wait user trai nghiem
                //new_prescription.status = 2
                var delivery_fee = 0;
                if (cash_info.delivery) {
                  delivery_fee = cash_info.delivery;
                  new_prescription.delivery_fee = delivery_fee;
                }
                var total_credit = Math.round(total / cash_info.money_per_credit) + delivery_fee;
                new_prescription.total_credit = total_credit;
                new_prescription.money_per_credit = cash_info.money_per_credit;
                //new_prescription.delivery_fee = 0;

                // Modify your order info here
                /*new_prescription.room = '5916709b4f6c2a0fec3d6f42';
                                new_prescription.call_history = '5916709b4f6c2a0fec3d6f42';
                                new_prescription.order_ticket_id = '';
                                new_prescription.order_code = '';
                                new_prescription.order_status = '';
                                new_prescription.payment_type = '';*/
                prescriptionModel.Create(new_prescription, function(err, result) {
                  if (err) {
                    Helper.ConsoleLog(err);
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                    return;
                  }
                  var newPrescription = JSON.parse(JSON.stringify(result));
                  Helper.ResponseFormat(res, true, result);
                  firebaseModel.FindOneByUser(newPrescription.patient, function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }
                    if (result.length == 0) {
                      Helper.ConsoleLog('User can not have token');
                      logger.error('User can not have token', logObj);
                      return;
                    }

                    var tokenInfo = result[0];
                    var data = {
                      title: 'Bạn có toa thuốc mới.',
                      body: 'Bác sĩ kê toa: ' + doctor.first_name + ' ' + doctor.last_name
                    };
                    if (notification_message) {
                      if (notification_message.new_prescription) {
                        var newPrescriptionNoti = notification_message.new_prescription;
                        data.title = newPrescriptionNoti.title.replace(
                          '@name@',
                          doctor.first_name + ' ' + doctor.last_name
                        );
                        data.body = newPrescriptionNoti.body.replace(
                          '@name@',
                          doctor.first_name + ' ' + doctor.last_name
                        );
                      }
                    }

                    data.type = 5; // prescription
                    data.extra = {
                      prescription: {
                        id: newPrescription._id,
                        total: total_credit
                      }
                    };
                    data.os = result[0].os;
                    Helper.ConsoleLog(JSON.stringify(data));
                    PushNotification.SendNotification(data, tokenInfo.token, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                      }
                      Helper.ConsoleLog(result);
                    });
                  });
                });
              });
            });
          });
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  UpdateByID(req, res) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateByID!!!', logObj);
    Helper.ConsoleLog('UpdateByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      var body = Helper.RequestFormatBody(req);
      var prescription = body.one_health_msg.prescription;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      var valid = Validator.ValidPrescriptionEdit(prescription);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      //Check id doctor
      userModel.GetOneByID(prescription.doctor.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020'));
          return;
        }

        // Check id patient
        userModel.GetOneByID(prescription.patient.id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023'));
            return;
          }
          //Check valid drug
          var drugsCount = prescription.prescription.length;
          var listDrug = [];
          for (var i = 0; i < prescription.prescription.length; i++) {
            if (prescription.prescription[i].drug) {
              listDrug.push(prescription.prescription[i].drug);
            }
          }

          if (drugsCount != listDrug.length) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            return;
          }

          drugModel.FindByListDrug(listDrug, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
              return;
            }

            if (drugsCount != result.length) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
              return;
            }
            // reparse to clear RowDataPacket
            result = JSON.parse(JSON.stringify(result));
            for (var i = 0; i < prescription.prescription.length; i++) {
              if (prescription.prescription[i].drug) {
                for (var j = 0; j < result.length; j++) {
                  if (result[j].drug_material_id == prescription.prescription[i].drug) {
                    prescription.prescription[i].drug = result[j];
                    //Helper.ConsoleLog( prescription.prescription[i].drug  )
                    result.splice(j, 1);
                    break;
                  }
                }
              }
            }

            var new_prescription = {
              doctor: prescription.doctor.id,
              patient: prescription.patient.id,
              diagnose: prescription.diagnose,
              summary_note: prescription.summary_note,
              status: 1,
              modified_time: Helper.GetCurrentDate(),
              prescription: prescription.prescription
            };

            if (prescription.type && Validator.isNumber(prescription.type)) {
              new_prescription.type = prescription.type;
            }

            prescriptionModel.UpdateByID(id, new_prescription, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
            });
          });
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  ChangeStatus(req, res) {
    logController.funcName = 'ChangeStatus';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call ChangeStatus!!!', logObj);
    Helper.ConsoleLog('ChangeStatus - Prescription Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      /* status prescription
            1 : doctor complete patient,
            2 patient receive,
            3 confirm and pay delivery by credit.
            4 pay after delivery
            5 have order deliveri id
            6 complete
            */
      var confrim_info = body.one_health_msg.confrim_info;
      var delivery_info = body.one_health_msg.delivery_info;
      //Valid confirm_info;
      var valid = Validator.ValidConFirmPatient(confrim_info);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check Prescription

      prescriptionModel.FindOneByID(confrim_info.prescription.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P001'));
          return;
        }

        if (result[0].patient._id != confrim_info.patient.id) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P002'));
          return;
        }

        var prescriptionInfo = result[0];
        if (confrim_info.status == prescriptionInfo.status) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P004'));
          return;
        }
        var total_delivery = prescriptionInfo.total_credit + cash_info.delivery;
        // Update status prescription
        var updateStatus = {
          status: confrim_info.status // confrim
        };

        accountModel.FindOneByUserID(result[0].patient._id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('A007'));
            return;
          }

          var accountPatient = result[0];

          /*  if(accountPatient.balance < cash_info.prescriontion_cash.cash_out){
                        Helper.ResponseFormat(res,false,{},Error.GetError("A005","Account balance not enought to pay for service please cash in credit."));
                        return;
                    }*/

          //set prescription cash = 0
          var prescription_cash = cash_info.prescriontion_cash.cash_out;
          prescription_cash = 0;
          if (confrim_info.status == 3 && accountPatient.balance < +total_delivery) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('A005'));
            return;
          }

          accountModel.FindOneByUserID(prescriptionInfo.doctor._id, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A006'));
              return;
            }

            var doctorAccount = result[0];
            if (confrim_info.status == 2) {
              //cash out type = 3 prescription
              var cash_out = {
                cash: {
                  type: 3,
                  prescription: prescriptionInfo._id
                },
                value: cash_info.prescriontion_cash.cash_out
              };

              var tran_id = new Date().getTime();
              Transaction.CashInOut(accountPatient._id, cash_out, 'out', tran_id, 1, function(err, result) {
                if (err) {
                  Helper.ConsoleLog('Cash Out fail !!!');
                  Helper.ConsoleLog(err);
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                  return;
                }

                Helper.ConsoleLog(result);
                if (!result) {
                  Helper.ResponseFormat(res, false, Error.GetError('T002'));
                  Helper.ConsoleLog('Cash Out fail please check data !!!');
                  return;
                }

                Helper.ConsoleLog('Cash Out success !!!');
                // Create prescription success then Cash in for doctor
                //cash type = 3 prescription
                var cash_in = {
                  cash: {
                    type: 4,
                    prescription: prescriptionInfo._id
                  },
                  value: cash_info.prescriontion_cash.cash_in
                };

                var tran_id = new Date().getTime();
                Transaction.CashInOut(doctorAccount._id, cash_in, 'in', tran_id, 1, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                    Helper.ConsoleLog('Cash In fail !!!');
                    Helper.ConsoleLog(err);
                    return;
                  }

                  Helper.ConsoleLog(result);
                  if (!result) {
                    Helper.ResponseFormat(res, false, Error.GetError('T002'));
                    Helper.ConsoleLog('Cash In fail please check data !!!');
                    return;
                  }

                  Helper.ConsoleLog('Cash In success !!!');
                  Helper.ConsoleLog(confrim_info.prescription.id);
                  prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    Helper.ConsoleLog(result.nModified);
                    if (!result.nModified || result.nModified == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    Helper.ResponseFormat(res, true, result);
                  });

                  // Send Noti to patient
                  firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ConsoleLog('User can not have token');
                      logger.error('User can not have token', logObj);
                      return;
                    }
                    Helper.ConsoleLog(doctor.last_name);
                    var data = {
                      title: 'Tài khoản của bạn vừa đươc cộng điểm',
                      body: 'Tài khoản của bạn vừa đươc cộng ' + cash_info.prescriontion_cash.cash_in + ' credit.'
                    };

                    if (notification_message) {
                      if (notification_message.doctor_cash_in_prescription) {
                        var doctorCashInPrescription = notification_message.doctor_cash_in_prescription;
                        data.title = doctorCashInPrescription.title;
                        data.body = doctorCashInPrescription.body.replace(
                          '@value@',
                          cash_info.prescriontion_cash.cash_in
                        );
                      }
                    }
                    data.type = 12; // Cash in prescription
                    data.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    data.os = result[0].os;
                    Helper.ConsoleLog(JSON.stringify(data));
                    PushNotification.SendNotification(data, result[0].token, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              });
            } else if (confrim_info.status == 3) {
              if (delivery_info) {
                delivery_info.prescription = {
                  id: prescriptionInfo._id
                };
              }
              var validDeliveryInfo = Validator.ValidCreateDeliveryInfo(delivery_info);
              if (!validDeliveryInfo.status) {
                Helper.ResponseFormat(res, false, {}, validDeliveryInfo.error);
                return;
              }

              DeliveryInfoServie.Create(delivery_info, function(err, result, app_err) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                  return;
                }

                if (app_err) {
                  Helper.ResponseFormat(res, false, {}, app_err);
                  return;
                }

                var delivery_info = result;
                var cash_out_delivery = {
                  cash: {
                    type: 4,
                    prescription: prescriptionInfo._id,
                    delivery_fee: cash_info.delivery
                  },
                  value: total_delivery
                };

                var tran_id = new Date().getTime();
                Transaction.CashInOut(accountPatient._id, cash_out_delivery, 'out', tran_id, 1, function(err, result) {
                  if (err) {
                    Helper.ConsoleLog('Cash Out fail !!!');
                    Helper.ConsoleLog(err);
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                    return;
                  }

                  Helper.ConsoleLog(result);
                  if (!result) {
                    Helper.ResponseFormat(res, false, Error.GetError('T002'));
                    Helper.ConsoleLog('Cash Out fail please check data !!!');
                    return;
                  }

                  //cash type = 3 prescription
                  /*var cash_in = {
                                     cash: {
                                     type: 4,
                                     prescription: prescriptionInfo._id
                                     },
                                     value: cash_info.prescriontion_cash.cash_in
                                     }

                                     var tran_id = (new Date).getTime();
                                     Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                     if (err) {
                                     Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                     Helper.ConsoleLog("Cash In fail !!!");
                                     Helper.ConsoleLog(err);
                                     return;
                                     }

                                     Helper.ConsoleLog(result);
                                     if (!result) {
                                     Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                     Helper.ConsoleLog("Cash In fail please check data !!!");
                                     return;
                                     }

                                     Helper.ConsoleLog("Cash In success !!!");
                                     */
                  updateStatus.payment_type = 1;
                  prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    if (!result.nModified || result.nModified == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    var data = {
                      prescription: {
                        id: confrim_info.prescription.id
                      },
                      delivery_info: {
                        id: delivery_info._id
                      }
                    };
                    PrescriptionService.PostToHis(data, function(err, result) {
                      if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                        return;
                      }

                      Helper.ResponseFormat(res, true, result);
                    });
                  });

                  // Send Noti to patient
                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ConsoleLog('User can not have token');
                      logger.error('User can not have token', logObj);
                      return;
                    }

                    var data = {
                      title: 'Thanh toán toa thuốc',
                      body: 'Bạn vừa thanh toán thành công toa thuốc ' + total_delivery + ' credit.'
                    };

                    if (notification_message.prescription_pay) {
                      var dataConfig = notification_message.prescription_pay;
                      data.title = dataConfig.title;
                      data.body = dataConfig.body.replace('@value@', total_delivery);
                    }

                    data.type = 13; // Cash out prescription pay credit and delivery
                    data.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    data.os = result[0].os;
                    Helper.ConsoleLog(JSON.stringify(data));
                    PushNotification.SendNotification(data, result[0].token, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });

                Helper.ConsoleLog('Cash out delivery success');
                //})
              });
              // Create prescription success then Cash in for doctor

              //   })
            } else if (confrim_info.status == 4) {
              var prescriptionUpdateResult = result;
              if (delivery_info) {
                delivery_info.prescription = {
                  id: prescriptionInfo._id
                };
              }
              var validDeliveryInfo = Validator.ValidCreateDeliveryInfo(delivery_info);
              if (!validDeliveryInfo.status) {
                Helper.ResponseFormat(res, false, {}, validDeliveryInfo.error);
                return;
              }
              DeliveryInfoServie.Create(delivery_info, function(err, result, app_err) {
                if (err) {
                  Helper.ConsoleLog(err);
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                  return;
                }

                if (app_err) {
                  Helper.ResponseFormat(res, false, {}, app_err);
                  return;
                }

                var delivery_info = result;

                //cash out type = 3 prescription
                /*var cash_out = {
                                 cash: {
                                 type: 3,
                                 prescription: prescriptionInfo._id
                                 },
                                 value: cash_info.prescriontion_cash.cash_out
                                 }

                                 var tran_id = (new Date).getTime();
                                 Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                 if (err) {
                                 Helper.ConsoleLog("Cash Out fail !!!");
                                 Helper.ConsoleLog(err);
                                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                 return;
                                 }

                                 Helper.ConsoleLog(result);
                                 if (!result) {
                                 Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                 Helper.ConsoleLog("Cash Out fail please check data !!!");
                                 return;
                                 }

                                 Helper.ConsoleLog("Cash Out success !!!");
                                 // Create prescription success then Cash in for doctor
                                 //cash type = 3 prescription
                                 var cash_in = {
                                 cash: {
                                 type: 4,
                                 prescription: prescriptionInfo._id
                                 },
                                 value: cash_info.prescriontion_cash.cash_in
                                 }

                                 var tran_id = (new Date).getTime();
                                 Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                 if (err) {
                                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                 Helper.ConsoleLog("Cash In fail !!!");
                                 Helper.ConsoleLog(err);
                                 return;
                                 }

                                 Helper.ConsoleLog(result);
                                 if (!result) {
                                 Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                 Helper.ConsoleLog("Cash In fail please check data !!!");
                                 return;
                                 }

                                 Helper.ConsoleLog("Cash In success !!!");
                                 */
                updateStatus.payment_type = 2;
                prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                    return;
                  }

                  if (!result.nModified || result.nModified == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                    return;
                  }

                  var data = {
                    prescription: {
                      id: confrim_info.prescription.id
                    },
                    delivery_info: {
                      id: delivery_info._id
                    }
                  };
                  PrescriptionService.PostToHis(data, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    Helper.ResponseFormat(res, true, result);
                  });
                });
              });
            } else {
              var prescriptionUpdateResult = result;
              //cash out type = 3 prescription
              /*var cash_out = {
                                cash: {
                                    type: 3,
                                    prescription: prescriptionInfo._id
                                },
                                value: cash_info.prescriontion_cash.cash_out
                            }

                            var tran_id = (new Date).getTime();
                            Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("Cash Out fail !!!");
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                if (!result) {
                                    Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                    Helper.ConsoleLog("Cash Out fail please check data !!!");
                                    return;
                                }

                                Helper.ConsoleLog("Cash Out success !!!");
                                // Create prescription success then Cash in for doctor
                                //cash type = 3 prescription
                                var cash_in = {
                                    cash: {
                                        type: 4,
                                        prescription: prescriptionInfo._id
                                    },
                                    value: cash_info.prescriontion_cash.cash_in
                                }

                                var tran_id = (new Date).getTime();
                                Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        Helper.ConsoleLog("Cash In fail !!!");
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    Helper.ConsoleLog(result);
                                    if (!result) {
                                        Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                        Helper.ConsoleLog("Cash In fail please check data !!!");
                                        return;
                                    }

                                    Helper.ConsoleLog("Cash In success !!!");
                                    */
              prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                  return;
                }

                if (!result.nModified || result.nModified == 0) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                  return;
                }

                Helper.ResponseFormat(res, true, result);
              });

              // Send Noti to patient
              /*firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            logger.error(err, logObj);
                                            return;
                                        }

                                        if (result.length == 0) {
                                            Helper.ConsoleLog("User can not have token");
                                            logger.error("User can not have token", logObj);
                                            return;
                                        }
                                        Helper.ConsoleLog(doctor.last_name)
                                        var data = {
                                            title: "Tài khoản của bạn vừa đươc cộng điểm",
                                            body: "Tài khoản của bạn vừa đươc cộng " + cash_info.prescriontion_cash.cash_in + " credit."
                                        }


                                        if (nconf.get('notification_message')) {
                                            var notification_message = nconf.get('notification_message')
                                            if (notification_message.doctor_cash_in_prescription) {
                                                data = notification_message.doctor_cash_in_prescription
                                                data.title = data.title
                                                data.body = data.body.replace("@value@", cash_info.prescriontion_cash.cash_in)
                                            }

                                        }
                                        data.type = 12 // Cash in prescription
                                        data.extra = {prescription: {id: prescriptionInfo._id}}
                                        data.os = result[0].os;
                                        Helper.ConsoleLog(JSON.stringify(data));
                                        PushNotification.SendNotification(data, result[0].token, function (err, result) {
                                            if (err) {
                                                Helper.ConsoleLog(err);
                                                logger.error(err, logObj);
                                                return;
                                            }

                                            Helper.ConsoleLog(result);
                                        })
                                    })
                                })

                            })*/
            }
          });
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  StatRevenuePrescriptionByDayMonthYear(req, res) {
    logController.funcName = 'FindByCallHistoryOrChat';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByCallHistoryOrChat!!!', logObj);
    try {
      prescriptionModel.StatRevenuePrescriptionByDayMonthYear(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  StatPrescriptionByDayMonthYear(req, res) {
    logController.funcName = 'StatPrescriptionByDayMonthYear';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call StatPrescriptionByDayMonthYear!!!', logObj);
    try {
      var query = req.query;
      if (!query) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        return;
      }

      var day = null;
      var month = null;
      var year = null;
      var type = null;
      if (query.day) {
        day = query.day;
      }

      if (query.month) {
        month = query.month;
      }

      if (query.year) {
        year = query.year;
      }

      if (query.type) {
        type = query.type;
      }
      PrescriptionService.StatPrescriptionByDayMonthYear(type, day, month, year, function(err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        if (app_err) {
          Helper.ResponseFormat(res, false, {}, app_err);
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  FindByCallHistoryOrChat(req, res) {
    logController.funcName = 'FindByCallHistoryOrChat';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByCallHistoryOrChat!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      var valid = Validator.ValidFindCallOrChat(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      var condition = null;
      switch (data.type) {
        case 1:
          condition = {
            call_history: data.id
          };
          break;
        case 2:
          condition = {
            room: data.id
          };
          break;
      }

      var options = {
        showAll: true
      };
      prescriptionModel.FindByOption(
        condition,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  UpdateStatusOrder(req, res) {
    logController.funcName = 'UpdateStatusOrder';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateStatusOrder!!!', logObj);
    try {
      var id = req.params.id; // id prescription
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidUpdateStatusOrderHis(data);
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      prescriptionModel.UpdateByIdAndFind(
        id,
        {
          order_status: data.order_status
        },
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            return;
          }

          Helper.ResponseFormat(res, true, result.order_ticket_id);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  CreateWithPassword(req, res) {
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog('Create - Prescription Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var prescription = body.one_health_msg.prescription;
      //Valid prescription
      var valid = Validator.ValidPrescriptionCreate(prescription);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      if (!prescription.password) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002'));
        return;
      }

      // Check prescription exist
      prescriptionModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        var prescriptionInfo = result[0];
        console.log('status');
        console.log(status);
        console.log('current status');
        console.log(prescriptionInfo.status);
        console.log('order status');
        console.log(prescriptionInfo.order_status);
        // valid status update
        var allowUpdate = false;
        if (prescriptionInfo.status < 5) {
          allowUpdate = true;
        } else if (
          prescriptionInfo.status == 5 &&
          (prescriptionInfo.order_status == Constant.DRAFT ||
            prescriptionInfo.order_status == Constant.PROCESSING ||
            prescriptionInfo.order_status == Constant.ON_HOLD ||
            prescriptionInfo.order_status == Constant.PENDING)
        ) {
          console.log('hello1');
          allowUpdate = true;
        } else if (status == 8) {
          allowUpdate = true;
        }

        if (allowUpdate) {
          switch (status) {
            case 5:
              if (prescriptionInfo.status == 3 || prescriptionInfo.status == 4) {
                DeliveryInfoModel.FindByPrescription(prescriptionInfo._id, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  var deliveryInhfo = result[0];
                  var data = {
                    prescription: {
                      id: confrim_info.prescription.id
                    },
                    delivery_info: {
                      id: delivery_info._id
                    }
                  };
                  PrescriptionService.PostToHis(data, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                      return;
                    }

                    Helper.ResponseFormat(res, true, result);
                  });
                });
              }
              break;
            case 7:
              if (prescriptionInfo.status == 2) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  // Send noti
                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 3) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  accountModel.FindOneByUserID(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Find account fail: ', logObj);
                      return;
                    }

                    var accountPatient = result[0];
                    var credit_refund = prescriptionInfo.total_credit;
                    var default_rate = 1;
                    credit_refund = Math.floor(credit_refund * default_rate);
                    var cash = {
                      seq: result.seq,
                      cash: {
                        type: 9,
                        description: 'Pharmacy Cancel.'
                      },
                      value: credit_refund
                    };

                    Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function(
                      err,
                      result
                    ) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        return;
                      }

                      if (!result) {
                        logger.error('Refund transaction fail');
                        return;
                      }

                      prescriptionModel.PushByID(
                        prescriptionInfo._id,
                        {
                          refund: result._id
                        },
                        function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          prescriptionModel.UpdateByID(
                            prescriptionInfo._id,
                            {
                              status: 8
                            },
                            function(err, result) {
                              if (err) {
                                Helper.ConsoleLog(err);
                                return;
                              }

                              Helper.ConsoleLog('Change status to refund success');
                            }
                          );
                          Helper.ConsoleLog('Push transaction refund success !!!');
                        }
                      );
                      // Send notification to patient;
                      firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                        if (err) {
                          logger.error(err, logObj);
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (result.length == 0) {
                          logger.error('Token not found.', logObj);
                          Helper.ConsoleLog('Token not found.');
                          return;
                        }

                        var tokenInfo = result[0];
                        var noficationInfo = {
                          title: 'Gữi lại số tiền đã thanh toán',
                          body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Nhà thuốc hủy.'
                        };

                        if (notification_message && notification_message.refund) {
                          var dataNoti = notification_message.refund;
                          noficationInfo.title = dataNoti.title;
                          noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                          noficationInfo.body = noficationInfo.body.replace('@reason@', 'Nhà thuốc hủy');
                        }

                        noficationInfo.type = 27;
                        noficationInfo.extra = {
                          prescription: {
                            id: prescriptionInfo._id
                          }
                        };
                        if (tokenInfo.os) {
                          noficationInfo.os = tokenInfo.os;
                        }

                        // Send Notification
                        PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                          if (err) {
                            logger.error(err);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          Helper.ConsoleLog(result);
                        });
                      });
                    });
                  });

                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 4) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  // Send notification to patient;
                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 5) {
                var url = '';
                //var path = Constant.PHA_UPDATE_ORDER_URL;
                var path = Constant.PHA_CANCEL_ORDER_URL;
                if (his_server && his_server.use == 1) {
                  url = his_server.one_health.url;
                } else {
                  url = his_server.his.url;
                }

                if (!prescriptionInfo.order_code) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                var full_url = url + path;
                console.log(prescriptionInfo.order_code);
                full_url = full_url.replace(':code', prescriptionInfo.order_code);
                var header = {
                  'X-OH-TOKEN': his_server.one_health.key
                };

                if (his_server.use == 1) {
                  header = {
                    'X-OH-TOKEN': his_server.one_health.key,
                    'content-type': 'application/json'
                  };
                } else {
                  header = {
                    'X-OH-TOKEN': his_server.his.key,
                    'content-type': 'application/json'
                  };
                }
                /*var dataReq = {
                                order_meta: {
                                    status: "canceled",
                                    third_party_id: "",
                                    trace_number: "",
                                    trace_date: ""
                                }
                            }*/

                Helper.ConsoleLog('full_url');
                Helper.ConsoleLog(full_url);
                Helper.ConsoleLog('data request');
                Helper.ConsoleLog(dataReq);
                request(
                  {
                    url: full_url,
                    method: 'GET',
                    rejectUnhauthorized: false,
                    headers: header,
                    auth: {
                      user: Constant.PHA_USER,
                      pass: Constant.PHA_PAS,
                      sendImmediately: false
                    },
                    json: true
                  },
                  function(err, httpResponse, body) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }

                    var resultOH = body;
                    Helper.ConsoleLog(body);
                    if (!resultOH) {
                      Helper.ConsoleLog('Request OH problem');
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    Helper.ConsoleLog(typeof resultOH.success);

                    if (resultOH.success !== true) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    // Update
                    prescriptionModel.UpdateByID(
                      prescriptionInfo._id,
                      {
                        status: 7,
                        order_status: Constant.CANCELED
                      },
                      function(err, result) {
                        if (err) {
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        Helper.ResponseFormat(res, true, {});
                        // Send notification to patient;
                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          if (result.length == 0) {
                            logger.error('Token not found.', logObj);
                            Helper.ConsoleLog('Token not found.');
                            return;
                          }

                          var tokenInfo = result[0];
                          var noficationInfo = {
                            title: 'Toa thuốc của bạn đã bị hủy.',
                            body:
                              'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                          };

                          if (notification_message && notification_message.cancel_prescription) {
                            var dataNoti = notification_message.cancel_prescription;
                            noficationInfo.title = dataNoti.title;
                            noficationInfo.body = dataNoti.body;
                            noficationInfo.body = noficationInfo.body;
                          }

                          noficationInfo.type = 37;
                          noficationInfo.extra = {
                            prescription: {
                              id: prescriptionInfo._id
                            }
                          };
                          if (tokenInfo.os) {
                            noficationInfo.os = tokenInfo.os;
                          }

                          // Send Notification Cancel prescription
                          PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                            if (err) {
                              logger.error(err);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ConsoleLog(result);
                          });
                        });
                      }
                    );
                  }
                );
              }
              break;
            case 8:
              if (
                prescriptionInfo.status == 7 &&
                prescriptionInfo.payment_type == 1 &&
                prescriptionInfo.order_code &&
                prescriptionInfo.order_code > ''
              ) {
                prescriptionModel.UpdateByID(
                  prescriptionInfo._id,
                  {
                    status: 8
                  },
                  function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    accountModel.FindOneByUserID(prescriptionInfo.patient._id, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        return;
                      }

                      if (result.length == 0) {
                        logger.error('Find account fail: ', logObj);
                        return;
                      }

                      var accountPatient = result[0];
                      var credit_refund = prescriptionInfo.total_credit;
                      var default_rate = 1;
                      credit_refund = Math.floor(credit_refund * default_rate);
                      var cash = {
                        seq: result.seq,
                        cash: {
                          type: 9,
                          description: 'Pharmacy Cancel.'
                        },
                        value: credit_refund
                      };

                      Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function(
                        err,
                        result
                      ) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (!result) {
                          logger.error('Refund transaction fail');
                          return;
                        }

                        var resultPayment = result;
                        prescriptionModel.PushByID(
                          prescriptionInfo._id,
                          {
                            refund: result._id
                          },
                          function(err, result) {
                            if (err) {
                              logger.error(err, logObj);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ConsoleLog('Push transaction refund success !!!');
                            Helper.ResponseFormat(res, true, {});
                            var url = '';
                            //var path = Constant.PHA_UPDATE_ORDER_URL;
                            var path = Constant.PHA_UPDATE_ORDER_URL;
                            if (his_server && his_server.use == 1) {
                              url = his_server.one_health.url;
                            } else {
                              url = his_server.his.url;
                            }

                            if (!prescriptionInfo.order_code) {
                              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                              return;
                            }

                            var full_url = url + path;
                            console.log(prescriptionInfo.order_code);
                            full_url = full_url.replace(':code', prescriptionInfo.order_code);
                            var header = {
                              'X-OH-TOKEN': his_server.one_health.key
                            };

                            if (his_server.use == 1) {
                              header = {
                                'X-OH-TOKEN': his_server.one_health.key,
                                'content-type': 'application/json'
                              };
                            } else {
                              header = {
                                'X-OH-TOKEN': his_server.his.key,
                                'content-type': 'application/json'
                              };
                            }
                            var dataReq = {
                              order_meta: {
                                status: 'refund',
                                third_party_id: prescriptionInfo._id,
                                trace_number: resultPayment.transaction,
                                trace_date: resultPayment.modified_time
                              }
                            };

                            Helper.ConsoleLog('full_url');
                            Helper.ConsoleLog(full_url);
                            Helper.ConsoleLog('data request');
                            Helper.ConsoleLog(dataReq);
                            request(
                              {
                                url: full_url,
                                method: 'PUT',
                                body: dataReq,
                                rejectUnhauthorized: false,
                                headers: header,
                                auth: {
                                  user: Constant.PHA_USER,
                                  pass: Constant.PHA_PAS,
                                  sendImmediately: false
                                },
                                json: true
                              },
                              function(err, httpResponse, body) {
                                if (err) {
                                  Helper.ConsoleLog(err);
                                  logger.error(err, logObj);
                                  return;
                                }

                                var resultOH = body;
                                Helper.ConsoleLog(body);
                                if (!resultOH) {
                                  Helper.CocnsoleLog('Request OH problem');
                                  return;
                                }

                                Helper.ConsoleLog(typeof resultOH.success);

                                if (resultOH.success !== true) {
                                  return;
                                }

                                // Update
                                prescriptionModel.UpdateByID(
                                  prescriptionInfo._id,
                                  {
                                    status: 8,
                                    order_status: Constant.REFUNDED
                                  },
                                  function(err, result) {
                                    if (err) {
                                      return;
                                    }

                                    Helper.ConsoleLog('Request his sucess');
                                  }
                                );
                              }
                            );
                            // Send notification to patient;
                            firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                              if (err) {
                                logger.error(err, logObj);
                                Helper.ConsoleLog(err);
                                return;
                              }

                              if (result.length == 0) {
                                logger.error('Token not found.', logObj);
                                Helper.ConsoleLog('Token not found.');
                                return;
                              }

                              var tokenInfo = result[0];
                              var noficationInfo = {
                                title: 'Gữi lại số tiền đã thanh toán',
                                body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Nhà thuốc hủy.'
                              };

                              if (notification_message && notification_message.refund) {
                                var dataNoti = notification_message.refund;
                                noficationInfo.title = dataNoti.title;
                                noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                                noficationInfo.body = noficationInfo.body.replace('@reason@', 'Nhà thuốc hủy');
                              }

                              noficationInfo.type = 27;
                              noficationInfo.extra = {
                                prescription: {
                                  id: prescriptionInfo._id
                                }
                              };
                              if (tokenInfo.os) {
                                noficationInfo.os = tokenInfo.os;
                              }

                              // Send Notification
                              PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                                if (err) {
                                  logger.error(err);
                                  Helper.ConsoleLog(err);
                                  return;
                                }

                                Helper.ConsoleLog(result);
                              });
                            });
                          }
                        );
                      });
                    });
                  }
                );
              } else if (prescriptionInfo.status == 7 && prescriptionInfo.payment_type == 1) {
                prescriptionModel.UpdateByID(
                  prescriptionInfo._id,
                  {
                    status: 8
                  },
                  function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    accountModel.FindOneByUserID(prescriptionInfo.patient._id, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        return;
                      }

                      if (result.length == 0) {
                        logger.error('Find account fail: ', logObj);
                        return;
                      }

                      var accountPatient = result[0];
                      var credit_refund = prescriptionInfo.total_credit;
                      var default_rate = 1;
                      credit_refund = Math.floor(credit_refund * default_rate);
                      var cash = {
                        seq: result.seq,
                        cash: {
                          type: 9,
                          description: 'Pharmacy Cancel.'
                        },
                        value: credit_refund
                      };

                      Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function(
                        err,
                        result
                      ) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (!result) {
                          logger.error('Refund transaction fail');
                          return;
                        }

                        var resultPayment = result;
                        prescriptionModel.PushByID(
                          prescriptionInfo._id,
                          {
                            refund: result._id
                          },
                          function(err, result) {
                            if (err) {
                              logger.error(err, logObj);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ResponseFormat(res, true, {});
                            Helper.ConsoleLog('Push transaction refund success !!!');
                          }
                        );
                        // Send notification to patient;
                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          if (result.length == 0) {
                            logger.error('Token not found.', logObj);
                            Helper.ConsoleLog('Token not found.');
                            return;
                          }

                          var tokenInfo = result[0];
                          var noficationInfo = {
                            title: 'Gữi lại số tiền đã thanh toán',
                            body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Nhà thuốc hủy.'
                          };

                          if (notification_message && notification_message.refund) {
                            var dataNoti = notification_message.refund;
                            noficationInfo.title = dataNoti.title;
                            noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                            noficationInfo.body = noficationInfo.body.replace('@reason@', 'Nhà thuốc hủy');
                          }

                          noficationInfo.type = 27;
                          noficationInfo.extra = {
                            prescription: {
                              id: prescriptionInfo._id
                            }
                          };
                          if (tokenInfo.os) {
                            noficationInfo.os = tokenInfo.os;
                          }

                          // Send Notification
                          PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                            if (err) {
                              logger.error(err);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ConsoleLog(result);
                          });
                        });
                      });
                    });
                  }
                );
              } else {
                Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
                return;
              }
              break;
            case 6:
              if (prescriptionInfo.status == 5) {
                var condFind = {
                  'cash_out.invoice': prescriptionInfo.invoice
                };
                if (prescriptionInfo.payment_type == 1) {
                  PaymentHisModel.FindByOption(condFind, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    var paymentInfo = result[0];

                    var url = '';
                    var path = Constant.PHA_UPDATE_ORDER_URL;
                    if (his_server && his_server.use == 1) {
                      url = his_server.one_health.url;
                    } else {
                      url = his_server.his.url;
                    }

                    if (!prescriptionInfo.order_code) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    var full_url = url + path;
                    full_url = full_url.replace(':code', prescriptionInfo.order_code);
                    var header = {
                      'X-OH-TOKEN': his_server.one_health.key
                    };

                    if (his_server.use == 1) {
                      header = {
                        'X-OH-TOKEN': his_server.one_health.key,
                        'content-type': 'application/json'
                      };
                    } else {
                      header = {
                        'X-OH-TOKEN': his_server.his.key,
                        'content-type': 'application/json'
                      };
                    }
                    var dataReq = {
                      order_meta: {
                        status: 'completed',
                        third_party_id: prescriptionInfo._id,
                        trace_number: paymentInfo.transaction,
                        trace_date: paymentInfo.modified_time
                      }
                    };

                    console.log(full_url);

                    request(
                      {
                        url: full_url,
                        method: 'PUT',
                        body: dataReq,
                        rejectUnhauthorized: false,
                        headers: header,
                        auth: {
                          user: Constant.PHA_USER,
                          pass: Constant.PHA_PAS,
                          sendImmediately: false
                        },
                        json: true
                      },
                      function(err, httpResponse, body) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          logger.error(err, logObj);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        Helper.ConsoleLog(body);
                        var resultOH = body;
                        /*try{
                                                resultOH =JSON.parse(body);
                                            }catch (exOH){
                                                //resultOH =body;
                                                Helper.ConsoleLog(exOH);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }*/

                        if (!resultOH) {
                          Helper.ConsoleLog('Request OH problem');
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        if (resultOH.success !== true) {
                          Helper.ConsoleLog(resultOH.errMsg);
                          logger.error(resultOH.errMsg);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        // Update
                        prescriptionModel.UpdateByID(
                          prescriptionInfo._id,
                          {
                            status: 6,
                            order_status: Constant.COMPLETED
                          },
                          function(err, result) {
                            if (err) {
                              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                              return;
                            }

                            Helper.ResponseFormat(res, true, {});
                          }
                        );
                      }
                    );
                  });
                } else {
                  var url = '';
                  var path = Constant.PHA_UPDATE_ORDER_URL;
                  if (his_server && his_server.use == 1) {
                    url = his_server.one_health.url;
                  } else {
                    url = his_server.his.url;
                  }

                  if (!prescriptionInfo.order_code) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  var full_url = url + path;
                  full_url = full_url.replace(':code', prescriptionInfo.order_code);
                  var header = {
                    'X-OH-TOKEN': his_server.one_health.key
                  };

                  if (his_server.use == 1) {
                    header = {
                      'X-OH-TOKEN': his_server.one_health.key,
                      'content-type': 'application/json'
                    };
                  } else {
                    header = {
                      'X-OH-TOKEN': his_server.his.key,
                      'content-type': 'application/json'
                    };
                  }
                  var dataReq = {
                    order_meta: {
                      status: 'completed',
                      third_party_id: '',
                      trace_number: '',
                      trace_date: ''
                    }
                  };

                  request(
                    {
                      url: full_url,
                      method: 'PUT',
                      body: dataReq,
                      rejectUnhauthorized: false,
                      headers: header,
                      auth: {
                        user: Constant.PHA_USER,
                        pass: Constant.PHA_PAS,
                        sendImmediately: false
                      },
                      json: true
                    },
                    function(err, httpResponse, body) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ConsoleLog(body);
                      var resultOH = body;
                      /*try{
                                            resultOH =JSON.parse(body);
                                        }catch (exOH){
                                            //resultOH =body;
                                            Helper.ConsoleLog(exOH);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }*/

                      if (!resultOH) {
                        Helper.ConsoleLog('Request OH problem');
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      if (resultOH.success !== true) {
                        Helper.ConsoleLog(resultOH.errMsg);
                        logger.error(resultOH.errMsg);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      // Update
                      prescriptionModel.UpdateByID(
                        prescriptionInfo._id,
                        {
                          status: 6,
                          order_status: Constant.COMPLETED
                        },
                        function(err, result) {
                          if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                            return;
                          }

                          Helper.ResponseFormat(res, true, {});
                        }
                      );
                    }
                  );
                }
              }
              break;
            default:
              Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
              return;
          }
        } else {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetPageCount(request, res) {
    logController.funcName = 'WebAdminUpdateStatus';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call WebAdminUpdateStatus!!!', logObj);
    try {
      var options = PrescriptionController.getOptions(request);
      prescriptionModel.GetPageCount((err, result) => {
        if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  PrescriptionFindCodeOrder(req, res) {
    logController.funcName = 'PrescriptionFindCodeOrder';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call PrescriptionFindCodeOrder!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.code) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        return;
      }

      var condition = {
        order_code: param.code
      };
      prescriptionModel.FindOptionV2(condition, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('033'));
          return;
        }

        Helper.ResponseFormat(res, true, result[0]);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
      Helper.ConsoleLog(ex);
    }
  },
  search(request, response) {
    var searchvalue = request.body.searchvalue || '';
    var data = {
      page: request.body.page
    };
    data = repoCommon.getQueryParams(data);
    data.sort = {
      modified_time: -1
    };
    data.search = PrescriptionController.getSearchParams(searchvalue);
    data.populate = PrescriptionController.getPopulateParams(searchvalue);
    //console.log('data-----------search --------', data)
    prescriptionModel.count(data.search, numberRow => {
      data.search = null;
      return prescriptionModel.getItemByPage(data, result => {
        Helper.responseJson(response, true, result, 200, {
          totalitem: numberRow,
          curpage: data.page
        });
      });
    });
  },
  count(request, response) {
    return prescriptionModel.count(
      {
        deleted: {
          $ne: 1
        }
      },
      result => {
        Helper.ResponseFormat(response, true, result);
      }
    );
  },
  getPopulateParams(searchvalue) {
    var fieldUser = ['username', 'last_name', 'first_name', 'sex'];
    if (searchvalue == '') {
      return [
        {
          path: 'doctor',
          select: fieldUser
        },
        {
          path: 'patient',
          select: fieldUser
        }
      ];
    }
    return [
      {
        path: 'doctor',
        select: fieldUser,
        match: {
          $or: [
            {
              last_name: new RegExp(searchvalue, 'i')
            },
            {
              first_name: new RegExp(searchvalue, 'i')
            }
          ],
          deleted: {
            $ne: 1
          }
        }
      },
      {
        path: 'patient',
        select: fieldUser,
        match: {
          $or: [
            {
              last_name: new RegExp(searchvalue, 'i')
            },
            {
              first_name: new RegExp(searchvalue, 'i')
            }
          ],
          deleted: {
            $ne: 1
          }
        }
      }
    ];
  },
  getSearchParams(searchvalue) {
    if (searchvalue == '')
      return {
        deleted: {
          $ne: 1
        }
      };
    return {
      $or: [
        {
          last_name: new RegExp(searchvalue, 'i')
        },
        {
          first_name: new RegExp(searchvalue, 'i')
        }
      ],
      deleted: {
        $ne: 1
      }
    };
  },
  WebAdminUpdateStatus(req, res) {
    logController.funcName = 'WebAdminUpdateStatus';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call WebAdminUpdateStatus!!!', logObj);
    try {
      var id = req.params.id;
      var body = Helper.RequestFormatBody(req);
      var status = body.one_health_msg.status;
      if (!status) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      // Check prescription exist
      prescriptionModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        var prescriptionInfo = result[0];
        console.log('status');
        console.log(status);
        console.log('current status');
        console.log(prescriptionInfo.status);
        console.log('order status');
        console.log(prescriptionInfo.order_status);
        // valid status update
        var allowUpdate = false;
        if (prescriptionInfo.status < 5) {
          allowUpdate = true;
        } else if (
          prescriptionInfo.status == 5 &&
          (prescriptionInfo.order_status == Constant.DRAFT ||
            prescriptionInfo.order_status == Constant.PROCESSING ||
            prescriptionInfo.order_status == Constant.ON_HOLD ||
            prescriptionInfo.order_status == Constant.PENDING)
        ) {
          console.log('hello1');
          allowUpdate = true;
        } else if (status == 8) {
          allowUpdate = true;
        }

        if (allowUpdate) {
          switch (status) {
            case 5:
              if (prescriptionInfo.status == 3 || prescriptionInfo.status == 4) {
                DeliveryInfoModel.FindByPrescription(prescriptionInfo._id, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  var delivery_info = result[0];
                  var data = {
                    prescription: {
                      id: prescriptionInfo._id
                    },
                    delivery_info: {
                      id: delivery_info._id
                    }
                  };

                  PrescriptionService.PostToHis(data, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    Helper.ResponseFormat(res, true, result);
                  });
                });
              }
              break;
            case 7:
              if (prescriptionInfo.status == 2) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  // Send noti
                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 3) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  accountModel.FindOneByUserID(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Find account fail: ', logObj);
                      return;
                    }

                    var accountPatient = result[0];
                    var credit_refund = prescriptionInfo.total_credit;
                    var default_rate = 1;
                    credit_refund = Math.floor(credit_refund * default_rate);
                    var cash = {
                      seq: result.seq,
                      cash: {
                        type: 9,
                        description: 'Pharmacy Cancel.'
                      },
                      value: credit_refund
                    };

                    Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function(
                      err,
                      result
                    ) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        return;
                      }

                      if (!result) {
                        logger.error('Refund transaction fail');
                        return;
                      }

                      prescriptionModel.PushByID(
                        prescriptionInfo._id,
                        {
                          refund: result._id
                        },
                        function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          prescriptionModel.UpdateByID(
                            prescriptionInfo._id,
                            {
                              status: 8
                            },
                            function(err, result) {
                              if (err) {
                                Helper.ConsoleLog(err);
                                return;
                              }

                              Helper.ConsoleLog('Change status to refund success');
                            }
                          );
                          Helper.ConsoleLog('Push transaction refund success !!!');
                        }
                      );
                      // Send notification to patient;
                      firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                        if (err) {
                          logger.error(err, logObj);
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (result.length == 0) {
                          logger.error('Token not found.', logObj);
                          Helper.ConsoleLog('Token not found.');
                          return;
                        }

                        var tokenInfo = result[0];
                        var noficationInfo = {
                          title: 'Gữi lại số tiền đã thanh toán',
                          body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Nhà thuốc hủy.'
                        };

                        if (notification_message && notification_message.refund) {
                          var dataNoti = notification_message.refund;
                          noficationInfo.title = dataNoti.title;
                          noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                          noficationInfo.body = noficationInfo.body.replace('@reason@', 'Nhà thuốc hủy');
                        }

                        noficationInfo.type = 27;
                        noficationInfo.extra = {
                          prescription: {
                            id: prescriptionInfo._id
                          }
                        };
                        if (tokenInfo.os) {
                          noficationInfo.os = tokenInfo.os;
                        }

                        // Send Notification
                        PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                          if (err) {
                            logger.error(err);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          Helper.ConsoleLog(result);
                        });
                      });
                    });
                  });

                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 4) {
                prescriptionModel.WebAdminUpdateStatus(id, status, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }
                  // Refund
                  Helper.ResponseFormat(res, true, result);
                  // Send notification to patient;
                  firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                    if (err) {
                      logger.error(err, logObj);
                      Helper.ConsoleLog(err);
                      return;
                    }

                    if (result.length == 0) {
                      logger.error('Token not found.', logObj);
                      Helper.ConsoleLog('Token not found.');
                      return;
                    }

                    var tokenInfo = result[0];
                    var noficationInfo = {
                      title: 'Toa thuốc của bạn đã bị hủy.',
                      body:
                        'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                    };

                    if (notification_message && notification_message.cancel_prescription) {
                      var dataNoti = notification_message.cancel_prescription;
                      noficationInfo.title = dataNoti.title;
                      noficationInfo.body = dataNoti.body;
                      noficationInfo.body = noficationInfo.body;
                    }

                    noficationInfo.type = 37;
                    noficationInfo.extra = {
                      prescription: {
                        id: prescriptionInfo._id
                      }
                    };
                    if (tokenInfo.os) {
                      noficationInfo.os = tokenInfo.os;
                    }

                    // Send Notification Cancel prescription
                    PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                      if (err) {
                        logger.error(err);
                        Helper.ConsoleLog(err);
                        return;
                      }

                      Helper.ConsoleLog(result);
                    });
                  });
                });
              } else if (prescriptionInfo.status == 5) {
                var url = '';
                //var path = Constant.PHA_UPDATE_ORDER_URL;
                var path = Constant.PHA_CANCEL_ORDER_URL;
                if (his_server && his_server.use == 1) {
                  url = his_server.one_health.url;
                } else {
                  url = his_server.his.url;
                }

                if (!prescriptionInfo.order_code) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                var full_url = url + path;
                console.log(prescriptionInfo.order_code);
                full_url = full_url.replace(':code', prescriptionInfo.order_code);
                var header = {
                  'X-OH-TOKEN': his_server.one_health.key
                };

                if (his_server.use == 1) {
                  header = {
                    'X-OH-TOKEN': his_server.one_health.key,
                    'content-type': 'application/json'
                  };
                } else {
                  header = {
                    'X-OH-TOKEN': his_server.his.key,
                    'content-type': 'application/json'
                  };
                }
                /*var dataReq = {
                                order_meta: {
                                    status: "canceled",
                                    third_party_id: "",
                                    trace_number: "",
                                    trace_date: ""
                                }
                            }*/

                Helper.ConsoleLog('full_url');
                Helper.ConsoleLog(full_url);
                Helper.ConsoleLog('data request');
                Helper.ConsoleLog(dataReq);
                request(
                  {
                    url: full_url,
                    method: 'GET',
                    rejectUnhauthorized: false,
                    headers: header,
                    auth: {
                      user: Constant.PHA_USER,
                      pass: Constant.PHA_PAS,
                      sendImmediately: false
                    },
                    json: true
                  },
                  function(err, httpResponse, body) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }

                    var resultOH = body;
                    Helper.ConsoleLog(body);
                    if (!resultOH) {
                      Helper.ConsoleLog('Request OH problem');
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    Helper.ConsoleLog(typeof resultOH.success);

                    if (resultOH.success !== true) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    // Update
                    prescriptionModel.UpdateByID(
                      prescriptionInfo._id,
                      {
                        status: 7,
                        order_status: Constant.CANCELED
                      },
                      function(err, result) {
                        if (err) {
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        Helper.ResponseFormat(res, true, {});
                        // Send notification to patient;
                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          if (result.length == 0) {
                            logger.error('Token not found.', logObj);
                            Helper.ConsoleLog('Token not found.');
                            return;
                          }

                          var tokenInfo = result[0];
                          var noficationInfo = {
                            title: 'Toa thuốc của bạn đã bị hủy.',
                            body:
                              'Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.'
                          };

                          if (notification_message && notification_message.cancel_prescription) {
                            var dataNoti = notification_message.cancel_prescription;
                            noficationInfo.title = dataNoti.title;
                            noficationInfo.body = dataNoti.body;
                            noficationInfo.body = noficationInfo.body;
                          }

                          noficationInfo.type = 37;
                          noficationInfo.extra = {
                            prescription: {
                              id: prescriptionInfo._id
                            }
                          };
                          if (tokenInfo.os) {
                            noficationInfo.os = tokenInfo.os;
                          }

                          // Send Notification Cancel prescription
                          PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                            if (err) {
                              logger.error(err);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ConsoleLog(result);
                          });
                        });
                      }
                    );
                  }
                );
              }
              break;
            case 8:
              if (
                prescriptionInfo.status == 7 &&
                prescriptionInfo.payment_type == 1 &&
                prescriptionInfo.order_code &&
                prescriptionInfo.order_code > ''
              ) {
                prescriptionModel.UpdateByID(
                  prescriptionInfo._id,
                  {
                    status: 8
                  },
                  function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    Helper.ResponseFormat(res, true, {});

                    // TESt
                    /*accountModel.FindOneByUserID(prescriptionInfo.patient._id,function (err,result) {
                                    if(err){
                                        Helper.ConsoleLog(err);
                                        return
                                    }
        
                                    if(result.length == 0){
                                        logger.error("Find account fail: ",logObj);         
                                        return
                                    }
        
                                    var accountPatient = result[0];
                                    var credit_refund = prescriptionInfo.total_credit;
                                    var default_rate = 1;
                                    credit_refund =Math.floor(credit_refund * default_rate);
                                    var cash = {
                                        seq : result.seq,
                                        cash: {
                                            type: 9,
                                            description : "Pharmacy Cancel."
                                
                                        },
                                        value: credit_refund
                                    }
        
                                    Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, "in", 1,"PRE-IN",function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            return;
                                        }
        
                                        if(!result){
                                            logger.error("Refund transaction fail")
                                            return;
                                        }
        
                                        var resultPayment = result;
                                        prescriptionModel.PushByID(prescriptionInfo._id,{ refund : result._id },function(err,result){
                                            if(err){
                                                logger.error(err,logObj);
                                                Helper.ConsoleLog(err);
                                                return;
                                            }
    
                                            Helper.ConsoleLog("Push transaction refund success !!!");
                                            Helper.ResponseFormat(res,true,{})
                                            var url = "";
                                            //var path = Constant.PHA_UPDATE_ORDER_URL;
                                            var path = Constant.PHA_UPDATE_ORDER_URL;
                                            if(his_server && his_server.use == 1){
                                                url = his_server.one_health.url;
                                            }else{
                                                url = his_server.his.url;
                                            }
                
                                            if(!prescriptionInfo.order_code){
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }
                
                                            var full_url =url + path;
                                            console.log(prescriptionInfo.order_code);
                                            full_url =  full_url.replace(":code",prescriptionInfo.order_code);
                                            var header = {
                                                'X-OH-TOKEN' : his_server.one_health.key
                                            }
                        
                                            if(his_server.use == 1){
                                                header = {
                                                    'X-OH-TOKEN' : his_server.one_health.key,
                                                    'content-type': 'application/json'
                                                }
                                            }else{
                                                header = {
                                                    'X-OH-TOKEN' : his_server.his.key,
                                                    'content-type': 'application/json'
                                                }
                                            }
                                            var dataReq = {
                                                order_meta: {
                                                    status: "refund",
                                                    third_party_id: prescriptionInfo._id ,
                                                    trace_number: resultPayment.transaction,
                                                    trace_date: resultPayment.modified_time
                                                }
                                            }
                
                                            Helper.ConsoleLog("full_url");
                                            Helper.ConsoleLog(full_url);
                                            Helper.ConsoleLog("data request");
                                            Helper.ConsoleLog(dataReq);
                                            request({
                                                url:full_url,
                                                method : "PUT",
                                                body : dataReq,
                                                rejectUnhauthorized : false,
                                                headers : header,
                                                auth : {
                                                    'user': Constant.PHA_USER,
                                                    'pass': Constant.PHA_PAS,
                                                    'sendImmediately': false
                                                },
                                                json : true
                                            },function (err, httpResponse, body) {
                                                if (err) {
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return
                                                }
                                 
                                                var resultOH =body;
                                                Helper.ConsoleLog(body);
                                                if(!resultOH){
                                                    Helper.ConsoleLog("Request OH problem");
                                                    return;
                                                }
                
                                                Helper.ConsoleLog( (typeof resultOH.success));
                                              
                                                if(resultOH.success !== true){                          
                                                    return;
                                                }
                        
                                                // Update 
                                                prescriptionModel.UpdateByID(prescriptionInfo._id,{ status : 8, order_status : Constant.REFUNDED },function(err,result){
                                                    if(err){
                                                       return;
                                                    }
                
                                                    
                                                    Helper.ConsoleLog("Request his sucess")
                                                })
                                        })
                                        // Send notification to patient;
                                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id,function (err,result) {
                                            if(err){
                                                logger.error(err,logObj);
                                                Helper.ConsoleLog(err);
                                                return
                                            }
        
                                            if(result.length ==0){
                                                logger.error("Token not found.",logObj);
                                                Helper.ConsoleLog("Token not found.");
                                                return
                                            }
        
                                            var tokenInfo = result[0];
                                            var noficationInfo = {
                                                title : "Gữi lại số tiền đã thanh toán",
                                                body : "Bạn đã dược gữi lại " + credit_refund + "credit"
                                                +"lí do:" + "Nhà thuốc hủy."
                                            }
        
                                            if(notification_message && notification_message.refund){
                                                var dataNoti = notification_message.refund;
                                                noficationInfo.title = dataNoti.title
                                                noficationInfo.body =  dataNoti.body.replace("@credit@",credit_refund )
                                                noficationInfo.body =  noficationInfo.body.replace("@reason@","Nhà thuốc hủy" )
                                            }
        
                                            noficationInfo.type = 27
                                            noficationInfo.extra = {
                                                prescription :{
                                                    id : prescriptionInfo._id
                                                }
                                            }
                                            if(tokenInfo.os){
                                                noficationInfo.os = tokenInfo.os;
                                            }
        
                                            // Send Notification
                                            PushNotification.SendNotification(noficationInfo,tokenInfo.token,function (err,result) {
                                                if(err){
                                                    logger.error(err);
                                                    Helper.ConsoleLog(err);
                                                    return;
                                                }
        
                                                Helper.ConsoleLog(result);
                                            })
                                        })
                                    })
                                })
                            })
                                */
                  }
                );
              } else if (prescriptionInfo.status == 7 && prescriptionInfo.payment_type == 1) {
                prescriptionModel.UpdateByID(
                  prescriptionInfo._id,
                  {
                    status: 8
                  },
                  function(err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    accountModel.FindOneByUserID(prescriptionInfo.patient._id, function(err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        return;
                      }

                      if (result.length == 0) {
                        logger.error('Find account fail: ', logObj);
                        return;
                      }

                      var accountPatient = result[0];
                      var credit_refund = prescriptionInfo.total_credit;
                      var default_rate = 1;
                      credit_refund = Math.floor(credit_refund * default_rate);
                      var cash = {
                        seq: result.seq,
                        cash: {
                          type: 9,
                          description: 'Pharmacy Cancel.'
                        },
                        value: credit_refund
                      };

                      Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function(
                        err,
                        result
                      ) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (!result) {
                          logger.error('Refund transaction fail');
                          return;
                        }

                        var resultPayment = result;
                        prescriptionModel.PushByID(
                          prescriptionInfo._id,
                          {
                            refund: result._id
                          },
                          function(err, result) {
                            if (err) {
                              logger.error(err, logObj);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ResponseFormat(res, true, {});
                            Helper.ConsoleLog('Push transaction refund success !!!');
                          }
                        );
                        // Send notification to patient;
                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function(err, result) {
                          if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          if (result.length == 0) {
                            logger.error('Token not found.', logObj);
                            Helper.ConsoleLog('Token not found.');
                            return;
                          }

                          var tokenInfo = result[0];
                          var noficationInfo = {
                            title: 'Gữi lại số tiền đã thanh toán',
                            body: 'Bạn đã dược gữi lại ' + credit_refund + 'credit' + 'lí do:' + 'Nhà thuốc hủy.'
                          };

                          if (notification_message && notification_message.refund) {
                            var dataNoti = notification_message.refund;
                            noficationInfo.title = dataNoti.title;
                            noficationInfo.body = dataNoti.body.replace('@credit@', credit_refund);
                            noficationInfo.body = noficationInfo.body.replace('@reason@', 'Nhà thuốc hủy');
                          }

                          noficationInfo.type = 27;
                          noficationInfo.extra = {
                            prescription: {
                              id: prescriptionInfo._id
                            }
                          };
                          if (tokenInfo.os) {
                            noficationInfo.os = tokenInfo.os;
                          }

                          // Send Notification
                          PushNotification.SendNotification(noficationInfo, tokenInfo.token, function(err, result) {
                            if (err) {
                              logger.error(err);
                              Helper.ConsoleLog(err);
                              return;
                            }

                            Helper.ConsoleLog(result);
                          });
                        });
                      });
                    });
                  }
                );
              } else {
                Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
                return;
              }
              break;
            case 6:
              if (prescriptionInfo.status == 5) {
                var condFind = {
                  'cash_out.invoice': prescriptionInfo.invoice
                };
                if (prescriptionInfo.payment_type == 1) {
                  PaymentHisModel.FindByOption(condFind, function(err, result) {
                    if (err) {
                      console.log('error ', err);
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    var paymentInfo = result[0];

                    var url = '';
                    var path = Constant.PHA_UPDATE_ORDER_URL;
                    if (his_server && his_server.use == 1) {
                      url = his_server.one_health.url;
                    } else {
                      url = his_server.his.url;
                    }

                    console.log('prescriptionInfo.order_code ', prescriptionInfo.order_code);
                    if (!prescriptionInfo.order_code) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    var full_url = url + path;
                    full_url = full_url.replace(':code', prescriptionInfo.order_code);
                    console.log('Request PHA url ', full_url);
                    var header = {
                      'X-OH-TOKEN': his_server.one_health.key
                    };

                    if (his_server.use == 1) {
                      header = {
                        'X-OH-TOKEN': his_server.one_health.key,
                        'content-type': 'application/json'
                      };
                    } else {
                      header = {
                        'X-OH-TOKEN': his_server.his.key,
                        'content-type': 'application/json'
                      };
                    }

                    var dataReq = {
                      order_meta: {
                        status: 'completed',
                        third_party_id: prescriptionInfo._id,
                        trace_number: paymentInfo.transaction,
                        trace_date: paymentInfo.modified_time
                      }
                    };

                    console.log('data Req', JSON.stringify(dataReq));

                    request(
                      {
                        url: full_url,
                        method: 'PUT',
                        body: dataReq,
                        rejectUnhauthorized: false,
                        headers: header,
                        auth: {
                          user: Constant.PHA_USER,
                          pass: Constant.PHA_PAS,
                          sendImmediately: false
                        },
                        json: true
                      },
                      function(err, httpResponse, body) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          logger.error(err, logObj);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        Helper.ConsoleLog(body);
                        var resultOH = body;
                        /*try{
                                                resultOH =JSON.parse(body);
                                            }catch (exOH){
                                                //resultOH =body;
                                                Helper.ConsoleLog(exOH);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }*/

                        if (!resultOH) {
                          Helper.ConsoleLog('Request OH problem');
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        if (resultOH.success !== true) {
                          Helper.ConsoleLog(resultOH.errMsg);
                          logger.error(resultOH.errMsg);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }

                        // Update
                        prescriptionModel.UpdateByID(
                          prescriptionInfo._id,
                          {
                            status: 6,
                            order_status: Constant.COMPLETED
                          },
                          function(err, result) {
                            if (err) {
                              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                              return;
                            }

                            Helper.ResponseFormat(res, true, {});
                          }
                        );
                      }
                    );
                  });
                } else {
                  var url = '';
                  var path = Constant.PHA_UPDATE_ORDER_URL;
                  if (his_server && his_server.use == 1) {
                    url = his_server.one_health.url;
                  } else {
                    url = his_server.his.url;
                  }

                  if (!prescriptionInfo.order_code) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  var full_url = url + path;
                  full_url = full_url.replace(':code', prescriptionInfo.order_code);
                  var header = {
                    'X-OH-TOKEN': his_server.one_health.key
                  };

                  if (his_server.use == 1) {
                    header = {
                      'X-OH-TOKEN': his_server.one_health.key,
                      'content-type': 'application/json'
                    };
                  } else {
                    header = {
                      'X-OH-TOKEN': his_server.his.key,
                      'content-type': 'application/json'
                    };
                  }
                  var dataReq = {
                    order_meta: {
                      status: 'completed',
                      third_party_id: '',
                      trace_number: '',
                      trace_date: ''
                    }
                  };

                  request(
                    {
                      url: full_url,
                      method: 'PUT',
                      body: dataReq,
                      rejectUnhauthorized: false,
                      headers: header,
                      auth: {
                        user: Constant.PHA_USER,
                        pass: Constant.PHA_PAS,
                        sendImmediately: false
                      },
                      json: true
                    },
                    function(err, httpResponse, body) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ConsoleLog(body);
                      var resultOH = body;
                      /*try{
                                            resultOH =JSON.parse(body);
                                        }catch (exOH){
                                            //resultOH =body;
                                            Helper.ConsoleLog(exOH);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }*/

                      if (!resultOH) {
                        Helper.ConsoleLog('Request OH problem');
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      if (resultOH.success !== true) {
                        Helper.ConsoleLog(resultOH.errMsg);
                        logger.error(resultOH.errMsg);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      // Update
                      prescriptionModel.UpdateByID(
                        prescriptionInfo._id,
                        {
                          status: 6,
                          order_status: Constant.COMPLETED
                        },
                        function(err, result) {
                          if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                            return;
                          }

                          Helper.ResponseFormat(res, true, {});
                        }
                      );
                    }
                  );
                }
              }
              break;
            default:
              Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
              return;
          }
        } else {
          Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
          return;
        }
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  export(request, response) {
    var options = PrescriptionController.getOptions(request);
    prescriptionModel.export(
      options,
      (err, result) => {
        if (err) return Helper.ResponseFormat(response, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(response, true, result);
      },
      options
    );
  },
  getOptions(request) {
    var queryInfo = request.query;
    var options = {};
    if (queryInfo.page) options.page = queryInfo.page;
    if (queryInfo.patient) options.patient = queryInfo.patient;
    if (queryInfo.doctor) options.doctor = queryInfo.doctor;
    if (queryInfo.from) options.from = new Date(queryInfo.from);
    if (queryInfo.to) options.to = new Date(queryInfo.to);
    if (queryInfo.status) options.status = queryInfo.status;
    if (queryInfo.sortFeild) options.sortFeild = queryInfo.sortFeild;
    if (queryInfo.sortType) options.sortType = queryInfo.sortType;
    if (queryInfo.search) options.search = queryInfo.search;
    return options;
  },
  sendDataToHis: async (req, res, next) => {
    try {
      const orderData = req.body.one_health_msg;
      if (!orderData) {
        return Helper.ResponseFormat(res, false, {}, 'Invalid data !');
      }
      const his_url = `${banthuocConfig.queryURL}/users/drohdev/orderType1`;
      const data = await createHisRequest(his_url, 'POST', banthuocConfig.headers, orderData);
      return Helper.ResponseFormat(res, true, data);
      // return request(
      //   {
      //     url: his_url,
      //     method: 'POST',
      //     rejectUnhauthorized: false,
      //     headers: {
      //       'X-OH-TOKEN': 'WcNKg2TVBEf0693URAx11DesBUw9xzZVLgv',
      //       Authorization: 'Basic ZGV2OmNudHQyMDIw'
      //     },
      //     body: orderData,
      //     json: true
      //   },
      //   function(err, httpResponse, body) {
      //     if (err) {
      //       Helper.ConsoleLog(err);
      //       logger.error(err, logObj);
      //       return Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
      //     }
      //     // console.log("======> orderData", orderData);
      //     // console.log("======> body", body);
      //     return Helper.ResponseFormat(res, true, body);
      //   }
      // );
    } catch (error) {
      logger.error(error, logObj);
      Helper.ConsoleLog(error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  cancelFromHis: async (req, res, next) => {
    try {
      const hisOrderId = req.params.his_order_id;
      if (!hisOrderId) {
        return Helper.ResponseFormat(res, false, {}, 'His order id is not found !');
      }
      const his_url = `${banthuocConfig.queryURL}/orders/cancel/${hisOrderId}`;
      const data = await createHisRequest(his_url, 'GET', banthuocConfig.headers);
      return Helper.ResponseFormat(res, true, data);
      // return request(
      //   {
      //     url: his_url,
      //     method: 'GET',
      //     rejectUnhauthorized: false,
      //     headers: {
      //       'X-OH-TOKEN': 'WcNKg2TVBEf0693URAx11DesBUw9xzZVLgv',
      //       Authorization: 'Basic ZGV2OmNudHQyMDIw'
      //     },
      //     body: orderData,
      //     json: true
      //   },
      //   function(err, httpResponse, body) {
      //     if (err) {
      //       Helper.ConsoleLog(err);
      //       logger.error(err, logObj);
      //       return Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
      //     }
      //     // console.log("======> orderData", orderData);
      //     // console.log("======> body", body);
      //     return Helper.ResponseFormat(res, true, body);
      //   }
      // );
    } catch (error) {
      logger.error(error, logObj);
      Helper.ConsoleLog(error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  }
};

async function SyncStatusOrderPres(hisOrderCode) {
  try {
    console.log('hisOrderCode ', hisOrderCode);
    //var hisOrderCode = "MO190710-0098"
    var url = `${banthuocConfig.queryURL}/orders/${hisOrderCode}`;
    // var header = {
    //   'X-OH-TOKEN': 'WcNKg2TVBEf0693URAx11DesBUw9xzZVLgv',
    //   Authorization: 'Basic ZGV2OmNudHQyMDIw'
    // };
    const headers = banthuocConfig.headers;

    var result = await Helper.RequestPromise({
      url,
      method: 'GET',
      headers,
      json: true
    });

    // var result = {
    //   success: true,
    //   error: {
    //     code: 200,
    //     message: ""
    //   },
    //   data: {
    //     billing_first_name: "Quynh",
    //     billing_last_name: "Pham",
    //     billing_address_1:
    //       "333 dang thai than, Phường 2, Thành phố Đà Lạt, Lâm Đồng",
    //     billing_address_2:
    //       "333 dang thai than, Phường 2, Thành phố Đà Lạt, Lâm Đồng",
    //     billing_city: "68",
    //     billing_email: "test@gmail.com",
    //     billing_phone: "01884372004",
    //     shipping_first_name: "Quynh",
    //     shipping_last_name: "Pham",
    //     shipping_address_1:
    //       "333 dang thai than, Phường 2, Thành phố Đà Lạt, Lâm Đồng",
    //     shipping_address_2:
    //       "333 dang thai than, Phường 2, Thành phố Đà Lạt, Lâm Đồng",
    //     shipping_city: "68",
    //     shipping_email: "test@gmail.com",
    //     shipping_phone: "01884372004",
    //     order_meta: {
    //       order_code: "MO190710-0098",
    //       total_original_price: "74119.50",
    //       total_price: "74120.00",
    //       total_discount: "0.00",
    //       shipping_price: "0.00",
    //       status: "processing",
    //       order_date: "2019-07-10",
    //       third_party_id: "5d25881fd2f4df3c2fa3b8fa",
    //       trace_number: "0",
    //       trace_date: "0000-00-00"
    //     }
    //   }
    // };

    if (result && result.success) {
      if (result.data.order_meta) {
        var pres = await SalePresModel.Model.findOne({
          'his_order_info.order_code': result.data.order_meta.order_code
        });
        console.log('sale prescription ', pres.his_order_info);
        if (pres) {
          console.log('result.data', result.data.order_meta.status);
          pres.his_order_info.order_status = result.data.order_meta.status;
          var update = await SalePresModel.Model.update({ _id: pres._id }, { his_order_info: pres.his_order_info });
          console.log(update);
        }
      }
    }
  } catch (ex) {
    console.error(ex);
  }
}

async function SyncOrderDelivery() {
  try {
    var records = await SalePresModel.Model.find({
      pres_status_new: 'delivery'
    });
    if (records && records.length > 0) {
      records.forEach(async item => {
        if (item.his_order_info) {
          await SyncStatusOrderPres(item.his_order_info.order_code);
        }
      });
    }
  } catch (ex) {
    console.error(ex);
  }
}

cron.schedule('*/5 * * * *', () => {
  console.log('-------- AUTO UPDATE PRESCRIPTION STATUS IS STARTING ------');
  SyncOrderDelivery().then(suc => {
    console.log('-------- AUTO UPDATE PRESCRIPTION STATUS IS DONE ------');
  });
});

module.exports = PrescriptionController;
