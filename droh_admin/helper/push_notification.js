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
// Model
//var NotificationModel = require('../models/notification');
var FirebaseModel = require('../models/firebase_token');
// Config
var Config = require('../config/config.json');
var gcm = require('node-gcm');
var FCM = require('fcm').FCM;
var senderFCM = new FCM(serverApiKey);

var admin = require('firebase-admin');
// Set up the sender with your GCM/FCM API key (declare this once for multiple messages)
var sender = new gcm.Sender(serverApiKey);
var PushNotification = {
  FormatDataSendNotification: function(title, body, type, extra) {
    logHelper.funcName = 'FormatDataSendNofication';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call FormatDataSendNofication!!!', logObj);
    if (body.length > 255) {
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
      var dataNoti = data;
      var token = to;

      //console.log("dataNoti", dataNoti);
      var notificationData = PushNotification.FormatDataSendNotification(
        dataNoti.title,
        dataNoti.body,
        dataNoti.type,
        dataNoti.extra
      );
      /*   var message = {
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
      var regTokens = [];
      regTokens.push(token);

      var message = new gcm.Message({
        data: {
          data: notificationData
        },
        //collapseKey: 'onehealth',
        priority: 'high',
        'content-available': 1
      });

      var messageInfo = {
        title: notificationData.title,
        body: notificationData.body,
        sound: 'default'
      };

      //message.addNotification(messageInfo);

      //message.addNotification(messageInfo);

      //console.log("message : ==== ", JSON.stringify(message));

      FirebaseModel.FindByToken(to, function(err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length == 0) {
          //console.log("token not found !!!");
          logger.error('token not found ', logObj);
          callback('token not found');
          return;
        }
        var firebaseInfo = result[0];
        // Call SendNotification Social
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

            //console.log("result")
            //console.log(result);
            callback(null, result);
          }
        );

        /*var creator = result[0];
                var newNotification = {
                    creator: creator._id,
                    title: notificationData.title,
                    body: notificationData.body,
                    action: Helper.ReturnTypeExtraNotiToAction(data.type),
                    extra: data.extra,
                    status: 'new'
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
        
                        Helper.ConsoleLog("push notification success !!!");
        
                        Helper.ConsoleLog(result);
                        //Helper.ConsoleLog(result)
                        callback(null, result);
                        if(result && result.success){
                            NotificationModel.UpdateByID(notificaitonCreated._id,{ status : 'sent' },function(err,result){
                                if(err){
                                    console.log("error")
                                    return;
                                }
    
                                console.log("Update ID: %s sent success !!!",notificaitonCreated._id)
                            })
                        }
                        //console.log(dataNoti);
                        if (dataNoti.os && dataNoti.os.trim().toUpperCase() == "IOS") {
                            var messageInfo = {
                                title: notificationData.title,
                                body: notificationData.body,
                                sound: "default"
                            }
        
                            var message2 = new gcm.Message({
                                notification: messageInfo,
                                //priority: 'high',
                                "content-available": 1,
                                data: {
                                    data: notificationData
                                }
                            })
        
        
                            console.log("message2: ----- ", message2);
        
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
  PushListNotification: function(listToken, data, callback, options) {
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
          if (listToken[i].os && listToken[i].os.toString().toUpperCase() == 'IOS') {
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

      console.log(regTokens[0]);
      var testMessage = {
        to: regTokens[0],
        content_available: true,
        mutable_content: true,
        notification: {
          title: 'test !',
          body: 'Cat_and_rose.jpg',
          type: '1',
          extra: {}
        },
        data: {
          title: 'test !',
          body: 'Cat_and_rose.jpg',
          type: '1',
          extra: {}
        },
        priority: 'high'
      };

      /* senderFCM.send (testMessage,function(err,result){
                 console.log("FCM send");
                 if(err){
                     console.log(err);
                     return;
                 }
 
                 console.log(result);
                 callback(null,result)
             })
 
            
 
             senderFCM.send (testMessage,function(err,result){
                 console.log("FCM send");
                 if(err){
                     console.log(err);
                     return;
                 }
 
                 console.log(result);
                 //callback(null,result)
             })*/
      console.log('message');
      console.log(JSON.stringify(message));

      sender.send(message, { registrationTokens: regTokens }, function(err, result) {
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

          console.log('message2');
          console.log(JSON.stringify(message2));

          Helper.ConsoleLog('Send notifocation for ios');
          sender.send(message2, { registrationTokens: regTokenIOS }, function(err, result) {
            if (err) {
              Helper.ConsoleLog('push notification ios error !!');
              Helper.ConsoleLog(err);
              return;
            }

            Helper.ConsoleLog('push notification ios success !!');
            Helper.ConsoleLog(result);
          });
        }
      });
    } catch (ex) {
      callback(ex, null);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  UseNotificationOnSocial: function(token, toId, data, sound, callback) {
    logHelper.funcName = 'UseNotificationOnSocial';
    logObj = Helper.NewObjLogType(logHelper);
    logger.info('call UseNotificationOnSocial!!!', logObj);
    try {
      //console.log("UseNotificationOnSocial ==== ")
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

      var header = {
        oh_token: token,
        'content-type': 'application/json'
      };

      console.log('Request Noti Data ', { body, header });
      request(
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
            callback(error);
            return;
          }

          //console.log('body  ',body);
          logger.info(body, logObj);
          //console.log("response status ",response);
          if (body.error) {
            callback(body.error);
            return;
          }

          callback(null, body);
        }
      );
    } catch (ex) {
      callback(ex, null);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  SendNotificationWithPromise: function(data, to) {
    return new Promise(function(resolve, reject) {
      if (!data) {
        return reject(new Error('Data Send Notification invalid'));
      }
      // Check exist token and save into notificaiton
      return FirebaseModel.FindByToken(to, function(err, result) {
        if (err) {
          return reject(err);
        }
        if (result.length === 0) {
          return reject(new Error('token not found'));
        }
        var firebaseInfo = { ...result[0]._doc };
        var options = { firebaseToken: to };
        return PushNotification.UseNotificationOnSocial(
          firebaseInfo.user.token,
          firebaseInfo.user._id,
          data,
          'default',
          function(err, result) {
            if (err) {
              return reject(err);
            }
            resolve(result);
          },
          options
        );
      });
    });
  }
};

module.exports = PushNotification;
