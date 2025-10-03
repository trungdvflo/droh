/**
 * Created by Admin on 3/24/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var FirebaseTokenModel = require('../models/firebase_token');
var UserModel = require('../models/user');
var UserService = require('../service/user');
var logger = require('../helper/logger');
var PushNotification = require('../helper/push_notification');
var logController = {
  funcName: '',
  fileName: 'firebase_token',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';

var FirebaseToken = {
  GetAll: function(req, res) {
    logController.funcName = 'getAll';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call get all!!!', logObj);
    Helper.ConsoleLog('getAll - Firebase Token Controller', req.headers, req.body);
    try {
      FirebaseTokenModel.GetAll(function(err, result) {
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
  Create: function(req, res) {
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog('Create - Firebase Token Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var firebaseToken = body.one_health_msg.firebase_token;
      var valid = Validator.ValidFirebaseToken(firebaseToken);

      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      //Check User exist
      UserModel.GetOneByID(firebaseToken.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('F003', 'User is not exsited'));
          return;
        }

        var userInfo = result[0];
        firebaseToken.user = result[0]._id;
        // Check Existed token
        FirebaseTokenModel.FindOneByUserOrToken(result[0]._id, firebaseToken.token, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            // if true
            FirebaseTokenModel.Create(firebaseToken, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
            });
          } else {
            var condition = { $or: [{ user: firebaseToken.user }, { token: firebaseToken.token }] };
            FirebaseTokenModel.DeleteByOption(condition, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              FirebaseTokenModel.Create(firebaseToken, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ResponseFormat(res, true, {});
              });
            });
          }
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CreateWithDeviceID: function(req, res) {
    logController.funcName = 'CreateWithDeviceID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call CreateWithDeviceID!!!', logObj);
    Helper.ConsoleLog('CreateWithDeviceID - Firebase Token Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var firebaseToken = body.one_health_msg.firebase_token;
      var valid = Validator.ValidFirebaseToken(firebaseToken);

      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      if (!firebaseToken.device_id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }
      //Check User exist
      UserModel.GetOneByID(firebaseToken.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('F003', 'User is not exsited'));
          return;
        }

        var userInfo = result[0];
        firebaseToken.user = result[0]._id;
        // Check Existed token
        FirebaseTokenModel.FindOneByUserOrToken(userInfo._id, firebaseToken.token, async function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          //delete firebaseToken.device_id;
          console.log('FindOneByUserOrToken ', result);
          if (result.length == 0) {
            // if true
            FirebaseTokenModel.Create(firebaseToken, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
            });
          } else {
            var condition = { user: firebaseToken.user };
            delete firebaseToken.device_id;
            firebaseToken.modified_time = new Date();
            var result = await FirebaseTokenModel.Model.findOneAndUpdate(
              condition,
              { $set: firebaseToken },
              { new: true }
            );

            Helper.ResponseFormat(res, true, result);
            // FirebaseTokenModel.DeleteByOption(condition, function (err, result) {
            //     if (err) {
            //         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            //         return;
            //     }

            //     console.log("FindOneByUserOrToken ", result)
            //     if (result.length == 0) {
            //         // if true
            //         FirebaseTokenModel.Create(firebaseToken, function (err, result) {
            //             if (err) {
            //                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            //                 return;
            //             }

            //             Helper.ResponseFormat(res, true, {});
            //         })
            //     }
            // })
          }
        });
        // Update Device ID first
        UserService.UpdateDeviceIDByID(userInfo._id, firebaseToken.device_id, function(err, result, app_err) {
          if (err) {
            //Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            return;
          }

          if (app_err) {
            //Helper.ResponseFormat(res, false, {}, app_err);
            return;
          }
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CreateWithDeviceIDPromise: async (req, res, next) => {
    try {
      let body = Helper.RequestFormatBody(req);
      let firebaseToken = body.one_health_msg.firebase_token;
      let valid = Validator.ValidFirebaseToken(firebaseToken);
      if (!valid.status) {
        return Helper.ResponseFormat(res, false, {}, valid.error);
      }
      if (!firebaseToken.device_id) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
      }
      const findUsers = await UserModel.GetOneByIDPromise(firebaseToken.user.id);
      if (findUsers.length == 0) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('F003', 'User is not exsited'));
      }
      const userInfo = findUsers[0]._doc;
      firebaseToken.user = userInfo._id;
      const promiseArr = [];
      promiseArr.push(UserService.UpdateDeviceIDByIDPromise(userInfo._id, firebaseToken.device_id));
      promiseArr.push(FirebaseTokenModel.FindOneByUserOrTokenPromise(userInfo._id, firebaseToken.token));
      const [updateDevice, firebaseInfo] = await Promise.all(promiseArr);
      if (firebaseInfo.length == 0) {
        const newFirebase = await FirebaseTokenModel.Model.create(firebaseToken);
        return Helper.ResponseFormat(res, true, newFirebase);
      }
      let condition = { user: firebaseToken.user };
      delete firebaseToken.device_id;
      firebaseToken.modified_time = new Date();
      let finalResult = await FirebaseTokenModel.Model.findOneAndUpdate(
        condition,
        { $set: firebaseToken },
        { new: true }
      );
      return Helper.ResponseFormat(res, true, finalResult);
    } catch (error) {
      console.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },
  UpdateByID: function(req, res) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('callUpdateByID!!!', logObj);
    Helper.ConsoleLog('UpdateByID - Firebase Token Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var token = body.one_health_msg.token;
      var id = req.param('id');
      if (Validator.isEmpty(token)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('F002', 'token can not be empty'));
        return;
      }

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('F004', 'id firebase invalid'));
        return;
      }

      FirebaseTokenModel.UpdateByID(id, token, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.n == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('F005', 'id firebase is not existed'));
          return;
        }

        Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  DeleteByID: function(req, res) {
    logController.funcName = 'DeleteByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call DeleteByID!!!', logObj);
    Helper.ConsoleLog('DeleteByID - Firebase Token Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('F004', 'id firebase invalid'));
        return;
      }

      FirebaseTokenModel.DeleteByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.n == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('F005', 'id firebase is not existed'));
          return;
        }

        Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  SendNotification: function(req, res) {
    logController.funcName = 'SendNotification';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call SendNotification!!!', logObj);
    Helper.ConsoleLog('SendNotification - Firebase Token Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      var to = body.one_health_msg.to;
      // Check Phone Toke
      FirebaseTokenModel.FindOneByPhone(to, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('F006', 'phone is not register token.'));
          return;
        }

        var token = result[0].token;
        data.os = result[0].os;
        data.extra = '';
        PushNotification.SendNotification(data, token, function(err, result) {
          if (err) {
            Helper.ConsoleLog(err);
            Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
            return;
          }

          Helper.ConsoleLog(result);
          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByPhone: function(req, res) {
    logController.funcName = 'FindByPhone';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindByPhone!!!', logObj);
    try {
      var phone = req.param('phone');
      FirebaseTokenModel.FindOneByPhone(phone, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  NotificationRequestCallOrChat: function(req, res) {
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidNotificationRequestCallOrChat(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      // Check doctor
      UserModel.GetOneByID(data.doctor, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
          return;
        }

        var doctorInfo = result[0];
        // Check patient
        UserModel.GetOneByID(data.patient, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U023', 'doctor is not existed'));
            return;
          }

          var patientInfo = result[0];
          // Find Firebase ID
          FirebaseTokenModel.FindOneByUser(patientInfo._id, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('F006', 'phone is not register token.'));
              return;
            }

            var tokenInfo = result[0];
            /*
             * Noti info
             */
            var notificaion = {
              title: 'Bạn nhận được yêu cầu gọi lại từ @name@.',
              body: 'Bác sĩ @name@ yêu cầu bạn gọi lại.'
            };

            if (notification_message.request_callback) {
              var request_callback = notification_message.request_callback;
              notificaion.title = request_callback.title;
              notificaion.body = request_callback.body;
            }

            if (notificaion.title.indexOf('@name@') > -1) {
              notificaion.title = notificaion.title.replace(
                '@name@',
                doctorInfo.first_name + ' ' + doctorInfo.last_name
              );
            }

            if (notificaion.body.indexOf('@name@') > -1) {
              notificaion.body = notificaion.body.replace('@name@', doctorInfo.first_name + ' ' + doctorInfo.last_name);
            }

            if (data.message) {
              notificaion.body = data.message;
            }

            notificaion.type = 20;
            notificaion.extra = {
              doctor: {
                id: doctorInfo._id
              }
            };
            notificaion.os = tokenInfo.os;
            // Send Notification
            PushNotification.SendNotification(notificaion, tokenInfo.token, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, {});
            });
          });
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.ConsoleLog(ex);
    }
  },
  TestNotification: function(req, res) {
    try {
      var data = req.body;
      if (!data.phone && !data.token) {
        res.send(false);
        return;
      }

      if (data.phone) {
        FirebaseTokenModel.FindOneByPhone(data.phone, function(err, result) {
          if (err) {
            res.send(err);
            return;
          }

          if (result.length == 0) {
            res.send(false);
            return;
          }

          var notificationData = data.notification;
          notificationData.os = result[0].os;
          PushNotification.SendNotification(notificationData, result[0].token, function(err, result) {
            if (err) {
              res.send(err);
              return;
            }

            res.send(result);
          });
        });
      } else if (data.token) {
        var notificationData = data.notification;
        PushNotification.SendNotification(notificationData, data.token, function(err, result) {
          if (err) {
            res.send(err);
            return;
          }

          res.send(result);
        });
      }
    } catch (ex) {
      res.send(false);
    }
  }
};

module.exports = FirebaseToken;
