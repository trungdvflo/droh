var Helper = require('../helper/helper');
var Error = require('../helper/error');
var SMSService = require('../service/sms'); 
var TermOfServiceModel = require('../models/terms_of_service');
var VerifySMSModel = require('../models/verify_code');
var UserModel = require('../models/user');
var randomstring = require('randomstring');
var SoapHelper = require('../helper/soap');
var templateSMS = require('../templateSMS');
var listPhoneConvert = require('../convert_phone_number')
var logger = require('../helper/logger');
var VoiceOTPService = require('../service/voice_otp')
var logController = {
    funcName : "",
    fileName : "terms_of_service",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";

module.exports = {
    Submit : function(req,res){
        try{
            var body = Helper.RequestFormatBody(req);
            var header = req.headers;
            var data = body.one_health_msg || {};
            if(header.deviceid){
                data.deviceId = header.deviceid
            }

            if (!data.username || !data.deviceId){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
                return;
            }

            function CreateOTP(){
                var phone  = data.username;
                UserModel.Model.findOne({ $or :[
                    {
                        username : data.username
                    },
                    {
                        username2 : data.username
                    }
                ]}).then(function(userInfo){

                    // console.log("userInfo ?",userInfo);
                    // console.log("userInfo.wait_regis ",userInfo.wait_regis)
                    if(!userInfo || userInfo.wait_regis){
                        var phone2 = "";
                        for(var i=0;i < listPhoneConvert.length;i++){
                            if (phone.indexOf(listPhoneConvert[i].old) == 0){
                                phone2 = phone.replace(listPhoneConvert[i].old,listPhoneConvert[i].new_number);
                            }
                        }

                        CreateAndSendSMS(phone)
                        if (phone2 != ""){
                            CreateAndSendSMS(phone2)
                        }

                        function CreateAndSendSMS(phone){
                            var minAdd = 30//Add 30 min expire
                            var created_time = Helper.GetCurrentDate();
                            var timeStamp = created_time.getTime() + minAdd*60000;
                            var expire = new Date(timeStamp);
                            var pin_code =  randomstring.generate({
                                length: 5,
                                charset : 'numeric'
                            })
    
        
                            var verifyCode = {
                                phone : phone,
                                pin_code : pin_code,
                                expire : expire,
                                created_time : created_time
                            }
    
    
                            //var sms = templateSMS.OTP + pin_code;
                            //var sms = `Cam on ban da quan tam DrOH ma xac nhan cua ban la ${pin_code}. Vui long lien he sdt: 1900 1851. Cam on ban`
                            var sms = templateSMS.OTP.replace("{{OTP}}",pin_code);
                            VerifySMSModel.Model.create(verifyCode).then(function(result){
                                if(result){
                                    var duration = result.expire.getTime()/1000 - Helper.GetCurrentDate().getTime()/1000;
                                    duration = Math.round( duration )
                                    Helper.ConsoleLog( duration );
    
                                    var testNotSendSMS  = body.test;
                                    if (body.test){
                                        return;
                                    }
    
                                    console.log("HELLO TEST ===",data.voice_otp)
                                    if (data.voice_otp){
                                        sms = templateSMS.VOICE_OTP.replace("{{OTP}}",pin_code);
                                        VoiceOTPService.SendVoiceOTP(phone,sms)
                                    }else
                                        SMSService.SendSMS(phone,sms).then(result => { console.log(result); })
                                    
                                
                                    //SoapHelper.SendSMS(phone,sms,function (err,result) {});
                                }
                            }) 
                        }
                     
                    }else{
                        console.log("User is existed");
                    }
                })

            }

            TermOfServiceModel.Model.findOne({username : data.username}).then(function(result){
                if(result){
                    Helper.ResponseFormat(res,true,{ isExisted : true , created : false })
                    CreateOTP();
                    return;
                }

                TermOfServiceModel.Model.create(data).then(function(result){
                    Helper.ResponseFormat(res,true,{ isExisted : false ,created : true })
                    // Check if phone registed then not send pin
                    CreateOTP();
                   
                })
                .catch(function(err){
                    console.log(err);
                    throw err;
                })
            })
           .catch(function(err){
                logger.error(err);
                console.log(err);
                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                return;
            })            
        }catch(ex){
            console.log(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}