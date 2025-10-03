/**
 * Created by Admin on 3/24/2017.
 */
var request = require('request');
var Helper = require('./helper');
var logger = require('./logger');
var logHelper = {
  funcName: '',
  fileName: 'push-notification',
  type: 'push-notification'
};
var logObj = '';
//var FCM = require('fcm').FCM;
var serverApiKey = 'AIzaSyCnzHi6QG4V5qxK9mLXEyRgi_2mt3Qkcmg';
//var fcm = new FCM(serverApiKey);
var gcm = require('node-gcm');
// Model
//var NotificationModel = require('../models/notification');
var FirebaseModel = require('../models/firebase_token');
// Config
var Config = require('../config/config.json');
// Set up the sender with your GCM/FCM API key (declare this once for multiple messages)
var sender = new gcm.Sender(serverApiKey);

const CreateRequest = (url, method, headers = {}, body = {}) => {
  return new Promise((resolve, reject) => {
    return request(
      {
        url,
        method,
        headers,
        body,
        json: true
      },
      function(error, response, body) {
        if (error) {
          return reject(error);
        }
        resolve(body);
      }
    );
  });
};

const UseNotificationOnSocialPromise = async (token, toId, data, sound, options) => {
  const social_api_server = Config.social_api_server + '/api/notification/create';
  const body = {
    one_health_msg: {
      toId: toId,
      title: data.title,
      extra: data.extra || {},
      type: parseInt(data.type),
      content: data.body,
      sound: sound,
      action: Helper.ReturnTypeExtraNotiToAction(data.type)
    }
  };
  const headers = {
    oh_token: token,
    'content-type': 'application/json'
  };
  if (options && options.firebaseToken) {
    body['one_health_msg']['regesToken'] = options.firebaseToken;
  }
  return await CreateRequest(social_api_server, 'POST', headers, body);
};

var PushNotification = {
  FormatDataSendNotification: function(title, body, type, extra) {
    logHelper.funcName = 'FormatDataSendNofication';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call FormatDataSendNofication!!!', logObj);

    if (body && body.length > 255) {
      body = body.substring(0, 252) + '...';
    }
    var data = {
      title: '',
      body: '',
      type: null,
      extra: null
    };

    try {
      data = {
        title: title,
        body: body,
        type: type,
        extra: extra
      };
      if (data.type) {
        data.type = JSON.stringify(data.type);
      }

      if (data.extra) {
        data.extra = JSON.stringify(data.extra);
      }
    } catch (ex) {
      logger.error(ex, logObj);
    }
    return data;
  },
  SendNotification: function(data, to, callback) {
    logHelper.funcName = 'SendNotification';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call SendNotification!!!', logObj);
    try {
      if (!data) {
        callback('data invalid', null);
        logger.error('data invalid', logObj);
        return;
      }

      var notificationData = PushNotification.FormatDataSendNotification(data.title, data.body, data.type, data.extra);
      /* var message = {
                registration_id: to,//token id
                data : JSON.stringify(notificationData)
            };

            fcm.send(message,function (err,messageID) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }
                Helper.ConsoleLog(messageID);
                callback(null,messageID);
            });*/
      logger.info('Notification data:', logObj);
      logger.info(notificationData, logObj);
      var regTokens = [];
      regTokens.push(to);

      var message = new gcm.Message({
        data: {
          data: notificationData
        },
        //collapseKey: 'onehealth',
        priority: 'high',
        'content-available': 1
      });

      Helper.ConsoleLog(JSON.stringify(message));
      logger.info('Notification before send:', logObj);
      logger.info(JSON.stringify(message), logObj);
      // Check exist token and save into notificaiton
      FirebaseModel.FindByToken(to, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          console.log('token not found !!!');
          logger.error('token not found ', logObj);
          callback('token not found');
          return;
        }

        var firebaseInfo = result[0];
        var options = {
          firebaseToken: to
        };
        PushNotification.UseNotificationOnSocial(
          firebaseInfo.user.token,
          firebaseInfo.user._id,
          data,
          'default',
          function(err, result) {
            if (err) {
              callback(err);
              return;
            }

            callback(null, result);
            console.log('result');
            console.log(result);
          },
          options
        );
        /*var newNotification = {
                    creator : creator._id,
                    title : notificationData.title,
                    body : notificationData.body,
                    action : Helper.ReturnTypeExtraNotiToAction(data.type),
                    extra : data.extra,
                    status : 'new'
                }

                NotificationModel.Create(newNotification,function(err,result){
                    if(err){
                        logger.error(err,logObj);
                        console.lgo("error ",err);
                        callback(err);
                        return;
                    }

                    var notificaitonCreated = result;
                    sender.send(message, { registrationTokens: regTokens }, function (err, result) {
                        if (err) {
                            Helper.ConsoleLog("push notification error !!!");
                            Helper.ConsoleLog(err);
                            callback(err);
                            return
                        }
        
                        if(result && result.success){
                            NotificationModel.UpdateByID(notificaitonCreated._id,{ status : 'sent' },function(err,result){
                                if(err){
                                    console.log("error")
                                    return;
                                }
    
                                console.log("Update ID: %s sent success !!!",notificaitonCreated._id)
                            })
                        }
                        
                        Helper.ConsoleLog("push notification success !!!");
                        Helper.ConsoleLog(result)
                        callback(null, result);
                        logger.info("Notification result")
                        logger.info(JSON.stringify(result))
                        if (data.os && data.os.trim().toUpperCase() == "IOS"){
                            var messageInfo = {
                                title : notificationData.title,
                                body : notificationData.body,
                                sound : "default"
                                
                            }
        
                            var message2 = new gcm.Message({
                                notification : messageInfo,
                                //priority: 'high',
                                "content-available": 1,
                                data : {
                                    data: notificationData
                                }
                            })
        
                            Helper.ConsoleLog("Send notifocation for ios");
                            sender.send(message2, { registrationTokens: regTokens }, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("push notification ios error !!");
                                    Helper.ConsoleLog(err);
                                    return
                                }
        
                                Helper.ConsoleLog("push notification ios success !!");
                                Helper.ConsoleLog(result)
                            });
                        }
                    })
                })*/
      });
    } catch (ex) {
      callback(ex, null);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  PushListNotification: function(listToken, data, callback) {
    logHelper.funcName = 'PushListNotification';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call PushListNotification!!!', logObj);
    try {
      if (!listToken || !data) {
        callback('data invalid', null);
        logger.error('data invalid', logObj);
        return;
      }
      var notificationData = PushNotification.FormatDataSendNotification(data.title, data.body, data.type, data.extra);
      var regTokens = [];
      var regTokenIOS = [];
      for (var i = 0; i < listToken.length; i++) {
        if (listToken[i].token) {
          regTokens.push(listToken[i].token);
          if (listToken[i].os.toString().toUpperCase() == 'IOS') {
            regTokenIOS.push(listToken[i].token);
          }
        }
      }

      var message = new gcm.Message({
        data: {
          data: notificationData
        },
        //collapseKey: 'onehealth',
        priority: 'high',
        'content-available': 1
      });

      sender.send(
        message,
        {
          registrationTokens: regTokens
        },
        function(err, result) {
          if (err) {
            Helper.ConsoleLog('push notification error !!!');
            Helper.ConsoleLog(err);
            callback(err);
            return;
          }

          Helper.ConsoleLog('push notification success !!!');
          Helper.ConsoleLog(result);
          callback(null, result);
          if (regTokenIOS.length > 0) {
            var messageInfo = {
              title: notificationData.title,
              body: notificationData.body,
              sound: 'default'
            };

            var message2 = new gcm.Message({
              notification: messageInfo,
              //priority: 'high',
              'content-available': 1,
              data: {
                data: notificationData
              }
            });

            Helper.ConsoleLog('Send notifocation for ios');
            sender.send(
              message2,
              {
                registrationTokens: regTokenIOS
              },
              function(err, result) {
                if (err) {
                  Helper.ConsoleLog('push notification ios error !!');
                  Helper.ConsoleLog(err);
                  return;
                }

                Helper.ConsoleLog('push notification ios success !!');
                Helper.ConsoleLog(result);
              }
            );
          }
        }
      );
    } catch (ex) {
      callback(ex, null);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  UseNotificationOnSocialPromise: function(token, toId, data, sound, options) {
    return new Promise((resolve, reject) => {
      try {
        const route = '/api/notification/create';
        const social_api_server = Config.social_api_server || null;
        if (!social_api_server) {
          return reject('Config soical api server not found !!!');
        }
        const url = social_api_server + route;
        const body = {
          one_health_msg: {
            toId: toId,
            title: data.title,
            extra: data.extra || {},
            type: parseInt(data.type),
            content: data.body,
            sound: sound,
            action: Helper.ReturnTypeExtraNotiToAction(data.type)
          }
        };
        if (options && options.firebaseToken) {
          body.one_health_msg.regesToken = options.firebaseToken;
        }
        const headers = {
          oh_token: token,
          'content-type': 'application/json'
        };
        return request(
          {
            url,
            method: 'POST',
            headers,
            body,
            json: true
          },
          function(error, response, body) {
            if (error) {
              return reject(error);
            }
            resolve(body);
          },
          options
        ).on('error', function(err) {
          throw new Error(err.message);
        });
      } catch (error) {
        reject(error.message);
      }
    });
  },
  UseNotificationOnSocial: function(token, toId, data, sound, callback, options) {
    logHelper.funcName = 'UseNotificationOnSocial';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call UseNotificationOnSocial!!!', logObj);
    try {
      console.log('UseNotificationOnSocial ==== ');
      var route = '/api/notification/create';
      var social_api_server = Config.social_api_server || null;
      if (!social_api_server) {
        callback('Config soical api server not found !!!');
        return;
      }
      var url = social_api_server + route;
      var body = {
        one_health_msg: {
          toId: toId,
          title: data.title,
          extra: data.extra || {},
          type: parseInt(data.type),
          content: data.body,
          sound: sound,
          action: Helper.ReturnTypeExtraNotiToAction(data.type)
        }
      };

      console.log('====>body for noti', body);

      if (options && options.firebaseToken) {
        body.one_health_msg.regesToken = options.firebaseToken;
      }

      var header = {
        oh_token: token,
        'content-type': 'application/json'
      };

      console.log('request body data ', body);
      return request(
        {
          url: url,
          method: 'POST',
          headers: header,
          body: body,
          json: true
        },
        function(error, response, body) {
          if (error) {
            Helper.ConsoleLog(error);
            logger.error(error, logObj);
            //All Pass noti
            return callback(null, true);
            // Pass if timeout or error connect
            // if (error.code && (error.code == 'ECONNREFUSED' || error.code =='ESOCKETTIMEDOUT'))
            //     return callback(null,true);

            // return callback(error);
          }

          console.log('body  ', body);
          logger.info(body, logObj);
          //console.log("response status ",response);

          if (!body) return callback(new Error('No response'));
          if (body.error) {
            return callback(body.error);
          }

          return callback(null, body);
        },
        options
      ).on('error', function(err) {
        console.log('error there');
        console.error(err);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      return callback(ex, null);
    }
  },
  SendNotificationWithPromise: async function(data, to) {
    logHelper.funcName = 'SendNotification';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call SendNotification!!!', logObj);
    try {
      if (!data) {
        console.log('[SendNotificationWithPromise] data', JSON.stringify(data, null, 2));
        throw new Error('Data Send Notification invalid ');
      }

      let notificationData = PushNotification.FormatDataSendNotification(data.title, data.body, data.type, data.extra);

      logger.info('Notification data:', logObj);
      logger.info(notificationData, logObj);

      let regTokens = [];
      regTokens.push(to);

      let message = new gcm.Message({
        data: { data: notificationData },
        //collapseKey: 'onehealth',
        priority: 'high',
        'content-available': 1
      });
      console.log('Noty==============================================');
      Helper.ConsoleLog(JSON.stringify(message));
      logger.info('Notification before send:', logObj);
      logger.info(JSON.stringify(message), logObj);
      // Check exist token and save into notificaiton
      const fetchFirebase = await FirebaseModel.FindByTokenPromise(to);
      if (fetchFirebase.length == 0) {
        console.log('token not found !!!');
        logger.error('token not found ', logObj);
        throw new Error('token not found');
      }
      let firebaseInfo = fetchFirebase[0];
      let sendNoti = true;
      try {
        await UseNotificationOnSocialPromise(firebaseInfo.user.token, firebaseInfo.user._id, data, 'default', {
          firebaseToken: to
        });
      } catch (error) {
        console.error('[SendNotificationWithPromise_UseNotificationOnSocialPromise] Error', error);
      }
      return sendNoti;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      throw new Error(ex);
    }
  },
  SendNotiToUserId: async function(data, toUserId) {
    if (!data) {
      console.log('[SendNotiToUserId] data', JSON.stringify(data, null, 2));
      throw new Error('Data Send Notification invalid ');
    }
    // Check exist token and save into notificaiton
    const fetchFirebase = await FirebaseModel.FindByUserIdPromise(toUserId);
    if (fetchFirebase.length == 0) {
      console.log('token not found !!!');
      logger.error('token not found ', logObj);
      throw new Error('token not found');
    }
    let firebaseInfo = fetchFirebase[0];
    return await UseNotificationOnSocialPromise(firebaseInfo.user.token, firebaseInfo.user._id, data, 'default', {
      firebaseToken: firebaseInfo.user.token
    });
  }
};

module.exports = PushNotification;
