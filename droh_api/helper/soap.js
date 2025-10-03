/**
 * Created by Admin on 3/14/2017.
 */
var soap = require('soap');
var nconf = require('nconf');

nconf.argv()
    .env()
    .file({ file:appRoot+ '/config/config.json' });

var smsActive = true;
var smsConf = nconf.get('sms');
if (smsConf){
    if (!smsConf.active || smsConf.active != 1){
        smsActive = false;
    }
}
var Helper = require('./helper');
var logger = require('./logger');
var request = require('request');
var decode = require('unescape');
// const transform = require('camaro');
var parser = require('xml2json');
var logSoap = {
    funcName : "",
    fileName : "soap",
    type : "soap"
}

const configFiBo = {
    url : 'https://center.fibosms.com/service.asmx/SendMaskedSMS',
    clientNo : 'CL1609260002',
    clientPass : 'u5S4GvjV74L3BKC5',
    senderName : 'DR.OH',
    phoneNumber : '',
    smsMessage : '',
    smsGUID : 0,
    serviceType : 0
}

const template = {
    SMS : {
        Code : '/string/SMS/Code',
        Message : '/string/SMS/Message',
        Time : '/string/SMS/Time'
    }
}
// Get from config
var urlSMS = 'http://bc.vht.com.vn:8440/vht/services/sms?wsdl';
var SMSinfo = {
    url : 'http://bc.vht.com.vn:8440/vht/services/sms?wsdl',
    code :  "OneHealth!@2o14",
    account : "OneHealth",
    from : "OneHealth"
}

var args =
    [{  
        "code" : "OneHealth!@2o14",
        "account" : "OneHealth",
        "phone" : "0904531347",
        "from" : "OneHealth",
        "sms" : "123456",
        "message" : "hello"
    }]
//var URL_SMS = "https://sms.vht.com.vn/alphasms/json"; 
var URL_SMS = "http://sms3.vht.com.vn/ccsms/Sms/SMSService.svc/ccsms/json"
var SoapHelper= {
    SendSMS_BK : function (phone,sms,callback) {
        try{
            logSoap.funcName = "SendSMS";
            var logObj = Helper.NewObjLogType(logSoap);
            logger.info("call SendSMS!!!",logObj);

            Helper.ConsoleLogValue("SendSMS - Soap Helper","phone",phone)
            var message = "Doctor App";
            //Valid info
            if (!phone ){
                Helper.HandleError("SendSMS","Phone invalid!","Soap - Helper",true,phone,"phone");
                callback("Phone invalid!",null);
                return;
            }

            if (!sms ){
                Helper.HandleError("SendSMS","Sms invalid!","Soap - Helper",true,sms,"sms");
                callback("Sms invalid!",null);
                return;
            }

            if (sms && sms.indexOf('Verify code:') > -1)
                    sms = sms.replace('Verify code:','DrOH ma xac nhan:');

            var param =
                [{
                    "code" : SMSinfo.code,
                    "account" : SMSinfo.account,
                    "phone" : phone,
                    "from" : SMSinfo.from,
                    "sms" : sms,
                    "message" : message
                }]
            Helper.ConsoleLog(SMSinfo.url)
            if (!smsActive){
                Helper.ConsoleLog("Deactive sms");
                callback(null,true);
                Helper.ConsoleLog(param);
                return;
            }
            soap.createClient(SMSinfo.url, function(err, client) {
                if (err){
                    Helper.HandleError("SendSMS",err,"Soap - Helper",true,sms,"sms");
                    callback(err,null);
                    return;
                }

                
                Helper.ConsoleLog(param);
                client.sendSms(param, function(err, result) {
                    if(err){
                        Helper.HandleError("SendSMS",err,"Soap - Helper",true,sms,"sms");
                        callback(err,null);
                        return
                    }
                    logger.info(result,logObj);
                    Helper.ConsoleLog(result);
                  //  Helper.HandleError("SendSMS",result,"Soap - Helper",true,sms,"sms");
                    callback(null,true);
                });
            });
        }catch (ex){
            callback(ex,null);
            Helper.HandleError("SendSMS",ex,"Soap Helper",false);
            logger.error(ex,logObj)
        }
    },
    SendSMSPromise : function(phone,sms,notSend){
        return new Promise((resolve,reject)=>{
            try{
                var message = "Doctor App";
                //Valid info
                if (!phone ){
                    reject("Phone invalid!");
                    return;
                }
    
                if (!sms ){
                    reject("SMS invalid!");
                    return;
                }
    
   
                var param =
                    [{
                        "code" : SMSinfo.code,
                        "account" : SMSinfo.account,
                        "phone" : phone,
                        "from" : SMSinfo.from,
                        "sms" : sms,
                        "message" : message
                    }]

                soap.createClient(SMSinfo.url, function(err, client) {
                    if (err){
                        reject(err);
                        return
                    }
    
                    
                    console.log(param);
                    client.sendSms(param, function(err, result) {
                        if(err){
                            reject(err);
                            return;
                        }

                    
                        console.log(result)
                        resolve(result);
                    });
                });
            }catch (ex){
                reject(ex);
            }
        })
    },
    SendSMSPromiseV2 : async function(phone,sms,notSend){
        return new Promise((resolve,reject)=>{
            try{
                if (sms.indexOf('Cam on ban da quan tam DrOH ma xac nhan cua ban') == -1)
                    return resolve({ return : 99 })

                var data = {
                    "submission": {
                      "api_key": "OneHealth",
                      "api_secret": "QBxJG4lTIXsNhDYo3a0f",
                      "sms": [
                        {
                          "id": "0",
                          "brandname": "901800020",
                          "text": sms,
                          "to": phone
                        }
                      ]
                    }
                  }
    
                var opt = {
                    url : URL_SMS,
                    method : "POST",
                    body : data,
                    json : true
                }

                Helper.RequestPromise(opt).then(suc => {
                    //resolve(suc);
                    console.log(suc)
                    if (suc)
                        suc = JSON.parse(JSON.stringify(suc));
                    if (suc && suc.response && suc.response.submission && suc.response.submission.sms){
                        if(suc.response.submission.sms[0].status && suc.response.submission.sms[0].status == "0")
                            resolve({ return : 1 })
                        else 
                            resolve({ return : suc.response.submission.sms[0].status })
                    }else 
                        resolve({ return : -1})
                } ).catch(err =>{
                    reject(err);
                })
                // request({
                //     url : URL_SMS,
                //     method : "POST",
                //     body : data,
                //     json : true
                // },function (error, response, body){
                //     if (error)
                //         return reject(error);
                    
                //     if (body)
                //         console.log("body ==", JSON.stringify(body));
                //     else 
                //         console.log("SMS no response")
                        
                //     resolve(body);
                // })
            }catch(ex){
                console.error(ex);
                reject(ex)
            }
        })
    },
    SendSMS : function(phone,sms,callback){
        try{
            if (sms && sms.indexOf('Verify code:') > -1)
                sms = sms.replace('Verify code:','');
            // var data = {
            //     submission: {
            //       api_key: "d4a809fa",
            //       api_secret: "f31ef4fc",
            //       sms: [
            //         {
            //           text: {
            //             sms_template_code: "23248",
            //             param1: "DrOH xin chao Quy Khach. Ma so cua Quy khach la ",
            //             param2: sms
            //           },
            //           brandname : "0901800086",
            //           to: phone
            //         }
            //       ]
            //     }
            // }

            var data = {
                "submission": {
                  "api_key": "OneHealth",
                  "api_secret": "QBxJG4lTIXsNhDYo3a0f",
                  "sms": [
                    {
                      "id": "0",
                      "brandname": "901800020",
                      "text": sms,
                      "to": phone
                    }
                  ]
                }
              }

            request({
                url : URL_SMS,
                method : "POST",
                body : data,
                json : true
            },function (error, response, body){
                if (error)
                    return callback(error);
                
                if (body)
                    console.log("body ==", JSON.stringify(body));
                else 
                    console.log("SMS no response")
                    
                callback(null,body)
            })
        }catch(ex){
            console.error(ex);
            callback(ex,null);
        }
    },
    SendSMSFIBO: async function(phone, sms) {
        try{
            var params = {
                clientNo : configFiBo.clientNo,
                clientPass : configFiBo.clientPass,
                senderName : configFiBo.senderName,
                phoneNumber : phone.trim(),
                smsMessage : sms,
                smsGUID : 0,
                serviceType : 0
            }
            
            console.log('SendSMS ', params)
            var resp = await Helper.RequestPromise({
                url : configFiBo.url,
                method : 'GET',
                qs : params,
                timeout: 30000
            })
            console.log('strDecode ',resp);
            var strDecode = decode(resp);
            var str = parser.toJson( strDecode);
            console.log("to json -> %s", str);
            //logger.info('SendSMS decode resp', str);
            if (str && typeof str == 'string'){
                str = JSON.parse(str);
            }else {
                return false;
            }

            var result = str  || null;
            return result;
        }catch(ex){
            console.error(ex);
            return false;
        }
    }
}
module.exports = SoapHelper;