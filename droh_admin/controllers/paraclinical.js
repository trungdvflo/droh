var request = require('request');
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var ErrUtil = require('../error_code');
var ExportHelper = require('../helper/export_helper');
var TokenSecurity = require('../helper/token_security');
var Transaction = require('../helper/transaction');
var paraclinicalModel = require('../models/paraclinical');
var firebaseModel = require('../models/firebase_token');
var callHisModel = require('../models/call_history');
var roomModel = require('../models/room-list');
var serviceModel = require('../models/service');
var userModel = require('../models/user');
var accountModel = require('../models/account');
var OrderModel = require('../models/order');
var ProfileModel = require('../models/profile');
var InvoiceItem = require('../models/invoice_item');
var InvoiceModel = require('../models/invoice');

var mongoose = require('mongoose');
var common = require('../service/common');
var ParaclinicalService = require('../service/paraclinical');
var FirebaseService = require('../service/firebase');
var logger = require('../helper/logger');
var PushNotification = require('../helper/push_notification');
var logController = {
  funcName: '',
  fileName: 'paraclinical',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var formatDate = require('date-format');
var nconf = require('nconf');
var log = require('debug-logger')('app');
var Config = require('../config/config.json');
var Constant = require('../constant');
var moment = require('moment');

let ConstApp = require('../constant');
var ThirdPartyApi = require('../service/thirdparty_request');

nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var environment = 'test';
if (nconf.get('environment')) {
  var environment = nconf.get('environment');
}

// var ConfigNewPAC = {
//     server: 'http://192.168.1.233:8380',
//     secret: 'd9737d97efe1fdd7446156b69ce4b3a0c21c86',
//     key: 'UVv82EnMP008LB7h'
// }
// Live
var ConfigNewPAC = {
  server: 'http://192.168.1.134:8380',
  secret: 'd9737d97efe1fdd7446156b69ce4b3a0c21c86',
  key: 'UVv82EnMP008LB7h'
};

var ParaclinicalController = {
  GetAll: function(req, res) {
    logController.funcName = 'GetAll';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call GetAll!!!', logObj);
    Helper.ConsoleLog('GetAll - Paraclinical Controller', req.headers, req.body);
    try {
      paraclinicalModel.GetAll(function(err, result) {
        if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  getOptions: function(req) {
    var queryInfo = req.body;
    var searchvalue = queryInfo.search_value || '';
    var options = {};

    options.limit = queryInfo.limit || 25;
    options.page = queryInfo.page ? parseInt(queryInfo.page) : 1;
    if (queryInfo.search_value) options.search = searchvalue;
    if (options.page > 1) options.offset = options.page - 1 + options.limit;
    options.fields = ['-services.pac_result.risData.images.url', '-services.pac_result.risData.reportUrl.url'];
    options.populate = [
      { path: 'doctor' },
      { path: 'patient' },
      { path: 'call_history', select: ['room'] },
      { path: 'room', select: ['room'] }
    ];
    options.condition = ParaclinicalController.getSearchParams(searchvalue);
    if (queryInfo.status) options.condition.status = queryInfo.status;
    options.sort = { created_time: -1 };
    if (queryInfo.from) {
      options.condition.created_time = {};
      options.condition.created_time.$gte = new Date(queryInfo.from);
    }
    if (queryInfo.to) {
      if (!options.condition.created_time) options.condition.created_time = {};
      options.condition.created_time.$lte = new Date(queryInfo.to);
    }
    var data = {
      $or: [{ first_name: new RegExp(searchvalue, 'i') }, { last_name: new RegExp(searchvalue, 'i') }],
      deleted: { $ne: 1 }
    };
    return { data, options };
  },
  GetListAndCount: function(req, res) {
    var params = ParaclinicalController.getOptions(req);
    userModel.search({ search: params.data }, function(userIds) {
      params.options.patientdoctor = userIds;
      return paraclinicalModel.GetListAndCount(function(err, result) {
        if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(res, true, result);
      }, params.options);
    });
  },
  GetListAndPrint: function(req, res) {
    var params = ParaclinicalController.getOptions(req);
    userModel.search({ search: params.data }, function(userIds) {
      params.options.patientdoctor = userIds;
      return paraclinicalModel.GetListAndPrint(function(err, result) {
        if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        Helper.ResponseFormat(res, true, result);
      }, params.options);
    });
  },
  ExportExcel: function(request, response) {
    var params = ParaclinicalController.getOptions(request);
    userModel.search({ search: params.data }, function(userIds) {
      params.options.patientdoctor = userIds;
      return paraclinicalModel.GetListAndPrint(function(err, result) {
        if (err) return Helper.ResponseFormat(response, false, {}, Error.GetError('002'));
        // Format list and export excel
        var status = ['', 'Chờ xác nhận', 'Chờ đến bênh viện', 'Chờ đến bênh viện', 'Chờ kết quả', 'Hoàn thành'];
        var payment = {
          '': 'Chờ xác nhận',
          before: 'Trả trước',
          after: 'Trả sau'
        };
        var listCls = [];
        var list = result.list;
        for (var i = 0; i < list.length; i++) {
          var patient = list[i].patient ? list[i].patient.first_name + ' ' + list[i].patient.last_name : '';
          var doctor = list[i].doctor ? list[i].doctor.first_name + ' ' + list[i].doctor.last_name : '';
          listCls.push({
            'Bệnh nhân': patient,
            'Bác sĩ': doctor,
            Tên: list[i].services[0] ? list[i].services[0].vi_name : '',
            Nhóm: list[i].services[0] ? list[i].services[0].vi_group_name : '',
            'Chuẩn đoán': list[i].diagnose || '',
            'Trạng thái': status[list[i].status],
            'Hình thức thanh toán':
              list[i].services[0] && payment[list[i].services[0].payment_type]
                ? payment[list[i].services[0].payment_type]
                : '',
            'Ngày tạo': list[i].created_time,
            Mã: list[i].services[0] && list[i].services[0].code ? list[i].services[0].code : '',
            'Mã khám': list[i].services[0] && list[i].services[0].simple_code ? list[i].services[0].simple_code : '',
            'Mã bảo hiểm y tế': list[i].code_insurance
          });
        }
        ExportHelper.writeExcel(listCls, 'danhsach_cls', function(err, result) {
          Helper.ResponseFormat(response, true, result);
        });
      }, params.options);
    });
    /*
        return paraclinicalModel.ExportExcel(function(result) {
            Helper.ResponseFormat(response,true,result)
        } , options, response)*/
  },
  getSearchParams: function(searchvalue) {
    if (searchvalue == '') return { deleted: { $ne: 1 } };
    return {
      $or: [
        { 'services.insurance_name': new RegExp(searchvalue, 'i') },
        { 'services.code_insurance': new RegExp(searchvalue, 'i') },
        { 'services.vi_group_name': new RegExp(searchvalue, 'i') },
        { 'services.vi_name': new RegExp(searchvalue, 'i') },
        { 'services.code': new RegExp(searchvalue, 'i') },
        { 'doctor.address': new RegExp(searchvalue, 'i') },
        { 'doctor.address': new RegExp(searchvalue, 'i') },
        { 'doctor.diagnose': new RegExp(searchvalue, 'i') },
        { simple_code: new RegExp(searchvalue, 'i') }
      ],
      deleted: { $ne: 1 }
    };
  },
  Create: function(req, res) {
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog('Create - Paraclinical Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var paraclinical = body.one_health_msg.paraclinical;
      //Valid Paraclinical
      var valid = Validator.ValidParaclinical(paraclinical);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      userModel.GetOneByID(paraclinical.doctor.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
          return;
        }

        var doctor = result[0];
        // Check id patient
        userModel.GetOneByID(paraclinical.patient.id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023', 'patient is not exsited'));
            return;
          }

          var patientInfo = result[0];
          //Check valid service
          var serviceCount = paraclinical.services.length;
          var listService = [];
          for (var i = 0; i < paraclinical.services.length; i++) {
            if (paraclinical.services[i]) {
              listService.push(paraclinical.services[i]);
            }
          }

          if (serviceCount != listService.length) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          serviceModel.FindByListServiceID(listService, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            Helper.ConsoleLog(result);
            Helper.ConsoleLog('Serivce count : %s', serviceCount);
            Helper.ConsoleLog('result lenght %s', result.length);
            if (serviceCount != result.length) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            // reparse to clear RowDataPacket
            result = JSON.parse(JSON.stringify(result));
            var total = 0;
            for (var i = 0; i < paraclinical.services.length; i++) {
              if (paraclinical.services[i]) {
                for (var j = 0; j < result.length; j++) {
                  if (result[j].service_id == paraclinical.services[i]) {
                    paraclinical.services[i] = result[j];
                    total += result[j].normal_price;
                    //Helper.ConsoleLog( prescription.prescription[i].drug  )
                    result.splice(j, 1);
                    break;
                  }
                }
              }
            }

            ParaclinicalService.GennerateCode(function(err, result, app_err) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (app_err) {
                Helper.ResponseFormat(res, false, {}, app_err);
                return;
              }

              var code_success = result;

              var total_credit = Math.round(total / cash_info.money_per_credit);
              if (paraclinical.type == 1) {
                // video call
                // find call his by room
                var condition = {
                  room: paraclinical.room
                };
                callHisModel.FindByOption(condition, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('C001', 'Call History invalid'));
                    return;
                  }

                  /* status
                                     1 : doctor required paraclinical
                                     2 : payment paraclinical and wait
                                     3 : complete paraclinical
                                     4 : Reject*/
                  var new_paraclinical = {
                    doctor: paraclinical.doctor.id,
                    patient: paraclinical.patient.id,
                    services: paraclinical.services,
                    note: paraclinical.note,
                    call_history: result[0]._id,
                    status: 1,
                    created_time: Helper.GetCurrentDate(),
                    modified_time: Helper.GetCurrentDate(),
                    total: total,
                    total_credit: total_credit,
                    money_per_credit: cash_info.money_per_credit
                  };

                  //
                  var condition = {
                    doctor: paraclinical.doctor.id,
                    patient: paraclinical.patient.id,
                    call_history: result[0]._id
                  };

                  paraclinicalModel.FindByOption(condition, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length > 0) {
                      if (result[0].simple_code) {
                        code_success = result[0].simple_code;
                      }
                    }

                    new_paraclinical.simple_code = code_success;

                    paraclinicalModel.Create(new_paraclinical, function(err, result) {
                      if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ResponseFormat(res, true, result);

                      var paraclinicalCreated = result;
                      firebaseModel.FindOneByUser(patientInfo._id, function(err, result) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (result.length == 0) {
                          Helper.ConsoleLog('Not fount firebase token patient');
                          return;
                        }

                        var dataNoti = {
                          title: 'Bạn được chỉ định cận lâm sàng.',
                          body: 'Bác sĩ chỉ định: ' + doctor.first_name + ' ' + doctor.last_name
                        };

                        if (notification_message) {
                          if (notification_message.new_paraclinical) {
                            data = notification_message.new_paraclinical;
                            if (data.title) {
                              dataNoti.title = data.title.replace('@name@', doctor.first_name + ' ' + doctor.last_name);
                            }

                            if (data.body) {
                              dataNoti.body = data.body.replace('@name@', doctor.first_name + ' ' + doctor.last_name);
                            }
                          }
                        }
                        dataNoti.type = 8; // paraclinical
                        dataNoti.extra = { paraclinical: { id: paraclinicalCreated._id } };
                        dataNoti.os = result[0].os;
                        Helper.ConsoleLog(JSON.stringify(dataNoti));
                        PushNotification.SendNotification(dataNoti, result[0].token, function(err, result) {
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
              } else if (paraclinical.type == 2) {
                roomModel.FindRoomByRoomNum(paraclinical.room, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                    return;
                  }

                  if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('R003', 'Room invalid'));
                    return;
                  }
                  /* status
                                     1 : doctor required paraclinical
                                     2 : payment paraclinical and wait
                                     3 : complete paraclinical
                                     4 : Reject*/
                  var new_paraclinical = {
                    doctor: paraclinical.doctor.id,
                    patient: paraclinical.patient.id,
                    services: paraclinical.services,
                    note: paraclinical.note,
                    room: result[0]._id,
                    status: 1,
                    created_time: Helper.GetCurrentDate(),
                    modified_time: Helper.GetCurrentDate(),
                    total: total,
                    total_credit: total_credit,
                    money_per_credit: cash_info.money_per_credit
                  };

                  var condition = {
                    doctor: paraclinical.doctor.id,
                    patient: paraclinical.patient.id,
                    room: result[0]._id
                  };

                  paraclinicalModel.FindByOption(condition, function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                      return;
                    }

                    if (result.length > 0) {
                      if (result[0].simple_code) {
                        code_success = result[0].simple_code;
                      }
                    }

                    new_paraclinical.simple_code = code_success;
                    paraclinicalModel.Create(new_paraclinical, function(err, result) {
                      if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                        return;
                      }

                      Helper.ResponseFormat(res, true, result);

                      var paraclinicalCreated = result;
                      firebaseModel.FindOneByUser(patientInfo._id, function(err, result) {
                        if (err) {
                          Helper.ConsoleLog(err);
                          return;
                        }

                        if (result.length == 0) {
                          Helper.ConsoleLog('Not fount firebase token patient');
                          return;
                        }

                        var dataNoti = {
                          title: 'Bạn đươc chỉ định cận lâm sàng.',
                          body: 'Bác sĩ chỉ định: ' + doctor.first_name + ' ' + doctor.last_name
                        };

                        if (notification_message) {
                          if (notification_message.new_paraclinical) {
                            data = notification_message.new_paraclinical;
                            if (data.title) {
                              dataNoti.title = data.title.replace('@name@', doctor.first_name + ' ' + doctor.last_name);
                            }

                            if (data.body) {
                              dataNoti.body = data.body.replace('@name@', doctor.first_name + ' ' + doctor.last_name);
                            }
                          }
                        }
                        dataNoti.type = 8; // paraclinical
                        dataNoti.extra = { paraclinical: { id: paraclinicalCreated._id } };
                        dataNoti.os = result[0].os;
                        Helper.ConsoleLog(JSON.stringify(dataNoti));
                        PushNotification.SendNotification(dataNoti, result[0].token, function(err, result) {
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
              }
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
  UpdateStatusParaclinical: function(req, res) {
    logController.funcName = 'UpdateStatusParaclinical';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateStatusParaclinical!!!', logObj);
    Helper.ConsoleLog('UpdateStatusParaclinical - Paraclinical Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var paraclinical = body.one_health_msg.paraclinical;
      //Valid Paraclinical Update
      var valid = Validator.ValidParaclinicalUpdateStatus(paraclinical);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check valid paranical id
      paraclinicalModel.FindOneByID(paraclinical.paraclinical.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('PR001', 'Paraclinical is not existed.'));
          return;
        }

        var paraclinicalDB = result[0];
        if (paraclinicalDB.patient._id != paraclinical.patient.id) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('PR002', 'Patient of Paraclinical invalid'));
          return;
        }

        if (paraclinicalDB.status == paraclinical.status) {
          Helper.ResponseFormat(res, true, {});
          return;
        }

        if (paraclinical.status == 2) {
          // Sign up with hit and get patient id with his
          // valid delivery info
          accountModel.FindOneByUserID(paraclinical.patient.id, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('A007', 'Patient have not account.'));
              return;
            }

            var patientAccount = result[0];
            var creditCash = paraclinicalDB.total_credit;
            Helper.ConsoleLog(creditCash);
            Helper.ConsoleLog(patientAccount.balance);

            if (patientAccount.balance < creditCash) {
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError('A005', 'Account balance not enought to pay for service please cash in credit.')
              );
              return;
            }

            //Cash out
            // 5 paraclinical
            var cash_out = {
              cash: {
                type: 5,
                paraclinical: paraclinicalDB._id
              },
              value: creditCash
            };

            var tran_id = new Date().getTime();
            Transaction.CashInOut(patientAccount._id, cash_out, 'out', tran_id, 1, function(err, result) {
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

              var updateParaclinical = {
                status: paraclinical.status
              };

              if (paraclinical.appointment_date) {
                updateParaclinical.appointment_date = paraclinical.appointment_date;
              }

              Helper.ConsoleLog(updateParaclinical);

              paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ConsoleLog('RegisterServiceToHis');
                /* ParaclinicalService.RegisterServiceToHis(paraclinicalDB._id,function (err,result,app_err) {
                                     if(err){
                                         Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                         return;
                                     }
 
                                     if(app_err){
                                         Helper.ResponseFormat(res,false,{},app_err);
                                         return;
                                     }
 
                                     Helper.ResponseFormat(res,true,result);
                                 })*/

                Helper.ResponseFormat(res, true, result);
              });

              // Send Noti to patient
              firebaseModel.FindOneByUser(paraclinical.patient.id, function(err, result) {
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
                  title: 'Thanh toán chỉ định cận lâm sàng',
                  body: 'Bạn vừa thanh toán thành công cận lâm sàng .'
                };

                if (notification_message.paraclinical_pay) {
                  data = notification_message.paraclinical_pay;
                  data.title = data.title;
                  data.body = data.body;
                }

                data.type = 14; // Cash out paraclinical pay credit
                data.extra = { paraclinical: { id: paraclinicalDB._id } };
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
        } else if (paraclinical.status == 3) {
          // Sigu up with his and save in temp
          var updateParaclinical = {
            status: paraclinical.status
          };

          // valid delivery info

          paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
          });
        } else if (paraclinical.status == 4) {
          var updateParaclinical = {
            status: paraclinical.status
          };

          paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
          });
        }
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByID: function(req, res) {
    logController.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByID!!!', logObj);
    Helper.ConsoleLog('FindOneByID - Paraclinical Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
        return;
      }

      paraclinicalModel.FindOneByID(id, async function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          return;
        }

        result = JSON.parse(JSON.stringify(result));
        if (result && result.length > 0 && result[0].categoryType == 'examination') {
          result[0].order = await OrderModel.Model.findOne({ _id: result[0].order });
        }

        if (result[0].pac_result_v2) {
          console.log('BEGIN TEST PAC RESULT');
          result[0].services[0].pac_result = result[0].pac_result_v2;
        }

        if (result[0].paraclinical_status == 'done') {
          if (result && result.length > 0 && result[0].services[0] && result[0].services[0].pac_result) {
            if (
              result[0].services[0].pac_result.risData &&
              IsJsonString(result[0].services[0].pac_result.risData.description)
            )
              result[0].services[0].pac_result.risData.description = '';

            if (
              result[0].services[0].pac_result.labData &&
              IsJsonString(result[0].services[0].pac_result.labData.description)
            )
              result[0].services[0].pac_result.labData.description = '';
          }

          if (result.description) {
            // console.log("result.description ",result.description)
            if (result[0].services[0] && result.services[0].pac_result && result[0].services[0].pac_result.risData)
              result[0].services[0].pac_result.risData.description = result[0].description;

            if (result[0].services[0] && result.services[0].pac_result && result[0].services[0].pac_result.labData)
              result[0].services[0].pac_result.labData.description = result[0].description;
          }

          if (result.conclusion) {
            //console.log("result.conclusion",result.conclusion)
            if (result[0].services[0] && result.services[0].pac_result && result[0].services[0].pac_result.risData)
              result.services[0].pac_result.risData.conclusion = result[0].conclusion;

            if (result[0].services[0] && result.services[0].pac_result && result[0].services[0].pac_result.labData)
              result[0].services[0].pac_result.labData.conclusion = result[0].conclusion;
          }

          if (result[0].services[0] && result[0].services[0].status_his == 'complete') {
            console.log('conlude heree ==');
            result[0].services[0].status_pac = 4;
            result[0].services[0].pac_result = {
              description: '',
              risData: {
                conclusion: '',
                description: '',
                reportUrl: {
                  url_mobile: result[0].services[0].his_conclude.report.url
                }
              }
            };
            console.log(' result.services[0].pac_result ', result[0].services[0].pac_result);
          }
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  UpdateByID: function(req, res) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateByID!!!', logObj);
    Helper.ConsoleLog('UpdateByID - Paraclinical Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      var body = Helper.RequestFormatBody(req);
      var paraclinical = body.one_health_msg.paraclinical;
      var user = body.one_health_msg.user;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      if (!user || !Validator.isMongoID(user.id) || !paraclinical) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }
      // Prevent update status,doctor,patient
      if (paraclinical.status) {
        delete paraclinical.status;
      }
      if (paraclinical.doctor) {
        delete paraclinical.doctor;
      }
      if (paraclinical.patient) {
        delete paraclinical.patient;
      }

      // Check condition user
      userModel.GetOneByID(user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid'));
          return;
        }

        var userUpdate = result[0];
        if (userUpdate.type == 3) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U025', 'User not have permission'));
          return;
        }

        paraclinicalModel.FindOneByID(id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('PR001', 'Paraclinical is not existed.'));
            return;
          }

          var paraclinicalDB = result[0];
          if (paraclinicalDB.status != 1) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('PR003', 'Can not update after confirm'));
            return;
          }

          if (paraclinical.services) {
            //Check valid service
            var serviceCount = paraclinical.services.length;
            var listService = [];
            for (var i = 0; i < paraclinical.services.length; i++) {
              if (paraclinical.services[i]) {
                listService.push(paraclinical.services[i]);
              }
            }

            if (serviceCount != listService.length) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            serviceModel.FindByListServiceID(listService, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ConsoleLog(result);
              Helper.ConsoleLog('Serivce count : %s', serviceCount);
              Helper.ConsoleLog('result lenght %s', result.length);
              if (serviceCount != result.length) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              // reparse to clear RowDataPacket
              result = JSON.parse(JSON.stringify(result));
              var total = 0;
              for (var i = 0; i < paraclinical.services.length; i++) {
                if (paraclinical.services[i]) {
                  for (var j = 0; j < result.length; j++) {
                    if (result[j].service_id == paraclinical.services[i]) {
                      paraclinical.services[i] = result[j];
                      total += result[j].normal_price;
                      //Helper.ConsoleLog( prescription.prescription[i].drug  )
                      result.splice(j, 1);
                      break;
                    }
                  }
                }
              }
              paraclinical.total = total;
              paraclinicalModel.UpdateByID(id, paraclinical, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ResponseFormat(res, true, result);
              });
            });
          } else {
            paraclinicalModel.UpdateByID(id, paraclinical, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
            });
          }
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByOption: function(req, res) {
    logController.funcName = 'FindByOption';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByOption!!!', logObj);
    Helper.ConsoleLog('FindByOption - Paraclinical Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var search = body.one_health_msg.search;
      var options = {};
      var isSearch = false;
      var condition = {};
      if (!search) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (search.doctor && search.doctor.id && Validator.isMongoID(search.doctor.id)) {
        isSearch = true;
        condition.doctor = search.doctor.id;
      }

      if (search.patient && search.patient.id && Validator.isMongoID(search.patient.id)) {
        isSearch = true;
        condition.patient = search.patient.id;
      }

      if (search.call_history && search.call_history.id && Validator.isMongoID(search.call_history.id)) {
        isSearch = true;
        condition.call_history = search.call_history.id;
      }

      Helper.ConsoleLog('Start Search: ' + isSearch);
      if (!isSearch) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      paraclinicalModel.FindByOption(
        condition,
        function(err, result) {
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
  FindByCode: function(req, res) {
    logController.funcName = 'FindByCode';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByCode!!!', logObj);
    Helper.ConsoleLog('FindByCode - Paraclinical Controller', req.headers, req.body);
    try {
      //  var body = Helper.RequestFormatBody(req);
      var query = req.query;
      var options = {
        showAllDetail: true
      };

      if (query) {
        var code = query.code;
        Helper.ConsoleLog(query.code);
      }

      if (!code) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var condition = {
        simple_code: code,
        $or: [{ status: { $eq: 2 } }, { status: { $eq: 3 } }]
      };

      paraclinicalModel.GetPaymentInfoByParaclinicalID(
        condition,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, true, {});
            return;
          }

          var paraclinicalInfo = result[0];
          var responseData = {};
          responseData.patient = paraclinicalInfo.patient;
          responseData.patient.phone = paraclinicalInfo.patient.username;
          responseData.doctor = paraclinicalInfo.doctor;
          responseData.doctor.phone = paraclinicalInfo.doctor.username;
          var listService = [];
          for (var i = 0; i < result.length; i++) {
            var service = {};
            if (result[i].services && result[i].services.length > 0 && result[i].services[0]) {
              service = JSON.parse(JSON.stringify(result[i].services[0]));
              service.status = result[i].status;
              service.created_time = result[i].created_time;
              service.modified_time = result[i].modified_time;
              service.total = result[i].total;
              service.total_credit = result[i].total_credit;
              service.money_per_credit = result[i].money_per_credit;
              service.note = result[i].note;
              if (result[i].payment) {
                service.payment = result[i].payment;
              }
            }

            listService.push(service);
          }
          if (responseData.patient) {
            var patientInfo = JSON.parse(JSON.stringify(responseData.patient));
            patientInfo.phone = patientInfo.username;
            if (responseData.patient.birthday) {
              var strDate = formatDate.asString('yyyy-MM-dd', responseData.patient.birthday).toString();
              patientInfo.birthday = strDate;
              Helper.ConsoleLog(patientInfo);
            }
            responseData.patient = patientInfo;
          }

          if (responseData.doctor) {
            var doctorInfo = JSON.parse(JSON.stringify(responseData.doctor));
            doctorInfo.phone = doctorInfo.username;
            if (responseData.doctor.birthday) {
              doctorInfo.birthday = formatDate.asString('yyyy-MM-dd', responseData.doctor.birthday).toString();
            }
            responseData.doctor = doctorInfo;
          }
          responseData.services = listService;
          responseData = JSON.parse(JSON.stringify(responseData));
          Helper.ResponseFormat(res, true, responseData);
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  HaveResultFromPAC: function(req, res) {
    logController.funcName = 'HaveResultFromPAC';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call HaveResultFromPAC!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      if (data && data.enviroment && data.enviroment.toString().toLowerCase() == 'test') {
        var responseResult = [
          {
            _id: '5930df020ff9e3105c913f11',
            status_pac: 1
          },
          {
            _id: '5930dbf868374b1fc895498e',
            status_pac: 2
          },
          {
            _id: '5930dac2529cab161402ac2c',
            status_pac: 3
          },
          {
            _id: '592f75ef14374401f0a2465d',
            status_pac: 4
          },
          {
            _id: '592fc4b0e47e1910b857329d',
            status_pac: 4
          }
        ];

        var listSuccess = [];
        for (var i = 0; i < responseResult.length; i++) {
          if (responseResult[i].status_pac == 4) {
            listSuccess.push(responseResult[i]._id);
          }
        }

        var idTest = listSuccess;
        /*  if(listSuccess.length > 0) {
                      ParaclinicalService.GetResultParaclinicalFromPac(listSuccess, function (err, result) {
  
                      }, idTest)
                  }*/

        Helper.ResponseFormat(res, true, responseResult);
        return;
      }

      var valid = Validator.ValidUpdateFromPAC(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      ParaclinicalService.UpdateStatusPasByListServiceID(data.services, function(err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (app_err) {
          Helper.ResponseFormat(res, false, {}, app_err);
          return;
        }

        var listSuccess = [];
        for (var i = 0; i < result.length; i++) {
          if (result[i].status_pac == 4) {
            listSuccess.push(result[i]);
          }
        }
        var idTest = listSuccess;
        var dataResponse = [];
        for (var i = 0; i < result.length; i++) {
          var dataObj = {
            _id: result[i]._id,
            status_pac: result[i].status_pac
          };
          dataResponse.push(dataObj);
        }
        if (listSuccess.length > 0) {
          ParaclinicalService.GetResultParaclinicalFromPac(listSuccess, function(err, result) {}, idTest);
        }

        Helper.ResponseFormat(res, true, dataResponse);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByCallHistoryOrChat: function(req, res) {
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

      paraclinicalModel.FindByOption(condition, function(err, result) {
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
  FindByServiceID: function(req, res) {
    logController.funcName = 'FindByServiceID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByServiceID!!!', logObj);
    try {
      var serviceid = req.query.serviceid;
      if (!serviceid) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var condition = {
        'services._id': serviceid
      };

      paraclinicalModel.FindByOption(condition, function(err, result) {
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
  ReturnURLFromPAC: function(req, res) {
    logController.funcName = 'ReturnURLFromPAC';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call ReturnURLFromPAC!!!', logObj);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      ParaclinicalService.ReturnURLImagePAC(id, function(err, result, app_err) {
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
  ReturnURLReportFromPAC: function(req, res) {
    logController.funcName = 'ReturnURLFromPAC';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call ReturnURLFromPAC!!!', logObj);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      ParaclinicalService.ReturnURLReportPAC(id, function(err, result, app_err) {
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
  StatRevenueParaclinicalByDayMonthYear: async function(req, res) {
    logController.funcName = 'StatRevenueParaclinicalByDayMonthYear';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call StatRevenueParaclinicalByDayMonthYear!!!', logObj);
    try {
      var currentDate = Helper.GetCurrentDate();
      var strDate = Helper.FindDateFromToByType(
        'day',
        currentDate.getDate(),
        currentDate.getMonth() + 1,
        currentDate.getFullYear()
      );
      var strMonth = Helper.FindDateFromToByType(
        'month',
        currentDate.getDate(),
        currentDate.getMonth() + 1,
        currentDate.getFullYear()
      );
      console.log('test strDate', strDate);
      var result = await InvoiceModel.Model.aggregate([
        {
          $match: {
            status: 'paid',
            invoiceType: 'service',
            cashType: 'out'
          }
        },
        {
          $group: {
            _id: null,
            total_cash: { $sum: '$totalCredit' },
            total_day: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ['$modified_time', strDate.data.fromDate] },
                      { $lt: ['$modified_time', strDate.data.toDate] }
                    ]
                  },
                  '$totalCredit',
                  0
                ]
              }
            },
            total_month: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ['$modified_time', strMonth.data.fromDate] },
                      { $lt: ['$modified_time', strMonth.data.toDate] }
                    ]
                  },
                  '$totalCredit',
                  0
                ]
              }
            }
          }
        },
        {
          $project: {
            total_cash: 1,
            total_day: 1,
            total_month: 1,
            _id: 1
          }
        }
      ]);

      Helper.ResponseFormat(res, true, { count: result });
      // paraclinicalModel.StatRevenueParaclinicalByDayMonthYear(function (err, result) {
      //         if (err) {
      //             Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
      //             return;
      //         }

      //         Helper.ResponseFormat(res, true, result)
      //     })
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  UpdateByIDV1: async function(req, res, next) {
    try {
      var params = req.params;
      var data = req.body.one_health_msg || {};
      if (!params.id)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', message: 'Request invalid format', status: 422 }
        );

      var paraclinical = await paraclinicalModel.Model.findOne({ _id: params.id });
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'ParaclinicalInvalid', message: 'Paraclinical invalid', status: 422 }
        );

      var updateCond = {};
      if (data.send_patient) {
        var updateCond = {
          send_patient: data.send_patient,
          accept_send_patient: {
            user: req.user
          },
          resend_edit_data: false
        };
      }

      if (data.status) {
        updateCond['status'] = parseInt(data.status);
      }

      if (data.paraclinical_status) updateCond['paraclinical_status'] = data.paraclinical_status;

      if (data.conclusion || data.description)
        if (updateCond) {
          updateCond.conclusion = data.conclusion;
          updateCond.description = data.description;
        } else {
          updateCond = {
            conclusion: data.conclusion,
            description: data.description
          };
        }

      if (!updateCond)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'NotAllowUpdate', status: 500, message: 'Not Allow Update Paraclinical' }
        );
      var updatedParaclinical = await paraclinicalModel.Model.findByIdAndUpdate(
        params.id,
        {
          $set: updateCond,
          $push: {
            update: {
              update_by: req.user._id,
              time: new Date()
            }
          }
        },
        { new: true }
      );

      Helper.successHandler(res, true, 200, updatedParaclinical);
      if (
        updatedParaclinical &&
        updatedParaclinical.send_patient &&
        data.send_patient &&
        (!paraclinical.send_patient || paraclinical.resend_edit_data)
      ) {
        SendNotiHaveResultParaclinical(updatedParaclinical.patient, updatedParaclinical)
          .then(success => {
            return;
          })
          .catch(ex => {
            console.log(ex);
          });
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
    }
  },
  GetListV1: async function(req, res, next) {
    try {
      var query = req.query || {};
      var condition = {};
      var limit = query.limit || 25;
      limit = parseInt(limit);
      var page = query.page || 1;
      page = parseInt(page);
      var result = {
        list: [],
        count: 0,
        report: null
      };
      var offset = page > 0 ? (page - 1) * limit : 0;

      condition.categoryType = query.categoryType ? { $in: [query.categoryType] } : { $in: ['examination', 'normal'] };

      if (query.from) {
        if (!condition['$and']) condition['$and'] = [];
        condition['$and'].push({ created_time: { $gte: new Date(query.from) } });
      }

      if (query.to) {
        if (!condition['$and']) condition['$and'] = [];
        condition['$and'].push({ created_time: { $lte: new Date(query.to) } });
      }

      if (query.status) {
        if (query.status.length > 2) condition.paraclinical_status = query.status;
        else condition.status = parseInt(query.status);
      }

      if (query.result_filter) {
        if (query.result_filter == 'result_not_full') {
          condition['services.pac_result.labData.isResultLater'] = true;
        } else if (query.result_filter != 'result_full') {
          condition['services.pac_result.labData.isResultLater'] = false;
        }
      }

      if (query.search) {
        if (!condition['$or']) condition['$or'] = [];
        condition['$or'].push({ simple_code: { $regex: query.search } });
        var result = await userModel.Model.find({ username: { $regex: query.search } }, { _id: 1 });
        var ids = [];
        result.forEach(item => ids.push(item._id));
        if (ids && ids.length > 0) {
          condition['$or'].push({ patient: { $in: ids } });
          condition['$or'].push({ doctor: { $in: ids } });
        }
        console.log(JSON.stringify(condition));
      }

      if (query.service_code) {
        condition['services.code'] = query.service_code;
      }

      if (query.patient_code) {
        var profiles = await ProfileModel.Model.find({ 'his_profile.patient_code': query.patient_code });
        if (profiles && profiles.length > 0) {
          var profileIDs = [];
          profiles.forEach(item => {
            profileIDs.push(item._id);
          });
          condition['profile'] = { $in: profileIDs };
        } else {
          return Helper.successHandler(res, true, 200, result);
        }
      }

      if (query.username) {
        var userFind = await userModel.Model.findOne({ username: query.username }, {});
        if (!userFind) return Helper.successHandler(res, true, 200, result);

        condition['patient'] = userFind._id;
      }

      if (query.code) {
        condition['code'] = query.code;
      }

      if (query.source) {
        condition['source'] = query.source;
      }

      result.report = null;
      const paraclinicalPromise = paraclinicalModel.Model.aggregate()
        .match(condition)
        .sort({ created_time: -1 })
        .skip(offset)
        .limit(limit)
        .lookup({
          from: 'users',
          localField: 'patient',
          foreignField: '_id',
          as: 'patient'
        })
        .unwind({ path: '$patient', preserveNullAndEmptyArrays: true })
        .lookup({
          from: 'users',
          localField: 'doctor',
          foreignField: '_id',
          as: 'doctor'
        })
        .unwind({ path: '$patient', preserveNullAndEmptyArrays: true })
        .lookup({
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        })
        .unwind({ path: '$profile', preserveNullAndEmptyArrays: true })
        .project({
          code: 1,
          note: 1,
          'patient.username': 1,
          'patient.first_name': 1,
          'patient.last_name': 1,
          'doctor.username': 1,
          'doctor.last_name': 1,
          'doctor.first_name': 1,
          'profile.name': 1,
          'profile.his_profile': 1,
          'services.vi_name': 1,
          'services.vi_group_name': 1,
          'services.code': 1,
          'services.pac_result.labData': 1,
          send_patient: 1,
          paraclinical_status: 1,
          status: 1,
          created_time: 1,
          categoryType: 1
        });
      const countPraclinicalPromise = paraclinicalModel.Model.count(condition);
      const promiseArr = [paraclinicalPromise, countPraclinicalPromise];
      if (query.stat) {
        const statPromise = paraclinicalModel.Model.aggregate()
          .match(condition)
          .unwind({ path: '$services', preserveNullAndEmptyArrays: true })
          .group({
            _id: null,
            wait_result: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$status', 4]
                  },
                  1,
                  0
                ]
              }
            },
            wait_valid: {
              $sum: {
                $cond: [
                  {
                    $eq: ['$services.pac_result.labData.isResultLater', true]
                  },
                  1,
                  0
                ]
              }
            }
          });
        promiseArr.push(statPromise);
      }
      const [paraclinicals, count, stat] = await Promise.all(promiseArr);
      if (stat && stat.length > 0) {
        result.report = stat[0];
      }
      result.list = paraclinicals;
      result.count = count;
      return Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      log.error(ex);
      return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', message: ex.message, status: 500 });
    }
  },
  ReturnURLFromPACV1: async function(req, res) {
    try {
      var params = req.params || {};
      if (!params.id)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );
      console.log('params.id ', params.id);
      var id = parseInt(params.id);
      var paraclinical = await paraclinicalModel.Model.findOne({ 'services.pac_result.risData.images.id': id });
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var imageObj = {};

      for (var i = 0; i < paraclinical.services[0].pac_result.risData.images.length; i++) {
        if (paraclinical.services[0].pac_result.risData.images[i].id == id) {
          imageObj = paraclinical.services[0].pac_result.risData.images[i];
          break;
        }
      }

      var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
      if (!result)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ProblemData', status: 500, message: 'Problem with data' }
        );
      var url =
        Config.url_server +
        '/paraclinical/pac/image/' +
        id +
        '?key=' +
        pac_server.key +
        '&token=' +
        encodeURIComponent(result.token);

      var dataResult = {
        url: url
      };

      //console.log("url ",url);

      Helper.successHandler(res, true, 200, dataResult);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
    }
  },
  ForwardStreamImageFromPac: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = Object.assign(req.query) || {};
      if (!params.id || !query.key || !query.token)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var imageObj = await ReturnImageFormImageID(id);
      if (!imageObj)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      //console.log("token ",  query.token);
      //query.key = decodeURIComponent(query.key)
      //query.token = decodeURIComponent(query.token)
      var url =
        pac_server.url +
        imageObj.url +
        // + "?key=" + encodeURIComonent(query.key)
        // + "&token=" + encodeURIComponent(query.token);
        '?key=' +
        query.key +
        '&token=' +
        query.token;
      //console.log("url pac == " ,url);

      var encodeUrl = url;
      console.log('url herr = ', encodeUrl);

      request(
        {
          uri: encodeUrl,
          method: 'GET'
        },
        function(err, body, response) {
          //console.log("response.statusCode == ", body.statusCode)
          if (body && body.statusCode == 403) {
            console.log('url fail ==', encodeUrl);
          } else {
            console.log('url success ==', url);
          }
        }
      ).pipe(res);
    } catch (ex) {
      console.log(ex);
      Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  ReturnURLReportFromPACV1: async function(req, res, next) {
    logController.funcName = 'ReturnURLReportFromPACV1';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call ReturnURLReportFromPACV1!!!', logObj);
    try {
      var params = req.params || {};
      if (!params.id)
        return Helper.successHandle(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );
      var id = parseInt(params.id);
      var paraclinical = await ReturnPDFFromID(id);
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
      if (!result)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ProblemData', status: 500, message: 'Problem with data' }
        );
      var url =
        Config.url_server +
        '/paraclinical/pac/pdf/' +
        id +
        '?key=' +
        pac_server.key +
        '&token=' +
        encodeURIComponent(result.token);

      var dataResult = {
        url: url
      };

      //console.log("url ",url);

      Helper.successHandler(res, true, 200, dataResult);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
    }
  },
  ForwardStreamPDFFromPac: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = req.query || {};
      if (!params.id || !query.key || !query.token)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var paraclinical = await ReturnPDFFromID(id);
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var report_path = paraclinical.services[0].pac_result.labData
        ? paraclinical.services[0].pac_result.labData.reportUrl.url
        : paraclinical.services[0].pac_result.risData.reportUrl.url;
      var url = pac_server.url + report_path + '?key=' + query.key + '&token=' + query.token;

      request.get(url).pipe(res);
    } catch (ex) {
      console.log(ex);
      Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  SendAllResult: async function(req, res, next) {
    try {
      const queryCond = {
        status: 5,
        send_patient: { $ne: true }
      };
      var paraclinicalDone = await paraclinicalModel.Model.find(queryCond).lean();
      if (!paraclinicalDone) {
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ProblemData', staus: 500, message: 'Problem with data' }
        );
      }
      Helper.successHandler(res, true, 200, {});
      const updateData = {
        $set: {
          send_patient: true,
          resend_edit_data: false,
          accept_send_patient: {
            user: req.user,
            time: new Date()
          }
        }
      };
      await paraclinicalModel.Model.updateMany(queryCond, updateData);
      if (paraclinicalDone.length > 0) {
        for (const paraclinicalItem of paraclinicalDone) {
          const patientId = paraclinicalItem['patient'];
          const paraclinicalObj = { ...paraclinicalItem };
          try {
            await SendNotiHaveResultParaclinical(patientId, paraclinicalObj);
            console.log(`Send paraclinical result to userId ${patientId} is successed !`);
          } catch (error) {
            console.error(`Send paraclinical result to userId ${patientId} is failed with error: ${error.message}`);
          }
        }
      }
      return;
    } catch (ex) {
      return Helper.successHandler(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: ex.message });
    }
  },
  GetConclude: async function(req, res, next) {
    var params = req.params;
    var query = req.query || {};
    if (!params || !params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

    var paraclinical = await paraclinicalModel.Model.findOne({ _id: params.id });
    if (!paraclinical) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));

    if (query.seen_file) {
      console.log('hello');
      var result = await GetConclude(paraclinical);
      result.pipe(res);
    } else {
      Helper.successHandler(res, true, 200, {
        url: Config.url_server + '/paraclinical/his/conclude/' + paraclinical._id + '?seen_file=true'
      });
    }
  },
  CheckPrice: async function(req, res, next) {
    try {
      var query = req.query || {};
      if (!query && !query.user && query.services)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));
      var source = query.source || 'hong_duc'
      var listServiceIDs = JSON.parse(req.query.services);
      var services = await serviceModel.FindByListID(listServiceIDs,source);
      var total = 0;
      var count = 0;

      if (services) services = JSON.parse(JSON.stringify(services));
      services.forEach(item => {
        item.discount = 0;
        item.payment_price = item.normal_price;
        total += item.normal_price;
        count++;
      });

      Helper.successHandler(res, true, 200, {
        list: services,
        total: total,
        count: count
      });
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  CreateFromWeb: async function(req, res, next) {
    var data = req.body.one_health_msg;
    console.log('data ==', data);
    var user = req.user;
    if (!data || !data.profile || !data.services || (user.type != 1 && user.type != 4))
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

    if (data.services.length == 0) {
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR('ProblemData', 'vi', 'Bạn phải đăng ký ít nhất 1 cận lâm sàn')
      );
    }

    // Example
    // {
    //         "profile": "123",
    //         "services" : [412332,501322]
    // }

    var profile = await ProfileModel.Model.findOne({ _id: data.profile, deleted: { $ne: true }, active: true });
    if (!profile) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProfileInvalid'));

    if (
      profile &&
      (!profile.his_profile || !profile.his_profile.patient_code || profile.his_profile.patient_code == '')
    ) {
      //============= Check HIS old profiles ============
      if (data.check_his_profiles) {
        var HIS_SERVER = Constant.ENV == 'dev' ? Constant.HIS_DEV : Constant.HIS_LIVE;
        var his_profiles = await Helper.RequestPromise({
          url: HIS_SERVER + Constant.HIS_PROFILES_FIND,
          method: 'POST',
          body: {
            name: profile.last_name + ' ' + profile.first_name,
            date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'),
            gender: profile.sex,
            phone_number: profile.phone ? profile.phone : '',
            bhyt_number: '',
            cmnd: ''
          },
          json: true,
          headers: {
            appKey: Constant.HIS_TOKEN
          }
        });

        if (!his_profiles || his_profiles.success == 'false' || !his_profiles.success)
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            {
              name: 'HIS_ERROR',
              message: his_profiles.error.message
            }
          );

        return Helper.successHandler(
          res,
          false,
          500,
          {},
          {
            name: 'HIS_PROFILES',
            message: '',
            data: his_profiles.data
          }
        );
      }
      //=================================================

      console.log('Reg HIS there');
      var regHisRoute = '/profiles/:id/patient_code';
      var updatedProile = await Helper.RequestPromise({
        url: Config.url_server + regHisRoute.replace(':id', profile.id),
        method: 'POST',
        body: {
          one_health_msg: {
            profile: profile,
            not_check_exist: data.hasOwnProperty('check_his_profiles') && !data.check_his_profiles ? true : false
          }
        },
        qs: { source: 'hongduc' },
        json: true,
        headers: {
          oh_token: user.token
        }
      });

      console.log('reg HIS ', updatedProile);
    }

    var source = data.source || 'hong_duc'
    var services = await serviceModel.FindByListID(data.services,source);
    if (!services || services.length != data.services.length)
      return Helper.successHandler(res.false, 500, {}, ErrUtil.GetERR('CLSInvalid'));

    var listIDPara = [];
    var listPara = [];
    var listInvItemIDs = [];
    var total = 0;
    services.forEach(item => {
      total += item.normal_price;
    });

    for (var i = 0; i < services.length; i++) {
      var service = services[i];
      var paraclincal = await paraclinicalModel.Model.create({
        patient: profile.user,
        services: [service],
        paraclinical_status: 'wait_regis',
        status: 3,
        categoryType: 'normal',
        profile: profile._id,
        total: total
      });
      console.log('paraclincal ==', paraclincal);

      if (paraclincal) {
        listIDPara.push(paraclincal._id);
        listPara.push(paraclincal);
        // Create inv_item
        var invItem = await InvoiceItem.Model.create({
          itemType: 'paraclinical',
          paraclinical: paraclincal._id,
          currency: 'vnd',
          amount_total: paraclincal.services[0].normal_price,
          amount_discount: 0,
          amount_origin: paraclincal.services[0].normal_price
        });
        console.log('invItem ==', invItem);

        listInvItemIDs.push(invItem._id);
      }
    }

    console.log('listIDPara ==', listIDPara);

    if (!listIDPara || listIDPara.length == 0)
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

    var newOrder = {
      user: profile.user,
      profile: profile._id,
      status: 1,
      total_credit: total,
      total_money: total,
      order_status: 'draft',
      categoryType: 'request_paraclinical',
      paraclinicals: listIDPara
    };

    console.log('user.doctor_his_info', user.doctor_his_info);
    if (user.doctor_his_info) {
      newOrder.doctor_his = user.doctor_his_info;
    }

    if (data.source) newOrder.source = data.source;
    var order = await OrderModel.Model.create(newOrder);
    console.log('order ==', order);

    if (!order) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    // Update Paraclnical

    var updated = await paraclinicalModel.Model.update(
      { _id: listIDPara },
      {
        $set: {
          order: order._id
        }
      },
      { multi: true }
    );
    console.log('updated ', updated);
    // Create Invoice
    var newInvoice = new InvoiceModel.Model();
    newInvoice.invoiceType = 'service';
    newInvoice.order = order._id;
    newInvoice.cashType = 'out';
    newInvoice.payment = 'postpaid';
    newInvoice.creator = user._id;
    newInvoice.user = profile.user;
    newInvoice.originMoney = newInvoice.totalMoney = parseFloat(total);
    newInvoice.originCredit = newInvoice.totalCredit = parseFloat(total);
    newInvoice.inv_items = listInvItemIDs;
    var invoice = await InvoiceModel.Model.create(newInvoice);
    var invItemUpdate = await InvoiceItem.Model.update(
      { _id: { $in: listInvItemIDs } },
      { $set: { invoice: invoice._id } },
      { multi: true }
    );
    var updateOrder = await OrderModel.Model.update({ _id: order._id }, { $set: { invoice: invoice._id } });
    var order = await OrderModel.Model.findOne({ _id: order._id });
    Helper.successHandler(res, true, 200, order);
  },
  ReturnURLReportFromPACV2: async function(req, res, next) {
    try {
      var params = req.params || {};
      if (!params.id)
        return Helper.successHandle(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );
      var id = parseInt(params.id);

      var paraclinical = await ReturnPDFFromIDV2(id);
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      if (paraclinical.pac_result_v2) {
        url = Config.url_server + 'paraclinical/pac/v2/pdf/' + id;
      }

      // var result =.
      var dataResult = {
        url: url
      };

      Helper.successHandler(res, true, 200, dataResult);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  ForwardStreamPdfPACV2: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = req.query || {};
      let pacAPI = ConstApp.PAC_API;
      if (!params.id)
        return Helper.successHandle(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var paraclinical = await ReturnPDFFromIDV2(id);
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var url = '';
      let serverPac = '';
      let secretPac = '';
      let keyPac = '';

      if (paraclinical.source && paraclinical.source == 'drkhoa') {
        serverPac = ConstApp.PAC_API['drkhoa'].url;
        secretPac = ConstApp.PAC_API['drkhoa'].secret;
        keyPac = ConstApp.PAC_API['drkhoa'].key;
      } else {
        serverPac = ConstApp.PAC_API['hong_duc'].url;
        secretPac = ConstApp.PAC_API['hong_duc'].secret;
        keyPac = ConstApp.PAC_API['hong_duc'].key;
      }

      if (paraclinical.pac_result_v2) {
        if (paraclinical.pac_result_v2.modality == 'LAB') {
          url =
            serverPac + paraclinical.pac_result_v2.labData.reportUrl.url + '?key=' + keyPac + '&secret=' + secretPac;
        } else {
          url =
            serverPac + paraclinical.pac_result_v2.risData.reportUrl.url + '?key=' + keyPac + '&secret=' + secretPac;
        }
      }

      if (url == '') return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));

      request.get(url).pipe(res);
    } catch (ex) {
      console.log(ex);
      Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  ForwardStreamPdfPACV3: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = req.query || {};
      let pacAPI = ConstApp.PAC_API;
      if (!params.id)
        return Helper.successHandle(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var paraclinical = await ReturnPDFFromIDV2(id);
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var path = '';
      let serverPac = '';
      let secretPac = '';
      let keyPac = '';

      if (paraclinical.source && paraclinical.source == 'drkhoa') {
        serverPac = ConstApp.PAC_API['drkhoa'].url;
        secretPac = ConstApp.PAC_API['drkhoa'].secret;
        keyPac = ConstApp.PAC_API['drkhoa'].key;
      } else {
        serverPac = ConstApp.PAC_API['hong_duc'].url;
        secretPac = ConstApp.PAC_API['hong_duc'].secret;
        keyPac = ConstApp.PAC_API['hong_duc'].key;
      }

      if (paraclinical.pac_result_v2) {
        if (paraclinical.pac_result_v2.modality == 'LAB') {
          path = paraclinical.pac_result_v2.labData.reportUrl.url;
        } else {
          path = paraclinical.pac_result_v2.risData.reportUrl.url;
        }
      }

      if (path == '') return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));

      //request.get(url).pipe(res);
      ThirdPartyApi[paraclinical.source].requestPacPipe(res, path);
    } catch (ex) {
      console.log(ex);
      Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  ForwardStreamImageFromPacV2: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = req.query || {};
      if (!params.id)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var imageObj = await ReturnImageFormImageIDV2(id);
      if (!imageObj)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      let serverPac = '';
      let secretPac = '';
      let keyPac = '';

      if (imageObj.source && imageObj.source == 'drkhoa') {
        serverPac = ConstApp.PAC_API['drkhoa'].url;
        secretPac = ConstApp.PAC_API['drkhoa'].secret;
        keyPac = ConstApp.PAC_API['drkhoa'].key;
      } else {
        serverPac = ConstApp.PAC_API['hong_duc'].url;
        secretPac = ConstApp.PAC_API['hong_duc'].secret;
        keyPac = ConstApp.PAC_API['hong_duc'].key;
      }

      var url = serverPac + imageObj.url + '?key=' + keyPac + '&secret=' + secretPac;

      //console.log(url);
      request.get(url).pipe(res);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  ForwardStreamImageFromPacV3: async function(req, res, next) {
    try {
      var params = req.params || {};
      var query = req.query || {};
      if (!params.id)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var imageObj = await ReturnImageFormImageIDV2(id);
      if (!imageObj)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      let serverPac = '';
      let secretPac = '';
      let keyPac = '';

      if (imageObj.source && imageObj.source == 'drkhoa') {
        serverPac = ConstApp.PAC_API['drkhoa'].url;
        secretPac = ConstApp.PAC_API['drkhoa'].secret;
        keyPac = ConstApp.PAC_API['drkhoa'].key;
      } else {
        serverPac = ConstApp.PAC_API['hong_duc'].url;
        secretPac = ConstApp.PAC_API['hong_duc'].secret;
        keyPac = ConstApp.PAC_API['hong_duc'].key;
      }

      //console.log(url);
      //request.get(url).pipe(res);
      ThirdPartyApi[imageObj.source].requestPacPipe(res, imageObj.url);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' });
    }
  },
  ReturnURLFromPACV2: async function(req, res) {
    try {
      var params = req.params || {};
      if (!params.id)
        return Helper.successHandle(
          res,
          false,
          422,
          {},
          { name: 'InvalidFormat', status: 422, message: 'Request invalid format' }
        );

      var id = parseInt(params.id);
      var paraclinical = await paraclinicalModel.Model.findOne({ 'pac_result_v2.risData.images.id': id });
      if (!paraclinical)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' }
        );

      var imageObj = {};

      for (var i = 0; i < paraclinical.pac_result_v2.risData.images.length; i++) {
        if (paraclinical.pac_result_v2.risData.images[i].id == id) {
          imageObj = paraclinical.pac_result_v2.risData.images[i];
          break;
        }
      }

      var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
      if (!result)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: 'ProblemData', status: 500, message: 'Problem with data' }
        );

      var url = Config.url_server + 'paraclinical/pac/v2/image/' + id;
      var dataResult = {
        url: url
      };

      //console.log("url ",url);

      Helper.successHandler(res, true, 200, dataResult);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });
    }
  }
};

function SendNotiHaveResultParaclinical(user, paraclinical) {
  return new Promise((resolve, reject) => {
    try {
      var dataNoti = {
        title: 'Kết quả cận lâm sàng.',
        body: 'Bạn vừa nhận được kết quả cận lâm sàng.'
      };
      if (notification_message) {
        if (notification_message.paraclinical_result) {
          var data = Object.assign(notification_message.paraclinical_result);
          dataNoti.title = data.title;
          dataNoti.body = data.body;
        }
      }
      if (dataNoti.body.indexOf('@name@') > -1) {
        dataNoti.body = dataNoti.body.replace(
          '@name@',
          (paraclinical.services[0].vi_group_name ? paraclinical.services[0].vi_group_name + ' - ' : '') +
            paraclinical.services[0].vi_name
        );
      } else {
        dataNoti.body +=
          ' ' +
          (paraclinical.services[0].vi_group_name ? paraclinical.services[0].vi_group_name + ' - ' : '') +
          paraclinical.services[0].vi_name;
      }
      dataNoti.type = 16; // paraclinical
      dataNoti.extra = { paraclinical: { id: paraclinical._id } };
      //   Helper.ConsoleLog(JSON.stringify(dataNoti));
      return FirebaseService.SendNotiByUserIDPromise(user, dataNoti)
        .then(rs => {
          resolve(rs);
        })
        .catch(err => {
          reject(err);
        });
      //   return FirebaseService.SendNotiByUserID(user, dataNoti, function(err, result) {
      //     if (err) {
      //       reject(err);
      //       return;
      //     }

      //     resolve(result);

      //     //PushNotification.SendNotificationWithPromise(dataNoti, result[0].token).then(success => { resolve(success) }).catch(err => { reject(err) })
      //   });
    } catch (ex) {
      console.lgo(ex);
      log.error(ex);
      reject(ex);
    }
  });
}

async function ReturnImageFormImageID(id) {
  var paraclinical = await paraclinicalModel.Model.findOne({ 'services.pac_result.risData.images.id': id });
  if (!paraclinical) return false;

  var imageObj = {};

  for (var i = 0; i < paraclinical.services[0].pac_result.risData.images.length; i++) {
    if (paraclinical.services[0].pac_result.risData.images[i].id == id) {
      imageObj = paraclinical.services[0].pac_result.risData.images[i];
      break;
    }
  }

  return imageObj;
}

async function ReturnPDFFromID(id) {
  var paraclinical = await paraclinicalModel.Model.findOne({
    $or: [{ 'services.pac_result.risData.reportUrl.id': id }, { 'services.pac_result.labData.reportUrl.id': id }]
  });
  if (!paraclinical) return false;

  return paraclinical;
}

function IsJsonString(str) {
  try {
    JSON.parse(str);
  } catch (e) {
    return false;
  }
  return true;
}

function GetConclude(paraclinical) {
  return new Promise(async (resolve, reject) => {
    try {
      var user = await userModel.Model.findOne({ _id: paraclinical.patient });
      var route = '/paraclinical/his/conclude/:id';
      console.log(Config.droh_api + route.replace(':id', paraclinical._id) + '?seen_file=true');
      request({
        url: Config.droh_api + route.replace(':id', paraclinical._id) + '?seen_file=true',
        method: 'GET',
        headers: {
          oh_token: user.token
        }
      }).on('response', function(resp) {
        resp.pause();
        resolve(resp);
      });
    } catch (ex) {
      console.error(ex);
      reject(ex);
    }
  });
}

async function ReturnImageFormImageIDV2(id) {
  var paraclinical = await paraclinicalModel.Model.findOne({
    $or: [{ 'pac_result_v2.risData.images.id': id }, { 'pac_result_v2.labData.images.id': id }]
  });
  if (!paraclinical) return false;

  var imageObj = {};

  for (var i = 0; i < paraclinical.pac_result_v2.risData.images.length; i++) {
    if (paraclinical.pac_result_v2.risData.images[i].id == id) {
      imageObj = paraclinical.pac_result_v2.risData.images[i];
      break;
    }
  }

  if (paraclinical.source)
  imageObj.source = paraclinical.source

  return imageObj;
}

async function ReturnPDFFromIDV2(id) {
  console.log('DEBUG  ReturnPDFFromIDV2 ', id);
  let condition = {
    $or: [{ 'pac_result_v2.risData.reportUrl.id': id }, { 'pac_result_v2.labData.reportUrl.id': id }]
  };
  console.log('DEBUG  ReturnPDFFromIDV2 condition ', condition);
  var paraclinical = await paraclinicalModel.Model.findOne(condition);
  if (!paraclinical) return false;

  return paraclinical;
}

async function AutoCancelParaclinical() {
  try {
    console.log('DEBUG AutoCancelParaclinical');
    // Check time cach khoan 10 p moi cancel
    var end = new Date().getTime() - 1000 * 60 * 5; //- 5 min
    var start = end - 1000 * 60 * 60 * 24; // - 40 min
    var dateEnd = new Date(end);
    var dateStart = new Date(start);
    var condition = {
      paraclinical_status: 'wait_regis',
      categoryType: 'examination',
      created_time: { $gte: dateStart, $lte: dateEnd }
    };

    //console.log('DEBUG condition',condition);
    var paras = await paraclinicalModel.Model.aggregate([
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'order',
          localField: 'order',
          foreignField: '_id',
          as: 'order'
        }
      },
      {
        $unwind: { path: '$order', preserveNullAndEmptyArrays: true }
      }
    ]);
    //console.log('DEBUG paras ', paras)
    if (paras.length > 0) {
      for (var i = 0; i < paras.length; i++) {
        if (!paras[i].order || !paras[i].order._id) {
          let update = await paraclinicalModel.Model.update(
            { _id: paras[i]._id },
            { $set: { paraclinical_status: 'cancel', status: 6 } }
          );
          console.log('DEBUG  update ', update);
        }
      }
    }
  } catch (ex) {
    console.error(ex);
  }
}

async function AutoChangeRegisted() {
  try {
    // Check time cach khoan 10 p moi cancel
    console.log('DEBUG AutoChangeRegisted');
    var end = new Date().getTime() - 1000 * 60 * 1; //- 5 min
    var start = end - 1000 * 60 * 40; // - 40 min
    var dateEnd = new Date(end);
    var dateStart = new Date(start);
    var condition = {
      status: 4,
      paraclinical_status: 'wait_regis',
      created_time: { $gte: dateStart, $lte: dateEnd },
      order: { $ne: null }
    };
    var paras = await paraclinicalModel.Model.aggregate([
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'order',
          localField: 'order',
          foreignField: '_id',
          as: 'order'
        }
      },
      {
        $unwind: { path: '$order', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          _id: 1,
          paraclinical_status: 1,
          status: 1,
          'order.order_status': 1,
          'order._id': 1
        }
      }
    ]);

    if (paras.length > 0) {
      for (var i = 0; i < paras.length; i++) {
        if (paras[i].order && paras[i].order._id && paras[i].order.order_status == 'registed') {
          console.log('DEBUG  AutoChangeRegisted params ', paras[i]);
          let update = await paraclinicalModel.Model.update(
            { _id: paras[i]._id, status: 4, paraclinical_status: 'wait_regis' },
            { $set: { paraclinical_status: 'registed' } }
          );
          console.log('DEBUG  AutoChangeRegisted result ', update);
        }
      }
    }
  } catch (ex) {
    console.error(ex);
  }
}

async function AddInvItemByOrderCode(orderCode) {
  try {
    var order = await OrderModel.Model.findOne({ code: orderCode });
    var invoice = await InvoiceModel.Model.findOne({ order: order._id });
    var paras = await paraclinicalModel.Model.aggregate([
      {
        $match: {
          order: order._id
        }
      },
      {
        $lookup: {
          from: 'invoice_items',
          localField: '_id',
          foreignField: 'paraclinical',
          as: 'inv_item'
        }
      },
      {
        $unwind: { path: '$inv_item', preserveNullAndEmptyArrays: true }
      },
      {
        $match: { inv_item: null }
      },
      {
        $project: {
          total_credit: 1,
          code: 1,
          order: 1
        }
      }
    ]);

    console.log('paras == ', paras);
    if (paras && paras.length > 0) {
      for (var i = 0; i < paras.length; i++) {
        var item = paras[i];

        var inv = new InvoiceItem.Model({
          itemType: 'paraclinical',
          paraclinical: item._id,
          invoice: invoice._id,
          amount_total: item.total_credit,
          amount_discount: 0,
          amount_origin: item.total_credit
        });
        console.log(inv);

        var created = await InvoiceItem.Model.create(inv);
        console.log('created ', created);
      }
    }
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

// setTimeout(()=>{
//     AddInvItemByOrderCode('SV014943').then(suc=>{})
// },5000)

setInterval(() => {
  if (global && global.isMaster) {
    AutoCancelParaclinical().then(suc => {});
    AutoChangeRegisted().then(suc => {});
  }
}, 1000 * 5);

module.exports = ParaclinicalController;
