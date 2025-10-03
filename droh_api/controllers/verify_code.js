/**
 * Created by Admin on 3/15/2017.
 */
var VerifyModel = require('../models/verify_code');
var SMSService = require('../service/sms');
var UserModel = require('../models/user')
var Helper = require('../helper/helper');
var randomstring = require('randomstring');
var SoapHelper = require('../helper/soap');
var logger = require('../helper/logger');
var Error = require('../helper/error');
var Validator = require('../helper/validator');
var templateSMS = require('../templateSMS');
const VoiceOTPService = require('../service/voice_otp')
var logControllerVerifyCode = {
    funcName: "",
    fileName: "verify_code",
    type: "Controller"
}
var logObj = "";

const applyVoucherFitness = require('../promotion_module/fitness/fitnessData');

var VerifyCode = {
    GetAll: function (req, res) {
        try {
            logControllerVerifyCode.funcName = "getAll";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call get all!!!", logObj);
            Helper.ConsoleLog("getAll - Verify Controller", req.headers, req.body)
            VerifyModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            });
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.HandleError("getAll", ex, "Verify_Code Controller", false);
            logger.error(ex, logObj)
        }
    },
    CheckVerifyCode: function (req, res) {
        try {
            logControllerVerifyCode.funcName = "CheckVerifyCode";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call CheckVerifyCode!!!", logObj);
            Helper.ConsoleLog("CheckVerifyCode - Verify_Code - Controller", req.headers, req.body);
            var body = Helper.RequestFormatBody(req);
            var verifyCode = body.one_health_msg.verify_code;
            var type = "";
            if (req.query.type) {
                type = req.query.type;
            }

            if (type) {
                type = type.toLowerCase();
            }

            var validVerifyCD = Validator.ValidVerifyCode(verifyCode);
            if (!validVerifyCD.status) {
                Helper.HandleError("CheckVerifyCode", "value null or undefined", "VerifyCode - Controller", true, verifyCode, "verifyCode");
                Helper.ResponseFormat(res, false, {}, validVerifyCD.error);
                return;
            }

            UserModel.CheckExistUserByUsername(verifyCode.phone, function (err, result) {

   
                if (err) {
                    Helper.ResponseFormat(res, false, {
                        verify: 1
                    }, Error.GetError("002", "problem with data"));
                    return;
                }



                if (type == "reset") {
                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {
                            verify: 1
                        }, Error.GetError("U003", "User is invalid"));
                        return;
                    }
                } else {
                    if (result.length > 0) {
                        Helper.ResponseFormat(res, false, {
                            verify: 1
                        }, Error.GetError("U004", "phone is resgisted"));
                        return;
                    }
                }

                var _userId = result._id;
                VerifyModel.CheckVerifyCode(verifyCode.phone, verifyCode.pin_code, async function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }
                    if (!result) {
                        Helper.ResponseFormat(res, false, {
                            verify: 0
                        }, Error.GetError("VC004", "pin code not found"));
                        return;
                    }
                 

                    Helper.ResponseFormat(res, true, {
                        verify: 1,
                        id: result._id
                    });
                });
                // if valid true then Create User With No Password.
                /* UserModel.CreateUserNoPassword(verifyCode.phone,function (err,result) {
                     if (err){
                         Helper.ResponseFormat(res,false,{ verify : 1 },Error.GetError("002","problem with data"));
                         return;
                     }

                    // Helper.ConsoleLog(result);
                     Helper.ResponseFormat(res,true,{ verify : 1,user : result });
                 })*/
            })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.HandleError("CheckVerifyCode", ex, "Verify_Code Controller", false);
            logger.error(ex, logObj)
        }
    },
    CheckVerifyResetPas: function (req, res) {
        logControllerVerifyCode.funcName = "CheckVerifyResetPas";
        logObj = Helper.NewObjLogType(logControllerVerifyCode);
        logger.info("call CheckVerifyResetPas!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var verifyCode = body.one_health_msg.verify_code;

            var validVerifyCD = Validator.ValidVerifyCode(verifyCode);
            if (!validVerifyCD.status) {
                Helper.HandleError("CheckVerifyCode", "value null or undefined", "VerifyCode - Controller", true, verifyCode, "verifyCode");
                Helper.ResponseFormat(res, false, {}, validVerifyCD.error);
                return;
            }

            UserModel.CheckExistUserByUsername(verifyCode.phone, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {
                        verify: 1
                    }, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {
                        verify: 1
                    }, Error.GetError("U003", "User is invalid"));
                    return;
                }

                VerifyModel.CheckVerifyCode(verifyCode.phone, verifyCode.pin_code, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }
                    if (!result) {
                        Helper.ResponseFormat(res, false, {
                            verify: 0
                        }, Error.GetError("VC004", "pin code not found"));
                        return;
                    }

                    Helper.ResponseFormat(res, true, {
                        verify: 1,
                        id: result._id
                    });
                });
            })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.HandleError("CheckVerifyResetPas", ex, "Verify_Code Controller", false);
            logger.error(ex, logObj)
        }
    },
    Create: function (req, res) {
        try {
            logControllerVerifyCode.funcName = "create";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call create!!!", logObj);
            var body = Helper.RequestFormatBody(req);
            var phone = body.one_health_msg.phone;
            var type = req.query.type;
            Helper.ConsoleLog("create - Verify_Code - Controller", req.headers, req.body);
            if (!Validator.isPhone(phone)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("VC002", "phone invalid"));
                return;
            }

            // Check if phone registed then not send pin
            UserModel.CheckExistUserByUsername(phone,async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length > 0) {
                    var userInfo = result[0];
                    if (type) {
                        if (type != result[0].type) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("U009", "User type invalid"));
                            return;
                        }
                    }

                    if (userInfo.status == 3) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("020", "User is blocked"));
                        return;
                    }

                    Helper.ResponseFormat(res, false, {}, Error.GetError("U004", "phone is resgisted"));
                    return;
                }


                var minAdd = 30 //Add 30 min expire
                var created_time = Helper.GetCurrentDate();
                var timeStamp = created_time.getTime() + minAdd * 60000;
                var expire = new Date(timeStamp);
                var pin_code = randomstring.generate({
                    length: 5,
                    charset: 'numeric'
                })

                var verifyCode = {
                    phone: phone,
                    pin_code: pin_code,
                    expire: expire,
                    created_time: created_time
                }

                var exist = await VerifyModel.Model.findOne({ phone : phone , status : 'wait_verify' , expire : { $gt : new Date() } })
                if (exist && exist._id)
                    verifyCode.first_time = false 

                VerifyModel.Create(verifyCode, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    var duration = result.expire.getTime() / 1000 - Helper.GetCurrentDate().getTime() / 1000;
                    duration = Math.round(duration)
                    Helper.ConsoleLog(duration);

                    Helper.ResponseFormat(res, true, {
                        phone: result.phone,
                        duration: duration,
                        id: result._id
                    });

                    //var sms = templateSMS.OTP + pin_code;

                    //var sms = `Cam on ban da quan tam DrOH ma xac nhan cua ban la ${pin_code}. Vui long lien he sdt: 1900 1851. Cam on ban`
                    //var sms = templateSMS.OTP.replace("{{OTP}}",pin_code);
              
                    var testNotSendSMS = body.test;
                    if (body.test) {
                        return;
                    }

                    if (body.one_health_msg.voice_otp){
                        var sms = templateSMS.VOICE_OTP.replace("{{OTP}}",pin_code);
                        VoiceOTPService.SendVoiceOTP(phone,sms)
                    }else
                        SMSService.SendSMS(phone, sms).then(result => {
                            console.log(result);
                        })
                    //SoapHelper.SendSMS(phone,sms,function (err,result) {});
                });


            });

        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.HandleError("create", ex, "Verify_Code Controller", false);
            logger.error(ex, logObj)
        }
    },
    CreatePinResetPas: function (req, res) {
        logControllerVerifyCode.funcName = "CreatePinIfResetPas";
        logObj = Helper.NewObjLogType(logControllerVerifyCode);
        logger.info("call CreatePinIfResetPas!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidSendPinResetPas(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            // Check user exist
            UserModel.CheckExistUserByUsername(data.user.phone,async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U010", "phone invalid"));
                    return;
                }

                var userInfo = result[0];

                if (userInfo.status == 3) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("020", "User is blocked"));
                    return;
                }

                if (userInfo.username != userInfo.username2) {
                    await SendOPT(userInfo.username);
                    await SendOPT(userInfo.username2)
                } else {
                    await SendOPT(userInfo.username);
                }

                Helper.ResponseFormat(res, true, {});

                async function SendOPT(phone) {
                    var minAdd = 30 //Add 30 min expire
                    var created_time = Helper.GetCurrentDate();
                    var timeStamp = created_time.getTime() + minAdd * 60000;
                    var expire = new Date(timeStamp);
                    var pin_code = randomstring.generate({
                        length: 5,
                        charset: 'numeric'
                    })

                    var verifyCode = {
                        phone: phone,
                        pin_code: pin_code,
                        expire: expire,
                        created_time: created_time
                    }
                    // Check exist OTP 
                    var exist = await VerifyModel.Model.findOne({ phone : phone , status : 'wait_verify' , expire : { $gt : new Date() } })
                    if (exist && exist._id)
                        verifyCode.first_time = false 
                    VerifyModel.Create(verifyCode, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        //var sms = templateSMS.OTP + pin_code;
                        //var sms = `Cam on ban da quan tam DrOH ma xac nhan cua ban la ${pin_code}. Vui long lien he sdt: 1900 1851. Cam on ban`
                        if (data.voice_otp){
                            var sms = templateSMS.VOICE_OTP.replace("{{OTP}}",pin_code);
                            VoiceOTPService.SendVoiceOTP(verifyCode.phone,sms)
                        }else{
                            var sms = templateSMS.OTP.replace("{{OTP}}",pin_code);
                            SMSService.SendSMS(verifyCode.phone, sms).then(result => {
                                console.log(result);
                            })
                        }
                    
                        //SoapHelper.SendSMS(userInfo.username,sms,function (err,result) {});
                    })
                }


            })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex)
        }
    },
    CheckVerifyCode: function (req, res) {
        try {
            logControllerVerifyCode.funcName = "CheckVerifyCode";
            logObj = Helper.NewObjLogType(logControllerVerifyCode);
            logger.info("call CheckVerifyCode!!!", logObj);
            Helper.ConsoleLog("CheckVerifyCode - Verify_Code - Controller", req.headers, req.body);
            var body = Helper.RequestFormatBody(req);
            var verifyCode = body.one_health_msg.verify_code;
            var type = "";
            if (req.query.type) {
                type = req.query.type;
            }

            if (type) {
                type = type.toLowerCase();
            }

            var validVerifyCD = Validator.ValidVerifyCode(verifyCode);
            if (!validVerifyCD.status) {
                Helper.HandleError("CheckVerifyCode", "value null or undefined", "VerifyCode - Controller", true, verifyCode, "verifyCode");
                Helper.ResponseFormat(res, false, {}, validVerifyCD.error);
                return;
            }

            UserModel.CheckExistUserByUsername(verifyCode.phone, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {
                        verify: 1
                    }, Error.GetError("002", "problem with data"));
                    return;
                }

                console.log("result == ", result)

                if (type == "reset") {
                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {
                            verify: 1
                        }, Error.GetError("U003", "User is invalid"));
                        return;
                    }
                } else {
                    if (result.length > 0 && !result[0].wait_regis) {
                        Helper.ResponseFormat(res, false, {
                            verify: 1
                        }, Error.GetError("U004", "phone is resgisted"));
                        return;
                    }
                }

                VerifyModel.CheckVerifyCode(verifyCode.phone, verifyCode.pin_code, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }
                    if (!result) {
                        Helper.ResponseFormat(res, false, {
                            verify: 0
                        }, Error.GetError("VC004", "pin code not found"));
                        return;
                    }

                    if (result.status == 'verified'){
                        Helper.ResponseFormat(res, false, {
                            verify: 0
                        }, Error.GetError("VC004", "pin code id used"));
                        return;
                    }

                    Helper.ResponseFormat(res, true, {
                        verify: 1,
                        id: result._id
                    });
                });
            })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.HandleError("CheckVerifyCode", ex, "Verify_Code Controller", false);
            logger.error(ex, logObj)
        }
    },
}

async function ChangeExpireOTP(){
    try{
        var result = VerifyModel.Model.update({ 
            status : 'wait_verify',
            expire : { $lt : new Date }
        },{ 
            $set : { status : 'expired' }
        },{
            multi : true
        })

        return result;
    }catch(ex){
        console.error(ex)
        return false
    }
}

async function CheckClickMulti(phone){
    try{
        var otps = await VerifyModel.Model.find({ 
            phone : phone,
            status : 'wait_verify',
            expire : { $le : new Date }
        }).sort({ created_time : -1 })

        if (otps && otps.length > 0){
            return true
        }

        return false;
    }catch(ex){
        console.error(ex);
        return false;
    }
}
// Auto set expire 

setInterval(async () => {
    // 5 min test
    // Just call when is master
    // Sync change draft to fail
    console.log("global.isMaster = ", global ? global.isMaster : false);
    if (global && global.isMaster)
        ChangeExpireOTP().then(suc => { console.log(suc) })
  }, 60 * 1000)

module.exports = VerifyCode;