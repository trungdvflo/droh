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
var logSoap = {
    funcName : "",
    fileName : "soap",
    type : "soap"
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

var SoapHelper= {
    SendSMS : function (phone,sms,callback) {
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
    }
}
module.exports = SoapHelper;