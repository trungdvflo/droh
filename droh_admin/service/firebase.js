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
// Service;
var FireBaseService = require('../service/firebase');
var logModel = {
  funcName: '',
  fileName: 'firebase',
  type: 'service'
};
var mongoose = require('mongoose');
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

        if (!result || result.length == 0) {
          callback('Not fount firebase token patient');
          Helper.ConsoleLog('Not fount firebase token patient');
          return;
        }

        dataSend.os = result[0].os;
        if (result[0].token == '') {
          callback('Firebase token not found!!');
          return;
        }

        PushNotification.SendNotification(dataSend, result[0].token, function(err, result) {
          if (err) {
            Helper.ConsoleLog(err);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);

          Helper.ConsoleLog('send noti');
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  SendNotiBySpecicalityID: function(specicality_id, dataSend, callback) {
    logModel.funcName = 'SendNotiBySpecicalityID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call SendNotiBySpecicalityID!!!', logObj);
    try {
      specicality_id = mongoose.Types.ObjectId(specicality_id);
      UserModel.FindTokenBySpecicality(specicality_id, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          callback(null, null, Error.GetError('Q004', 'Speciality id invalid'));
          return;
        }

        var listToken = [];
        for (var i = 0; i < result.length; i++) {
          if (result[i].token && result[i].token.length > 0) {
            for (var j = 0; j < result[i].token.length; j++) {
              if (result[i].token[j].token) {
                listToken.push({
                  token: result[i].token[j].token,
                  os: result[i].token[j].os
                });

                PushNotification.SendNotification(dataSend, result[i].token[j].token, function() {});
              }
            }
          }
        }

        callback(null, true);

        /*PushNotification.PushListNotification(listToken,dataSend,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    callback(null,result);
                })*/
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  SendNotiByUserIDPromise: function(user_id, dataSend) {
    return new Promise((resolve, reject) => {
      return FirebaseModel.FindOneByUser(user_id, function(err, result) {
        if (err) {
          return reject(err);
        }
        if (!result || result.length == 0) {
          return reject('Not fount firebase token patient');
        }
        dataSend.os = result[0].os;
        if (result[0].token == '') {
          return reject('Firebase token not found!!');
        }
        const toToken = result[0].token;
        return PushNotification.SendNotificationWithPromise(dataSend, toToken)
          .then(rs => {
            resolve(rs);
          })
          .catch(err => {
            reject(err);
          });
      });
    });
  }
};

module.exports = FirebaseService;
