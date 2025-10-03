/**
 * Created by Admin on 7/11/2017.
 */
var UserModel = require('../models/user');
var FirebaseModel = require('../models/firebase_token');
var UserModel = require('../models/user');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification');
var logModel = {
  funcName: '',
  fileName: 'firebase',
  type: 'service'
};
var logObj = '';
var FirebaseService = {
  SendNotiByUserID: function(user_id, dataSend, callback) {
    logModel.funcName = 'SendNotiByUserID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call SendNotiByUserID!!!', logObj);
    try {
      FirebaseModel.FindOneByUser(user_id, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          callback('Not fount firebase token patient');
          Helper.ConsoleLog('Not fount firebase token patient');
          return;
        }

        dataSend.os = result[0].os;
        PushNotification.SendNotification(dataSend, result[0].token, function(err, result) {
          if (err) {
            Helper.ConsoleLog(err);
            logger.error(err, logObj);
            return;
          }

          Helper.ConsoleLog('send noti');
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  SendNotiByUserIDPromise: function(user_id, dataSend) {
    return new Promise(async (resolve, reject) => {
      try {
        var firebaseInfo = await FirebaseModel.Model.findOne({ _id: user_id });
        dataSend.os = firebaseInfo.os;
        PushNotification.SendNotification(dataSend, firebaseInfo.token, function(err, result) {
          if (err) {
            console.log(err);
            return reject(err);
          }

          resolve(true);
        });
      } catch (ex) {
        console.error(ex);
        reject(ex);
      }
    });
  },
  SendNotiBySpecicalityID: function(specicality_id, dataSend, callback) {
    logModel.funcName = 'SendNotiBySpecicalityID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call SendNotiBySpecicalityID!!!', logObj);
    try {
      UserModel.FindTokenBySpecicality(specicality_id, function(err, result) {
        if (err) {
          return callback(err);
        }

        if (result.length === 0) {
          return callback(Error.GetError('Q004', 'Speciality id invalid'));
        }

        var listToken = [];
        for (var i = 0; i < result.length; i++) {
          if (result[i].token && result[i].token.length > 0) {
            for (var j = 0; j < result[i].token.length; j++) {
              if (result[i].token[j].token) {
                listToken.push({ token: result[i].token[j].token, os: result[i].token[j].os });
              }
            }
          }
        }

        PushNotification.PushListNotification(listToken, dataSend, function(err, result) {
          if (err) {
            callback(err);
            return;
          }

          callback(null, result);
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  SendNotiBySpecicalityIDPromise: function(specicality_id, dataSend) {
    logModel.funcName = 'SendNotiBySpecicalityID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call SendNotiBySpecicalityID!!!', logObj);
    return new Promise(function(relsove, reject) {
      UserModel.FindTokenBySpecicality(specicality_id, async function(err, result) {
        if (err) {
          Helper.ConsoleLog(ex);
          return reject(err);
        }

        if (result.length === 0) {
          return reject(Error.GetError('004', 'Speciality id invalid'));
        }

        let lstReuslt = [];
        let lstError = [];
        for (var i = 0; i < result.length; i++) {
          if (result[i].token && result[i].token.length > 0) {
            for (var j = 0; j < result[i].token.length; j++) {
              try {
                let sendNotify;
                try {
                  sendNotify = await PushNotification.SendNotificationWithPromise(dataSend, result[i].token[j].token);
                } catch (error) {
                  console.error('[SendNotiBySpecicalityIDPromise]', error);
                  throw new Error(error.message);
                }
                if (sendNotify) {
                  lstReuslt.push(sendNotify);
                }
              } catch (error) {
                lstError.push(error);
              }
            }
          }
        }

        relsove({ lstReuslt: lstReuslt, lstError: lstError });
      });
    });
  }
};

module.exports = FirebaseService;
