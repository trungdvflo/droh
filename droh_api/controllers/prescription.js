/**
 * Created by Admin on 4/23/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var Transaction = require('../helper/transaction');
var PushNotification = require('../helper/push_notification');
var prescriptionModel = require('../models/prescription');
var roomModel = require('../models/room-list');
var callHistoryModel = require('../models/call_history');
var firebaseModel = require('../models/firebase_token');
var userModel = require('../models/user');
var AccountModel = require('../models/account');
var FirebaseModel = require('../models/firebase_token');
var InvoiceModel = require('../models/invoice');
var InvoiceService = require('../service/invoice');
// Service
var PrescriptionService = require('../service/prescription');
var OtherLog = require('../helper/log_other');
var nconf = require('nconf');
var formatCurrencyOps = {
  minimumFractionDigits: 0
};
// Contants
var Contants = require('../contants');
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
// Service
var DeliveryInfoServie = require('../service/delivery_info');
var PrescriptionService = require('../service/prescription');
const OrderModel = require('../models/order');
var logger = require('../helper/logger');
var logController = {
  funcName: '',
  fileName: 'prescription',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var CheckPromotionInvoice = async function (invoice) {
  invoice = await InvoiceService.CheckPromotionForInvoiceData(invoice);
  return invoice;
};
var PrescriptionController = {
  GetAll: function (req, res) {
    logController.funcName = 'GetAll';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call GetAll!!!', logObj);
    Helper.ConsoleLog('GetAll - Prescription Controller', req.headers, req.body);
    try {
      var page = req.query.page;
      var patient = req.query.patient;
      var doctor = req.query.doctor;
      var options = {};
      if (page) {
        options.page = page;
      }

      if (patient) {
        options.patient = patient;
      }

      if (doctor) {
        options.doctor = doctor;
      }
      prescriptionModel.GetAll(function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByID: async function (req, res) {
    logController.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByID!!!', logObj);
    Helper.ConsoleLog('FindOneByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      var query = req.query;
      var headers = req.headers;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      prescriptionModel.FindOneByID(id, async function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        result = JSON.parse(JSON.stringify(result));
        if (result.length > 0) result = result[0];
        var checkInvoice = query.checkinvoice || headers.checkinvoice;
        var invoiceId = null;
        var invoicePrePay = null;
        var invoicePostPaid = null;
        if (result.invoice) invoiceId = result.invoice._id || result.invoice;

        console.log('checkInvoice ', checkInvoice);
        if (checkInvoice) {
          var invoice = await InvoiceModel.Model.findOne({
            _id: invoiceId
          });
          if (invoice)
            if (invoice.status != 'paid') {
              invoicePrePay = invoice;
              invoicePrePay = await InvoiceService.CheckPromotionForInvoiceData(invoicePrePay);
              invoicePostPaid = Helper.CreateTempInvoice(
                'prescription',
                'out',
                'postpaid',
                invoice.originMoney,
                invoice.originMoney,
                invoice.creator,
                invoice.user
              );
              invoicePostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoicePostPaid);
            } else {
              invoicePrePay = Object.assign(invoice);
              invoicePostPaid = Object.assign(invoice);
            }

          //invoicePrePay = await InvoiceService.CheckPromotionAndFindPromotionInfo(invoiceId,'prepay',true);
          //invoicePostPaid = await InvoiceService.CheckPromotionAndFindPromotionInfo(invoiceId,'postpay',true);
        }
        //console.log("invoicePrePay ",invoicePrePay)
        result.invoice = invoicePrePay;
        result.invoicePostPaid = invoicePostPaid;
        Helper.ResponseFormat(res, true, [result]);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  DeleteByID: function (req, res) {
    logController.funcName = 'DeleteByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call DeleteByID!!!', logObj);
    Helper.ConsoleLog('DeleteByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      prescriptionModel.DeleteByID(id, function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  Create: function (req, res) {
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
      userModel.GetOneByID(prescription.doctor.id, function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
          return;
        }

        var doctor = result[0];
        logger.info(JSON.stringify(doctor), logObj);
        // var data = new Object();
        // Check id patient
        userModel.GetOneByID(prescription.patient.id, function (err, result) {
          if (err) {
            Helper.ConsoleLog(err);
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023', 'patient is not exsited'));
            return;
          }
          // Check Account
          accountModel.FindOneByUserID(prescription.patient.id, function (err, result) {
            if (err) {
              Helper.ConsoleLog(err);
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A007', 'Patient have not account.'));
              return;
            }

            var patientAccount = result[0];
            accountModel.FindOneByUserID(doctor._id, function (err, result) {
              if (err) {
                Helper.ConsoleLog(err);
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('A006', 'doctor have not account'));
                return;
              }
              var doctorAccount = result[0];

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
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              drugModel.FindByListDrug(listDrug, function (err, result) {
                if (err) {
                  Helper.ConsoleLog(err);
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ConsoleLog(result);
                Helper.ConsoleLog('Drug count : %s', drugsCount);
                Helper.ConsoleLog('result lenght %s', result.length);
                // reparse to clear RowDataPacket
                result = JSON.parse(JSON.stringify(result));
                var total = 0;
                for (var i = 0; i < prescription.prescription.length; i++) {
                  if (prescription.prescription[i].drug) {
                    for (var j = 0; j < result.length; j++) {
                      if (result[j].drug_material_id == prescription.prescription[i].drug) {
                        prescription.prescription[i].drug = result[j];
                        prescription.prescription[i].drug.price = Math.round(prescription.prescription[i].drug.price);
                        //Helper.ConsoleLog( prescription.prescription[i].drug  )
                        total += result[j].price * prescription.prescription[i].total_quantity;
                        result.splice(j, 1);
                        break;
                      }
                    }
                  }
                }

                if (prescription.type == 1) {
                  var call_condition = {
                    room: prescription.room
                  };
                  callHistoryModel.FindByOption(call_condition, function (err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('C001', 'Call History invalid'));
                      return;
                    }

                    Helper.ConsoleLog(prescription.prescription);

                    var new_prescription = {
                      doctor: prescription.doctor.id,
                      patient: prescription.patient.id,
                      diagnose: prescription.diagnose,
                      summary_note: prescription.summary_note,
                      status: 1,
                      created_time: Helper.GetCurrentDate(),
                      modified_time: Helper.GetCurrentDate(),
                      prescription: prescription.prescription,
                      call_history: result[0]._id
                    };

                    if (prescription.icd10) {
                      new_prescription.icd10 = prescription.icd10;
                    }

                    /* status prescription
                                         1 : doctor complete patient,
                                         2 patient confirm not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                    // auto update status to 2 -- because wait user trai nghiem
                    new_prescription.status = 2;
                    new_prescription.total = total;
                    var delivery_fee = 0;
                    if (cash_info.delivery) {
                      delivery_fee = cash_info.delivery;
                      new_prescription.delivery_fee = delivery_fee;
                    }
                    var total_credit = Math.round(total / cash_info.money_per_credit) + delivery_fee;
                    new_prescription.total_credit = total_credit;
                    new_prescription.money_per_credit = cash_info.money_per_credit;
                    new_prescription.delivery_fee = delivery_fee;

                    PrescriptionService.Create(new_prescription, function (err, result) {
                      //prescriptionModel.Create(new_prescription,function (err,result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }
                      var newPrescription = JSON.parse(JSON.stringify(result));
                      Helper.ResponseFormat(res, true, result);

                      //Send noti
                      firebaseModel.FindOneByUser(newPrescription.patient, function (err, result) {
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
                        PushNotification.SendNotification(data, tokenInfo.token, function (err, result) {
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
                } else if (prescription.type == 2) {
                  roomModel.FindRoomByRoomNum(prescription.room, function (err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('R003', 'Room invalid'));
                      return;
                    }

                    var roomInfo = result[0];
                    if (!roomInfo.from || !roomInfo.from._id || !roomInfo.to || !roomInfo.to._id) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    var new_prescription = {
                      doctor: prescription.doctor.id,
                      patient: prescription.patient.id,
                      diagnose: prescription.diagnose,
                      summary_note: prescription.summary_note,
                      status: 1,
                      created_time: Helper.GetCurrentDate(),
                      modified_time: Helper.GetCurrentDate(),
                      prescription: prescription.prescription,
                      room: roomInfo._id
                    };

                    if (prescription.icd10) {
                      new_prescription.icd10 = prescription.icd10;
                    }

                    /* status prescription
                                         1 : doctor complete patient,
                                         2 patient complete not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                    // auto update status to 2 -- because wait user trai nghiem
                    new_prescription.status = 2;
                    new_prescription.total = total;
                    var delivery_fee = 0;
                    if (cash_info.delivery) {
                      delivery_fee = cash_info.delivery;
                      new_prescription.delivery_fee = delivery_fee;
                    }
                    var total_credit = Math.round(total / cash_info.money_per_credit) + delivery_fee;
                    new_prescription.total_credit = total_credit;
                    new_prescription.money_per_credit = cash_info.money_per_credit;

                    PrescriptionService.Create(new_prescription, function (err, result) {
                      //prescriptionModel.Create(new_prescription,function (err,result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }
                      var newPrescription = result;
                      Helper.ResponseFormat(res, true, result);
                      firebaseModel.FindOneByUser(newPrescription.patient, function (err, result) {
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
                        PushNotification.SendNotification(data, tokenInfo.token, function (err, result) {
                          if (err) {
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                          }

                          Helper.ConsoleLog(result);
                        });
                        /*var data = {
                                                    title : "Bạn có toa thuốc mới.",
                                                    body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                }
                                                if (notification_message){
                                                    if (notification_message.new_prescription){
                                                        data = notification_message.new_prescription
                                                        data.title = data.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                        data.body = data.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                    }

                                                }

                                                data.type = 5 // prescription
                                                data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                data.os = result[0].os;
                                                Helper.ConsoleLog(JSON.stringify(data));
                                                PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog(err);
                                                        logger.error(err,logObj);
                                                        return;
                                                    }

                                                    Helper.ConsoleLog(result);
                                                })*/
                      });
                    });
                  });
                } else {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
                  return;
                }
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
  UpdateByID: function (req, res) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateByID!!!', logObj);
    Helper.ConsoleLog('UpdateByID - Prescription Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      var body = Helper.RequestFormatBody(req);
      var prescription = body.one_health_msg.prescription;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      var valid = Validator.ValidPrescriptionEdit(prescription);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      //Check id doctor
      userModel.GetOneByID(prescription.doctor.id, function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
          return;
        }

        // Check id patient
        userModel.GetOneByID(prescription.patient.id, function (err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023', 'patient is not exsited'));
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
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          drugModel.FindByListDrug(listDrug, function (err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (drugsCount != result.length) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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

            prescriptionModel.UpdateByID(id, new_prescription, function (err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  ChangeStatus: async function (req, res) {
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
            7 pharmacy cancel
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

      prescriptionModel.FindOneByID(confrim_info.prescription.id, async function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P001', 'Prescription is not existed'));
          return;
        }

        if (result[0].patient._id != confrim_info.patient.id) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P002', 'Patient of prescription invalid'));
          return;
        }

        var prescriptionInfo = result[0];
        if (confrim_info.status == prescriptionInfo.status) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('P004', 'Status invalid'));
          return;
        }

        var invoiceInfo = await InvoiceModel.Model.findOne({
          _id: prescriptionInfo.invoice
        });

        invoiceInfo = await CheckPromotionInvoice(invoiceInfo);

        if (invoiceInfo) UpdateStatus(invoiceInfo);

        function UpdateStatus(orderInfo) {
          var total_delivery = orderInfo.totalCredit + cash_info.delivery;

          // Update status prescription
          var updateStatus = {
            status: confrim_info.status // confrim
          };

          accountModel.FindOneByUserID(result[0].patient._id, async function (err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A007', 'Patient have not account.'));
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
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit.')
              );
              return;
            }

            accountModel.FindOneByUserID(prescriptionInfo.doctor._id, function (err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('A006', 'Doctor have not account.'));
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
                Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash_out, 'out', 1, 'PRE-OUT', function (
                  err,
                  result
                ) {
                  //Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                  if (err) {
                    Helper.ConsoleLog('Cash Out fail !!!');
                    Helper.ConsoleLog(err);
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  Helper.ConsoleLog(result);
                  if (!result) {
                    Helper.ResponseFormat(res, false, Error.GetError('T002', 'Transaction fail.'));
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

                  Transaction.CashInOutAutoGenTransactionID(doctorAccount._id, cash_in, 'out', 1, 'PRE-IN', function (
                    err,
                    result
                  ) {
                    //Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      Helper.ConsoleLog('Cash In fail !!!');
                      Helper.ConsoleLog(err);
                      return;
                    }

                    Helper.ConsoleLog(result);
                    if (!result) {
                      Helper.ResponseFormat(res, false, Error.GetError('T002', 'Transaction fail.'));
                      Helper.ConsoleLog('Cash In fail please check data !!!');
                      return;
                    }

                    Helper.ConsoleLog('Cash In success !!!');
                    Helper.ConsoleLog(confrim_info.prescription.id);
                    prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                      if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ConsoleLog(result.nModified);
                      if (!result.nModified || result.nModified == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ResponseFormat(res, true, result);
                    });

                    // Send Noti to patient
                    firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function (err, result) {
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
                      PushNotification.SendNotification(data, result[0].token, function (err, result) {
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

                DeliveryInfoServie.Create(delivery_info, function (err, result, app_err) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                  }

                  var delivery_info = result;
                  /*var cash_out_delivery = {
                                        cash: {
                                            type: 4,
                                            prescription: prescriptionInfo._id,
                                            delivery_fee: cash_info.delivery,
                                        },
                                        value: total_delivery
                                    }*/

                  // Begin Test new payment
                  updateStatus.payment_type = 1;
                  if (delivery_info && delivery_info._id)
                    updateStatus.delivery = delivery_info._id
                  prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (!result.nModified || result.nModified == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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

                    Helper.ResponseFormat(res, true, result);

                    // PrescriptionService.PostToHis(data, function (err, result) {
                    //   if (err) {
                    //     Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    //     return;
                    //   }

                    //   Helper.ResponseFormat(res, true, result);
                    // });

                    // Send Noti to patient
                    /*firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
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

                                            var data = {
                                                title: "Thanh toán toa thuốc",
                                                body: "Bạn vừa thanh toán thành công toa thuốc " + total_delivery + " credit."
                                            }


                                            if (notification_message.prescription_pay) {
                                                var dataConfig = notification_message.prescription_pay
                                                data.title = dataConfig.title
                                                data.body = dataConfig.body.replace("@value@", total_delivery)
                                            }

                                            data.type = 13 // Cash out prescription pay credit and delivery
                                            data.extra = { prescription: { id: prescriptionInfo._id } }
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
                                        })*/
                  });
                  // End Test

                  /* Comment test
                                    var cash_out_delivery = {
                                        cash: {
                                            invoiceCode: orderInfo.code,
                                            invoice: orderInfo._id
                                        },
                                        value: total_delivery
                                    }

                                    var tran_id = (new Date).getTime();
                                    Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash_out_delivery, "out", 1, "PRE-OUT", function (err, result) {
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

                                        updateStatus.payment_type = 1;
                                        prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                                            if (err) {
                                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                return;
                                            }

                                            if (!result.nModified || result.nModified == 0) {
                                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                return;
                                            }

                                            var data = {
                                                prescription: {
                                                    id: confrim_info.prescription.id
                                                },
                                                delivery_info: {
                                                    id: delivery_info._id
                                                }
                                            }

                                            PrescriptionService.PostToHis(data, function (err, result) {
                                                if (err) {
                                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                    return;
                                                }

                                                Helper.ResponseFormat(res, true, result);
                                            })


                                        });

                                        // Send Noti to patient
                                        firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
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

                                            var data = {
                                                title: "Thanh toán toa thuốc",
                                                body: "Bạn vừa thanh toán thành công toa thuốc " + total_delivery + " credit."
                                            }


                                            if (notification_message.prescription_pay) {
                                                var dataConfig = notification_message.prescription_pay
                                                data.title = dataConfig.title
                                                data.body = dataConfig.body.replace("@value@", total_delivery)
                                            }

                                            data.type = 13 // Cash out prescription pay credit and delivery
                                            data.extra = { prescription: { id: prescriptionInfo._id } }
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


                                    Helper.ConsoleLog("Cash out delivery success");

                                    */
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
                DeliveryInfoServie.Create(delivery_info, function (err, result, app_err) {
                  if (err) {
                    Helper.ConsoleLog(err);
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                  }

                  var delivery_info = result;

                  updateStatus.payment_type = 2;
                  if (delivery_info && delivery_info._id)
                    updateStatus.delivery = delivery_info._id
                  prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (!result.nModified || result.nModified == 0) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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

                    Helper.ResponseFormat(res, true, result);
                    // PrescriptionService.PostToHis(data, function (err, result) {
                    //   if (err) {
                    //     Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    //     return;
                    //   }

                    //   Helper.ResponseFormat(res, true, result);
                    // });
                  });
                });
              } else {
                var prescriptionUpdateResult = result;

                prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  if (!result.nModified || result.nModified == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  Helper.ResponseFormat(res, true, result);
                });
              }
            });
          });
        }
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  StatPrescriptionByDayMonthYear: function (req, res) {
    logController.funcName = 'StatPrescriptionByDayMonthYear';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call StatPrescriptionByDayMonthYear!!!', logObj);
    try {
      var query = req.query;
      if (!query) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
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
      PrescriptionService.StatPrescriptionByDayMonthYear(type, day, month, year, function (err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByCallHistoryOrChat: function (req, res) {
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
        function (err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  /*
   * Update Status Order From His
   */
  UpdateStatusOrder: function (req, res) {
    logController.funcName = 'UpdateStatusOrder';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateStatusOrder!!!', logObj);
    try {
      var id = req.params.id; // id prescription
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidUpdateStatusOrderHis(data);
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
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
        function (err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result.order_ticket_id);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CreateWithPassword: function (req, res) {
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
        return;
      }

      //Check id doctor
      userModel.GetOneByID(
        prescription.doctor.id,
        function (err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
            return;
          }

          var doctor = result[0];

          if (doctor.password != prescription.password) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
            return;
          }

          logger.info(JSON.stringify(doctor), logObj);
          Helper.ConsoleLog(doctor);
          // Check id patient
          userModel.GetOneByID(prescription.patient.id, function (err, result) {
            if (err) {
              Helper.ConsoleLog(err);
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('U023', 'patient is not exsited'));
              return;
            }
            // Check Account
            accountModel.FindOneByUserID(prescription.patient.id, function (err, result) {
              if (err) {
                Helper.ConsoleLog(err);
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('A007', 'Patient have not account.'));
                return;
              }

              var patientAccount = result[0];
              accountModel.FindOneByUserID(doctor._id, function (err, result) {
                if (err) {
                  Helper.ConsoleLog(err);
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                if (result.length == 0) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('A006', 'doctor have not account'));
                  return;
                }
                var doctorAccount = result[0];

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
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                drugModel.FindByListDrug(listDrug, function (err, result) {
                  if (err) {
                    Helper.ConsoleLog(err);
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  Helper.ConsoleLog(result);
                  Helper.ConsoleLog('Drug count : %s', drugsCount);
                  Helper.ConsoleLog('result lenght %s', result.length);
                  // reparse to clear RowDataPacket
                  result = JSON.parse(JSON.stringify(result));
                  var total = 0;
                  for (var i = 0; i < prescription.prescription.length; i++) {
                    if (prescription.prescription[i].drug) {
                      for (var j = 0; j < result.length; j++) {
                        if (result[j].drug_material_id == prescription.prescription[i].drug) {
                          prescription.prescription[i].drug = result[j];
                          //Helper.ConsoleLog( prescription.prescription[i].drug  )
                          total += result[j].price * prescription.prescription[i].total_quantity;
                          result.splice(j, 1);
                          break;
                        }
                      }
                    }
                  }

                  if (prescription.type == 1) {
                    var call_condition = {
                      room: prescription.room
                    };
                    callHistoryModel.FindByOption(call_condition, function (err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('C001', 'Call History invalid'));
                        return;
                      }

                      Helper.ConsoleLog(prescription.prescription);

                      var new_prescription = {
                        doctor: prescription.doctor.id,
                        patient: prescription.patient.id,
                        diagnose: prescription.diagnose,
                        summary_note: prescription.summary_note,
                        status: 1,
                        created_time: Helper.GetCurrentDate(),
                        modified_time: Helper.GetCurrentDate(),
                        prescription: prescription.prescription,
                        call_history: result[0]._id
                      };

                      if (prescription.icd10) {
                        new_prescription.icd10 = prescription.icd10;
                      }

                      /* status prescription
                                         1 : doctor complete patient,
                                         2 patient confirm not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                      // auto update status to 2 -- because wait user trai nghiem
                      new_prescription.status = 2;
                      new_prescription.total = total;
                      var delivery_fee = 0;
                      if (cash_info.delivery) {
                        delivery_fee = cash_info.delivery;
                        new_prescription.delivery_fee = delivery_fee;
                      }
                      var total_credit = Math.round(total / cash_info.money_per_credit) + delivery_fee;
                      new_prescription.total_credit = total_credit;
                      new_prescription.money_per_credit = cash_info.money_per_credit;
                      new_prescription.delivery_fee = delivery_fee;

                      prescriptionModel.Create(new_prescription, function (err, result) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }
                        var newPrescription = JSON.parse(JSON.stringify(result));
                        Helper.ResponseFormat(res, true, result);

                        //Send noti
                        firebaseModel.FindOneByUser(newPrescription.patient, function (err, result) {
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
                          userModel.GetOneByID(newPrescription.doctor, function (err, result) {
                            if (err) {
                              return;
                            }

                            if (result.length == 0) {
                              logger.error('Doctor not found', logObj);
                              return;
                            }

                            var doctorInfo = result[0];
                            Helper.ConsoleLog(doctor.last_name);
                            var data = {
                              title: 'Bạn có toa thuốc mới.',
                              body: 'Bác sĩ kê toa: ' + doctorInfo.first_name + ' ' + doctorInfo.last_name
                            };

                            if (notification_message) {
                              if (notification_message.new_prescription) {
                                var dataConfig = notification_message.new_prescription;
                                data.title = dataConfig.title.replace(
                                  '@name@',
                                  doctorInfo.first_name + ' ' + doctorInfo.last_name
                                );
                                data.body = dataConfig.body.replace(
                                  '@name@',
                                  doctorInfo.first_name + ' ' + doctorInfo.last_name
                                );
                              }
                            }

                            logger.info(JSON.stringify(data), logObj);
                            data.type = 5; // prescription
                            data.extra = {
                              prescription: {
                                id: newPrescription._id,
                                total: total_credit
                              }
                            };
                            data.os = result[0].os;
                            Helper.ConsoleLog(JSON.stringify(data));
                            PushNotification.SendNotification(data, tokenInfo.token, function (err, result) {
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
                  } else if (prescription.type == 2) {
                    roomModel.FindRoomByRoomNum(prescription.room, function (err, result) {
                      if (err) {
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('R003', 'Room invalid'));
                        return;
                      }

                      var roomInfo = result[0];
                      if (!roomInfo.from || !roomInfo.from._id || !roomInfo.to || !roomInfo.to._id) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      var new_prescription = {
                        doctor: prescription.doctor.id,
                        patient: prescription.patient.id,
                        diagnose: prescription.diagnose,
                        summary_note: prescription.summary_note,
                        status: 1,
                        created_time: Helper.GetCurrentDate(),
                        modified_time: Helper.GetCurrentDate(),
                        prescription: prescription.prescription,
                        room: roomInfo._id
                      };

                      if (prescription.icd10) {
                        new_prescription.icd10 = prescription.icd10;
                      }

                      /* status prescription
                                         1 : doctor complete patient,
                                         2 patient complete not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                      // auto update status to 2 -- because wait user trai nghiem
                      new_prescription.status = 2;
                      new_prescription.total = total;
                      var delivery_fee = 0;
                      if (cash_info.delivery) {
                        delivery_fee = cash_info.delivery;
                        new_prescription.delivery_fee = delivery_fee;
                      }
                      var total_credit = Math.round(total / cash_info.money_per_credit) + delivery_fee;
                      new_prescription.total_credit = total_credit;
                      new_prescription.money_per_credit = cash_info.money_per_credit;

                      prescriptionModel.Create(new_prescription, function (err, result) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                          return;
                        }
                        var newPrescription = result;
                        Helper.ResponseFormat(res, true, result);
                        firebaseModel.FindOneByUser(newPrescription.patient, function (err, result) {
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
                          userModel.GetOneByID(newPrescription.doctor, function (err, result) {
                            if (err) {
                              return;
                            }

                            if (result.length == 0) {
                              logger.error('Doctor not found', logObj);
                              return;
                            }

                            var doctorInfo = result[0];
                            Helper.ConsoleLog(doctorInfo.last_name);
                            var data = {
                              title: 'Bạn có toa thuốc mới.',
                              body: 'Bác sĩ kê toa: ' + doctorInfo.first_name + ' ' + doctorInfo.last_name
                            };

                            if (notification_message) {
                              if (notification_message.new_prescription) {
                                var dataConfig = notification_message.new_prescription;
                                data.title = dataConfig.title.replace(
                                  '@name@',
                                  doctorInfo.first_name + ' ' + doctorInfo.last_name
                                );
                                data.body = dataConfig.body.replace(
                                  '@name@',
                                  doctorInfo.first_name + ' ' + doctorInfo.last_name
                                );
                              }
                            }

                            logger.info(JSON.stringify(data), logObj);
                            data.type = 5; // prescription
                            data.extra = {
                              prescription: {
                                id: newPrescription._id,
                                total: total_credit
                              }
                            };
                            data.os = result[0].os;
                            Helper.ConsoleLog(JSON.stringify(data));
                            PushNotification.SendNotification(data, tokenInfo.token, function (err, result) {
                              if (err) {
                                Helper.ConsoleLog(err);
                                logger.error(err, logObj);
                                return;
                              }

                              Helper.ConsoleLog(result);
                            });
                          });
                          /*var data = {
                                                 title : "Bạn có toa thuốc mới.",
                                                 body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                 }
                                                 if (notification_message){
                                                 if (notification_message.new_prescription){
                                                 data = notification_message.new_prescription
                                                 data.title = data.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                 data.body = data.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                 }

                                                 }

                                                 data.type = 5 // prescription
                                                 data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                 data.os = result[0].os;
                                                 Helper.ConsoleLog(JSON.stringify(data));
                                                 PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                 if(err){
                                                 Helper.ConsoleLog(err);
                                                 logger.error(err,logObj);
                                                 return;
                                                 }

                                                 Helper.ConsoleLog(result);
                                                 })*/
                        });
                      });
                    });
                  } else {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
                    return;
                  }
                });
              });
            });
          });
        },
        {
          showPassword: true
        }
      );
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  PrescriptionFindCodeOrder: function (req, res) {
    logController.funcName = 'PrescriptionFindCodeOrder';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call PrescriptionFindCodeOrder!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.code) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var condition = {
        order_code: param.code
      };
      prescriptionModel.FindOptionV2(condition, function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('033', 'Code invalid'));
          return;
        }

        Helper.ResponseFormat(res, true, result[0], {});
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.ConsoleLog(ex);
    }
  },
  PharmacyUpdateStatus: async function (req, res) {
    logController.funcName = 'PharmacyUpdateStatus';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call PharmacyUpdateStatus!!!', logObj);
    try {
      var param = req.params;
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidPharmacyUpdateStatus(data);
      var requestLogObj = new OtherLog('pharmacy_request');
      var loggerRequest = requestLogObj.logger;
      loggerRequest.info('pharmacy_request');
      loggerRequest.info('url request: ' + req.url);
      loggerRequest.info('url body: ' + JSON.stringify(req.body));
      if (!param || !param.code) {
        loggerRequest.info('param code invalid');
        loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('001', 'Request invalid format')));
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!valid.status) {
        loggerRequest.info('Valid validator return false');
        loggerRequest.info('return error: ' + JSON.stringify(valid.error));
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      // Check exist code
      prescriptionModel.FindOptionV2(
        {
          order_code: param.code
        },
        async function (err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            loggerRequest.info(err);
            loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
            Helper.ConsoleLog(err);
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('033', 'Code invalid'));
            loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('033', 'Code invalid')));
            return;
          }

          var prescriptionInfo = result[0];
          if (prescriptionInfo.status != 5 && prescriptionInfo.status != 7) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            Helper.ConsoleLog('Current Status: ' + prescriptionInfo.status);
            loggerRequest.info('Current Status: ' + prescriptionInfo.status);
            loggerRequest.info('Pharmarcy can not update status difference 5');
            loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
            return;
          }

          if (prescriptionInfo.status == 8) {
            if (prescriptionInfo.payment_type == 1) {
              if (prescriptionInfo.refund && prescriptionInfo.refund.length > 0) {
                Helper.ResponseFormat(res, true, {
                  tran_id: prescriptionInfo.refund[prescriptionInfo.refund.length - 1]._id,
                  tran_code: prescriptionInfo.refund[prescriptionInfo.refund.length - 1].transaction,
                  date: prescriptionInfo.refund[prescriptionInfo.refund.length - 1].modified_time,
                  order_status: Contants.REFUNDED
                });
                return;
              }
            } else {
              Helper.ResponseFormat(res, true, {
                order_status: prescriptionInfo.order_status
              });
              return;
            }
          }

          if (data.order_status == prescriptionInfo.order_status) {
            Helper.ResponseFormat(res, true, {
              order_status: data.order_status
            });
            return;
          }

          // Update status prescription by code
          var order_status = prescriptionInfo.order_status;
          if (prescriptionInfo.order_status == Contants.DRAFT) {
            if (
              data.order_status != Contants.PROCESSING &&
              data.order_status != Contants.PENDING &&
              data.order_status != Contants.DELETED
            ) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
              return;
            }
          } else if (
            prescriptionInfo.order_status == Contants.PROCESSING ||
            prescriptionInfo.order_status == Contants.PENDING ||
            prescriptionInfo.order_status == Contants.ON_HOLD ||
            prescriptionInfo.order_status == Contants.SHIPPED
          ) {
            if (prescriptionInfo.order_status == Contants.PROCESSING) {
              if (data.order_status == Contants.DRAFT) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
                return;
              }
            }
          }
          if (prescriptionInfo.order_status == Contants.REFUNDED) {
            if (data.order_status != Contants.COMPLETED) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
              return;
            }
          }

          if (data.order_status == Contants.CANCELED) {
            if (
              prescriptionInfo.order_status != Contants.PROCESSING &&
              prescriptionInfo.order_status != Contants.PENDING &&
              prescriptionInfo.order_status != Contants.ON_HOLD &&
              prescriptionInfo.order_status != Contants.SHIPPED
            ) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('Q010', 'Status invalid'));
              return;
            }
          }
          /*if(prescriptionInfo.payment_type == 1){
                    order_status = Contants.REFUNDED;
                }else{
                    order_status = Contants.CANCELED;
                }*/
          order_status = data.order_status;

          if (data.order_status == Contants.CANCELED) {
            prescriptionModel.UpdateByID(
              prescriptionInfo._id,
              {
                status: 7,
                order_status: order_status
              },
              function (err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  loggerRequest.info(err);
                  loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                  Helper.ConsoleLog(err);
                  return;
                }

                loggerRequest.info('Reponse success : ' + JSON.stringify(result));

                //}else{
                Helper.ResponseFormat(res, true, {
                  order_status: Contants.CANCELED
                });
                //}

                // Send notification to patient;
                FirebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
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
                  PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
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
          } else if (data.order_status == Contants.REFUNDED) {
            prescriptionModel.UpdateByID(
              prescriptionInfo._id,
              {
                status: 8,
                order_status: order_status
              },
              async function (err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  loggerRequest.info(err);
                  loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                  Helper.ConsoleLog(err);
                  return;
                }

                loggerRequest.info('Reponse success : ' + JSON.stringify(result));

                // Check payment type
                if (result.nModified > 0 && prescriptionInfo.payment_type == 1) {
                  // Create invoice to refund
                  // Find invoice
                  var invoiceCashOut = await InvoiceModel.Model.findOne({
                    $query: {
                      cashType: 'out',
                      invoiceType: 'prescription',
                      prescription: prescriptionInfo._id,
                      status: 'paid'
                    },
                    $orderby: {
                      created_time: -1
                    }
                  });

                  if (!invoiceCashOut) {
                    return Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  }

                  var refundInvoice = new InvoiceModel.Model();
                  refundInvoice.invoiceType = 'prescription';
                  refundInvoice.isRefund = true;
                  refundInvoice.cashType = 'in';
                  (refundInvoice.prescription = prescriptionInfo._id),
                    (refundInvoice.originCredit = invoiceCashOut.originCredit);
                  refundInvoice.totalCredit = invoiceCashOut.totalCredit;
                  refundInvoice.originMoney = prescriptionInfo.total;
                  refundInvoice.totalMoney = prescriptionInfo.totalMoney;
                  refundInvoice.user = prescriptionInfo.patient._id;
                  refundInvoice.creator = prescriptionInfo.patient._id;
                  refundInvoice.payment = 'prepay';
                  InvoiceModel.Model.create(refundInvoice)
                    .then(function (newInvoice) {
                      // Refund money to patient
                      AccountModel.FindOneByUserID(prescriptionInfo.patient._id, function (err, result) {
                        if (err) {
                          loggerRequest.error('Find account fail: ');
                          loggerRequest.error(err);
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (result.length == 0) {
                          loggerRequest.error('Find account fail: ');
                          loggerRequest.error('Account not found !!!');
                          return;
                        }

                        var accountPatient = result[0];
                        var credit_refund = prescriptionInfo.total_credit;
                        var default_rate = 1;
                        credit_refund = Math.floor(credit_refund * default_rate);
                        /*var cash = {
                                        seq: result.seq,
                                        cash: {
                                            type: 9,
                                            description: "Pharmacy Cancel."

                                        },
                                        value: credit_refund
                                    }*/

                        var cash = {
                          seq: result.seq,
                          cash: {
                            invoice: newInvoice._id
                          },
                          value: newInvoice.totalCredit
                        };

                        Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, 'in', 1, 'PRE-IN', function (
                          err,
                          result
                        ) {
                          if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                            loggerRequest.error('Refund fail: ');
                            loggerRequest.error(err);
                            Helper.ConsoleLog(err);
                            return;
                          }

                          if (!result) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                            Helper.ConsoleLog('Refund transaction fail');
                            logger.error('Refund transaction fail');
                            loggerRequest.error('Refund fail: ');
                            return;
                          }

                          if (result._id) {
                            Helper.ResponseFormat(res, true, {
                              tran_id: result._id,
                              tran_code: result.transaction,
                              date: result.modified_time,
                              order_status: Contants.REFUNDED
                            });

                            prescriptionModel.PushByID(
                              prescriptionInfo._id,
                              {
                                refund: result._id
                              },
                              function (err, result) {
                                if (err) {
                                  logger.error(err, logObj);
                                  Helper.ConsoleLog(err);
                                  loggerRequest.error(err);
                                  return;
                                }

                                loggerRequest.info('Push transaction refund success !!!');
                              }
                            );
                          } else {
                            // Faild to refund reveser status to original
                            prescriptionModel.UpdateByID(
                              prescriptionInfo._id,
                              {
                                status: prescriptionInfo.status,
                                order_status: prescriptionInfo.order_status
                              },
                              function (err, result) {
                                if (err) {
                                  logger.error(err, logObj);
                                  Helper.ConsoleLog(err);
                                  loggerRequest.error(err);
                                  Helper.ResponseFormat(res, false, {});
                                  return;
                                }

                                loggerRequest.info('Reverse status success !!!');
                              }
                            );
                          }

                          Helper.ConsoleLog('Refund transaction success');
                          logger.error('Refund transaction success');
                          loggerRequest.info('Transaction success !!!');
                          // Send notification to patient;
                          FirebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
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
                              body:
                                'Bạn đã dược gữi lại ' +
                                formatCurrency(credit_refund, formatCurrencyOps) +
                                'đ' +
                                'lí do:' +
                                'Nhà thuốc hủy.'
                            };

                            if (notification_message && notification_message.refund) {
                              var dataNoti = notification_message.refund;
                              noficationInfo.title = dataNoti.title;
                              noficationInfo.body = dataNoti.body.replace(
                                '@credit@',
                                formatCurrency(credit_refund, formatCurrencyOps)
                              );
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
                            PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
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
                    })
                    .catch(function (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      loggerRequest.info(err);
                      loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                      Helper.ConsoleLog(err);
                      return;
                    });
                } else {
                  Helper.ResponseFormat(res, true, {
                    order_status: Contants.REFUNDED
                  });
                }
              }
            );
          } else if (data.order_status == Contants.COMPLETED) {
            prescriptionModel.UpdateByID(
              prescriptionInfo._id,
              {
                status: 6,
                order_status: order_status
              },
              function (err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  loggerRequest.info(err);
                  loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                  Helper.ConsoleLog(err);
                  return;
                }

                loggerRequest.info('Reponse success : ' + JSON.stringify(result));
                Helper.ResponseFormat(res, true, {
                  order_status: order_status
                });
              }
            );
          } else if (data.order_status == Contants.DELETED) {
            prescriptionModel.UpdateByID(
              prescriptionInfo._id,
              {
                order_status: order_status,
                status: 7
              },
              function (err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  loggerRequest.info(err);
                  loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                  Helper.ConsoleLog(err);
                  return;
                }

                loggerRequest.info('Reponse success : ' + JSON.stringify(result));
                Helper.ResponseFormat(res, true, {
                  order_status: order_status
                });
                // Send not Cancel
                // Send notification to patient;
                FirebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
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
                  PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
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
          } else {
            prescriptionModel.UpdateByID(
              prescriptionInfo._id,
              {
                status: 5,
                order_status: order_status
              },
              function (err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  loggerRequest.info(err);
                  loggerRequest.info('return error: ' + JSON.stringify(Error.GetError('002', 'problem with data')));
                  Helper.ConsoleLog(err);
                  return;
                }

                loggerRequest.info('Reponse success : ' + JSON.stringify(result));
                Helper.ResponseFormat(res, true, {
                  order_status: order_status
                });
              }
            );
          }
        }
      );
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.ConsoleLog(ex);
    }
  },
  UpdatePres: async (req, res, next) => {
    try {
      const id = req.params.id;
      let bodyData = req.body.one_health_msg;
      console.log('bodyData', bodyData);
      if (bodyData.paymentType && bodyData.byUser) {
        // update user confirm
        const presInfo = await prescriptionModel.Model.findByIdAndUpdate(
          id,
          {
            $set: {
              paymentType: bodyData.paymentType,
              pres_status_new: 'confirmed'
            }
          },
          {
            new: true
          }
        );
        if (!presInfo) {
          Helper.ResponseFormat(res, false, {}, 'Không tìm thấy đơn thuốc !');
        }
        const patientInfo = await userModel.Model.findById(presInfo.patient).select({
          _id: 1,
          username: 1,
          last_name: 1,
          first_name: 1
        });
        if (!patientInfo) {
          Helper.ResponseFormat(res, false, {}, 'Không tìm thấy ID bệnh nhân !');
        }
        let provinceId = presInfo.delivery_info.province[0].province_id;
        let districtId = presInfo.delivery_info.district[0].district_id;
        let wardId = presInfo.delivery_info.ward[0].ward_id;
        // const addressInfo = await getAddressPromise(provinceId, districtId, wardId);
        const codeInfo = await getOHCodePromise('order', 'seq', 'SV-');
        let credit = presInfo.totalAmount;
        let discount = 0;
        let total_money = presInfo.totalAmount - Math.round(presInfo.totalAmount * discount);
        let total_credit = credit - Math.round(credit * discount);
        const newOrderData = {
          categoryType: 'sale_prescription',
          user: presInfo.patient,
          code: codeInfo.code,
          seq: codeInfo.seq,
          amount: presInfo.totalAmount,
          payment_type: bodyData.paymentType === 'prepay' ? 2 : 1,
          credit,
          discount,
          total_money,
          total_credit,
          first_name: patientInfo.first_name || '',
          last_name: patientInfo.last_name || '',
          phone: patientInfo.username || '',
          location: {
            address: presInfo.subAddress || '',
            province: provinceId,
            district: districtId,
            ward: wardId
          },
          order_status: 'registed',
          status: 2
        };
        if (bodyData.paymentType === 'prepay') {
          const accountInfo = await AccountModel.Model.findOne({
            user: patientInfo._id
          }).select({
            _id: 1,
            balance: 1
          });
          if (!accountInfo || accountInfo.balance < total_credit) {
            return Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit.')
            );
          }
          newOrderData['order_status'] = 'registed';
          // newOrderData["status"] = 5;
          newOrderData['status'] = 2;
          const newOrderInfo = await OrderModel.Model.create(newOrderData);
          let currentDate = new Date();
          let years = currentDate.getFullYear();
          let month = currentDate.getMonth() + 1;
          let strMonth = month.toString();
          if (strMonth.length < 2) {
            strMonth = '0' + strMonth;
          }
          const newCodeInfo = await getOHCodePromise(
            'payment_his',
            'seq',
            'OR-OUT-' + years.toString() + strMonth + '-'
          );
          const cash_out = {
            seq: newCodeInfo.seq,
            cash: {
              type: 8,
              sale_prescription: presInfo._id,
              order: newOrderInfo._id,
              status: bodyData.paymentType === 'prepay' ? 'paid' : 'new'
            },
            value: newOrderInfo.total_credit
          };
          await cashInOutPromise(accountInfo._id, cash_out, 'out', newCodeInfo.code);

          const invoiceInfo = await InvoiceModel.Model.findOneAndUpdate(
            {
              order: newOrderInfo._id
            },
            {
              $set: {
                sale_prescription: id
              }
            },
            {
              new: true
            }
          );
          const finalResult = await prescriptionModel.Model.findByIdAndUpdate(
            id,
            {
              $set: {
                hasPaidInvoice: true,
                invoice: invoiceInfo._id,
                order: newOrderInfo._id
              }
            },
            {
              new: true
            }
          );

          // const dataSendNoti = GenNotiData(presInfo.pres_status_new);
          // const sendNotiStatus = await SendNoti(presInfo.patient, dataSendNoti);
          // console.log("sendNotiStatus", sendNotiStatus);
          return Helper.ResponseFormat(res, true, finalResult);
        }
        const newOrderInfo = await OrderModel.Model.create(newOrderData);
        const invoiceInfo = await InvoiceModel.Model.findOneAndUpdate(
          {
            order: newOrderInfo._id
          },
          {
            $set: {
              sale_prescription: id
            }
          },
          {
            new: true
          }
        );
        const finalResult = await prescriptionModel.Model.findByIdAndUpdate(
          id,
          {
            $set: {
              invoice: invoiceInfo._id,
              order: newOrderInfo._id
            }
          },
          {
            new: true
          }
        );
        // const dataSendNoti = GenNotiData(presInfo.pres_status_new);
        // const sendNotiStatus = await SendNoti(presInfo.patient, dataSendNoti);
        // console.log("sendNotiStatus", sendNotiStatus);
        return Helper.ResponseFormat(res, true, finalResult);
      } else {
        const updateStatus = await prescriptionModel.Model.findByIdAndUpdate(
          id,
          {
            $set: bodyData
          },
          {
            runValidators: true,
            new: true
          }
        );
        if (bodyData.pres_status_new) {
          const dataSendNoti = GenNotiData(bodyData.pres_status_new, id);
          const sendNotiStatus = await SendNoti(updateStatus.patient, dataSendNoti);
          // console.log("sendNotiStatus", sendNotiStatus);
          // if (
          //   bodyData.pres_status_new === "cancel" &&
          //   updateStatus.paymentType === "prepay"
          // ) {
          //   await OrderModel.Model.findOneAndUpdate(
          //     { _id: updateStatus.order },
          //     { status: 3 }
          //   );
          // }
        }
        Helper.ResponseFormat(res, true, updateStatus);
      }
    } catch (error) {
      logger.error(error, logObj);
      Helper.ResponseFormat(res, false, {}, error.message);
    }
  }
};

async function SendNoti(userId, dataSendNoti) {
  try {
    const firebaseToken = await FirebaseModel.Model.findOne({
      user: userId
    });
    if (!firebaseToken) {
      throw new Error('firebaseToken is not found !');
    }
    const dataSend = {
      ...dataSendNoti,
      os: firebaseToken.os
    };
    // console.log("dataSend", dataSend);
    return await PushNotification.SendNotificationWithPromise(dataSend, firebaseToken.token);
  } catch (error) {
    console.error('[SendNoti]', error);
    throw new Error(error);
  }
}

function GenNotiData(presStatusNew, presID) {
  let data = {
    type: 700,
    title: 'Bán thuốc qua toa',
    body: '',
    extra: {
      presID
    }
  };
  if (presStatusNew === 'draft') {
    data.body = 'Đặt hàng toa thuốc thành công !';
  } else if (presStatusNew === 'wait_confirm') {
    data.body = 'Toa thuốc đang đợi bạn xác nhận !';
  } else if (presStatusNew === 'confirmed') {
    data.body = 'Xác nhận toa thuốc thành công !';
  } else if (presStatusNew === 'delivery') {
    data.body = 'Toa thuốc đang được giao đến bạn !';
  } else if (presStatusNew === 'done') {
    data.body = 'Toa thuốc đã giao thành công !';
  } else if (presStatusNew === 'cancel') {
    data.body = 'Toa thuốc đã được huỷ !';
  }
  return data;
}

function getAddressPromise(province, district, ward) {
  const UserService = require('../service/user');
  return new Promise((resolve, reject) => {
    return UserService.GetProvinceDistrictWard(province, district, ward, (err, rs) => {
      if (err) {
        return reject(err);
      }
      resolve(rs);
    });
  });
}

function getOHCodePromise(col_name, seq, code) {
  const OHCardHelper = require('../helper/oh_card');
  return new Promise((resolve, reject) => {
    return OHCardHelper.GenCodeBySeq(col_name, seq, code, (err, rs) => {
      if (err) {
        return reject(err);
      }
      resolve(rs);
    });
  });
}

function cashInOutPromise(accountId, cashData, type, transId) {
  return new Promise((resolve, reject) => {
    return Transaction.CashInOut(accountId, cashData, type, transId, 1, function (err, result) {
      if (err) {
        return reject(err);
      }
      resolve(result);
    });
  });
}

function sendNotiPromise(userId, total_credit, orderId) {
  return new Promise((resolve, reject) => {
    return FirebaseModel.FindOneByUser(userId, function (err, result) {
      if (err) {
        return reject(err);
      }

      if (result.length == 0) {
        return reject(new Error('Token not found !'));
      }

      var firebaseInfo = result[0];
      var notificationData = {
        title: 'Thanh toán thành công',
        body: 'Bạn vừa thanh toán thành công. tài khoản của bạn bị trừ @credit@ credit.'
      };

      if (notificationData) {
        if (notificationData.order_pay) {
          var order_pay = notificationData.order_pay;
          notificationData.title = order_pay.title;
          notificationData.body = order_pay.body;
        }
      }

      if (notificationData.body.toString().indexOf('@credit@') > -1) {
        notificationData.body = notificationData.body.replace('@credit@', total_credit);
      }

      notificationData.type = 30;
      notificationData.extra = {
        order: orderId
      };

      notificationData.os = firebaseInfo.os;
      return PushNotification.SendNotification(notificationData, firebaseInfo.token, function (err, result) {
        if (err) {
          return reject(new Error(err));
        }
        resolve();
      });
    });
  });
}

function Test() {
  UserService.GetProvinceDistrictWard(data.province, data.district, data.ward, function (err, result) {
    if (err) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
      return;
    }

    if (result.province) {
      data.province = result.province;
    }

    if (result.district) {
      data.district = result.district;
    }

    if (result.ward) {
      data.ward = result.ward;
    }

    OHCardHelper.GenCodeBySeq('order', 'seq', 'SV-', function (err, result) {
      if (err) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
        return;
      }

      if (!result || !result.code || !result.seq) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
        return;
      }

      var codeInfo = result;
      var amount = data.amount;
      // var money_per_credit = cash_info.money_per_credit;
      // var credit = Math.floor(amount / money_per_credit);
      var credit = data.amount;
      var discount = 0;
      var total_money = amount - Math.round(amount * discount);
      var total_credit = credit - Math.round(credit * discount);
      var newOrder = {
        user: userInfo._id,
        note: '',
        code: codeInfo.code,
        seq: codeInfo.seq,
        status: 1,
        amount,
        credit: credit,
        discount: discount,
        total_money: total_money,
        total_credit: total_credit,
        categoryType: data.categoryType
      };
      if (data.first_name) {
        newOrder.first_name = data.first_name;
      }

      if (data.last_name) {
        newOrder.last_name = data.last_name;
      }

      if (data.phone) {
        newOrder.phone = data.phone;
      }

      var location = {};
      if (data.address) {
        location.address = data.address || '';
      }

      if (data.province && data.province.province_id) {
        location.province = data.province;
      }

      if (data.district && data.district.district_id) {
        location.district = data.district;
      }

      if (data.ward && data.ward.ward_id) {
        location.ward = data.ward;
      }

      Helper.ConsoleLog(location);

      newOrder.location = location;
      // Create order with payment = 1 - default
      newOrder.payment_type = 1;
      OrderModel.Create(newOrder, function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        var createOrder = result;
        if (data.payment_type == 2) {
          // Find Account
          AccountModel.FindOneByUserID(userInfo._id, function (err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A001', 'Account is not exsited'));
              return;
            }

            var accountInfo = result[0];
            if (accountInfo.balance < newOrder.total_credit) {
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit.')
              );
              return;
            }

            var currentDate = Helper.GetCurrentDate();
            var years = currentDate.getFullYear();
            var month = currentDate.getMonth() + 1;
            var strMonth = month.toString();
            if (strMonth.length < 2) {
              strMonth = '0' + strMonth;
            }

            OHCardHelper.GenCodeBySeq('payment_his', 'seq', 'OR-OUT-' + years.toString() + strMonth + '-', function (
              err,
              result
            ) {
              if (err) {
                Helper.ConsoleLog(err);
                return;
              }

              Helper.ConsoleLog(result);
              var cash_out = {
                seq: result.seq,
                cash: {
                  type: 8,
                  order: createOrder._id
                },
                value: createOrder.total_credit
              };

              var tran_id = result.code;
              Transaction.CashInOut(accountInfo._id, cash_out, 'out', tran_id, 1, function (err, result) {
                if (err) {
                  Helper.ConsoleLog('Cash Out fail !!!');
                  Helper.ConsoleLog(err);
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ConsoleLog(result);
                if (!result) {
                  //Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                  Helper.ConsoleLog('Cash Out fail please check data !!!');
                  return;
                }

                Helper.ConsoleLog('Cash Out success !!!');
                // Cash out success update payment type
                OrderModel.UpdateByID(
                  {
                    _id: createOrder._id
                  },
                  {
                    payment_type: 2
                  },
                  function (err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }
                  }
                );

                // Send notification
                FirebaseModel.FindOneByUser(userInfo._id, function (err, result) {
                  if (err) {
                    return;
                  }

                  if (result.length == 0) {
                    logger.info('token not found', logObj);
                    Helper.ConsoleLog('Token not found.');
                    return;
                  }

                  var firebaseInfo = result[0];
                  var notificationData = {
                    title: 'Thanh toán thành công',
                    body: 'Bạn vừa thanh toán thành công. tài khoản của bạn bị trừ @credit@ credit.'
                  };

                  if (notificationData) {
                    if (notificationData.order_pay) {
                      var order_pay = notificationData.order_pay;
                      notificationData.title = order_pay.title;
                      notificationData.body = order_pay.body;
                    }
                  }

                  if (notificationData.body.toString().indexOf('@credit@') > -1) {
                    notificationData.body = notificationData.body.replace('@credit@', total_credit);
                  }

                  notificationData.type = 30;
                  notificationData.extra = {
                    order: createOrder._id
                  };

                  notificationData.os = firebaseInfo.os;
                  PushNotification.SendNotification(notificationData, firebaseInfo.token, function (err, result) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      return;
                    }

                    Helper.ConsoleLog(result);
                  });
                });
              });
            });
          });
        }
        console.log('=====>log1', result);
        OrderModel.Model.aggregate([
          {
            $match: {
              _id: result._id
            }
          },
          {
            $lookup: {
              from: 'invoices',
              localField: 'invoice',
              foreignField: '_id',
              as: 'invoice'
            }
          },
          {
            $unwind: {
              path: '$invoice',
              preserveNullAndEmptyArrays: true
            }
          }
        ])
          .then(finalResult => {
            // console.log("=====>log2", finalResult);
            // if(finalResult.length){
            //   return Helper.ResponseFormat(res, true, finalResult[0]._doc);
            // }
            Helper.ResponseFormat(res, true, finalResult);
          })
          .catch(err => {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          });
        // OrderModel.Model.findById(result._id)
        //   .populate("invoice")
        //   .then(finalResult => {
        //     console.log("=====>log2", finalResult);
        //     Helper.ResponseFormat(res, true, finalResult._doc);
        //   })
        //   .catch(err => {
        //     Helper.ResponseFormat(
        //       res,
        //       false,
        //       {},
        //       Error.GetError("002", "problem with data")
        //     );
        //     return;
        //   });
      });
    });
  });
}

module.exports = PrescriptionController;
