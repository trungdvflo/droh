/**
 * Created by Admin on 5/19/2017.
 */
/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var promotionCodeModel = require('../models/promotion_code');
var firebaseModel = require('../models/firebase_token')
var accountModel = require('../models/account');
var Transaction = require('../helper/transaction');
var PushNotification = require('../helper/push_notification')
var userModel = require('../models/user');
var logController = {
    funcName : "",
    fileName : "promotion_code",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}
var Config = require("../config/config.json")

// Service
var ReferenceCodeService = require("../service/reference_code")

var PromotionCodeController = {
    GetAll: function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Rate Controller", req.headers, req.body);
        try{
            var options = {}
            promotionCodeModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    CashInByPromotionCode : function (req,res) {
        logController.funcName = "CashInByPromotionCode";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashInByPromotionCode!!!",logObj);
        Helper.ConsoleLog("CashInByPromotionCode - Promotion Code Controller", req.headers, req.body)
        try{
            console.log("Config enable point !!! ",Config.enable_cash_point);
            var body = Helper.RequestFormatBody(req);
            var cash = body.one_health_msg.cash;
            var valid = Validator.ValidCashPromotionCode(cash);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }
            var ref_ip  = cash.ip;
            var ref_imei = cash.imei;
            // Check User
            userModel.GetOneByID(cash.user.id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U003","User id invalid"));
                    return;
                }

                var userInfo = result[0];
                accountModel.FindOneByUserID(cash.user.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                        return;
                    }
                    var accountInfo = result[0];
                    if( cash.promotion_code &&  cash.promotion_code.code){
                        cash.promotion_code.code =  cash.promotion_code.code.toString().toLowerCase()
                    }
                    var condition = {
                        code : cash.promotion_code.code,
                        users : { $ne : cash.user.id }
                    }

                    promotionCodeModel.FindByOption(condition,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                   /*     if(result.length == 0){
                            Helper.ResponseFormat(res,false,{},Error.GetError("PC001","Promotion code invalid"));
                            return;
                        }*/

                        if (result.length > 0){
                            var currentDate = Helper.GetCurrentDate();
                            var promotionInfo = result[0];

                            if (currentDate >  promotionInfo.expired_time ){
                                Helper.ResponseFormat(res,false,{},Error.GetError("PC002","Promotion code expired"));
                                return;
                            }

                            if(promotionInfo.status == 2){
                                Helper.ResponseFormat(res,false,{},Error.GetError("PC003","Promotion code deactive."));
                                return
                            }

                            if(promotionInfo.limit <= promotionInfo.users.length){
                                Helper.ResponseFormat(res,false,{},Error.GetError("PC004","Promotion code limited."));
                                return
                            }

                            if (promotionInfo.once_work && promotionInfo.once_work == 1){
                                var optionCheckCodeOnceWork = {
                                    user :  cash.user.id,
                                    once_work : 1
                                }

                                promotionCodeModel.GetList(function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                    if(result.length > 0){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("PC004","Promotion code limited."));
                                        return
                                    }

                                    promotionCodeModel.PushUserByID(promotionInfo._id,cash.user.id,function (err,result) {
                                        if(err){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }

                                        Helper.ConsoleLog(result)
                                        if (result.nModified > 0){
                                            if (!Config.enable_cash_point){
                                                var cash_in = {
                                                    cash : {
                                                        type : 6,
                                                        promotion_code : promotionInfo.code
                                                    },
                                                    value : promotionInfo.credit
                                                }
    
                                                var tran_id = (new Date).getTime();
                                                Transaction.CashInOut(accountInfo._id,cash_in,"in",tran_id,1,function (err,result){
                                                    if(err){
                                                        Helper.ConsoleLog("Cash In fail !!!");
                                                        Helper.ConsoleLog(err);
                                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                        return;
                                                    }
    
                                                    Helper.ConsoleLog(result);
                                                    if (!result){
                                                        Helper.ResponseFormat(res,false,Error.GetError("T002","Transaction fail."));
                                                        Helper.ConsoleLog("Cash In fail please check data !!!");
                                                        return;
                                                    }
    
                                                    Helper.ResponseFormat(res,true,{});
    
    
                                                    firebaseModel.FindOneByUser(cash.user.id,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog("User have not firebase token");
                                                            return
                                                        }
    
                                                        if (result.length == 0){
                                                            return;
                                                        }
    
                                                        var data = {
                                                            title : "Bạn nạp tiền thành công",
                                                            body :"Bạn đã nạp thành công " + promotionInfo.credit + " thông qua mã khuyến mãi"
                                                        }
    
                                                        if (nconf.get('notification_message')){
                                                            var notification_message = nconf.get('notification_message')
                                                            if (notification_message.cash_promotion_code){
                                                                var notification_data = notification_message.cash_promotion_code
                                                                data.title = notification_data.title
                                                                data.body = notification_data.body.replace("@value@", promotionInfo.credit)
                                                            }
    
                                                        }
                                                        data.type = 7 //
                                                        data.extra = { credit : promotionInfo.credit }
                                                        data.os = result[0].os;
                                                        Helper.ConsoleLog(JSON.stringify(data));
                                                        PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                            if(err){
                                                                Helper.ConsoleLog(err);
                                                                logger.error(err,logObj);
                                                                return;
                                                            }
    
                                                            Helper.ConsoleLog(result);
                                                        })
                                                    })
    
                                                })
                                            }else{
                                                var point = accountInfo.point || 0;
                                                point = point + promotionInfo.credit;
                                                accountModel.UpdateByID({_id : accountInfo._id }, { point : point  },function(err,result){
                                                    if(err){
                                                        Helper.ConsoleLog("Cash Point fail !!!");
                                                        Helper.ConsoleLog(err);
                                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                        return;
                                                    }

                                                    Helper.ResponseFormat(res,true,{});
    
                                                    firebaseModel.FindOneByUser(accountInfo.user._id,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog("User have not firebase token");
                                                            return
                                                        }
    
                                                        if (result.length == 0){
                                                            return;
                                                        }
    
                                                        var data = {
                                                            title : "Bạn nạp tiền thành công",
                                                            body :"Bạn đã nạp thành công " + promotionInfo.credit + " thông qua mã khuyến mãi"
                                                        }
    
                                                        if (nconf.get('notification_message')){
                                                            var notification_message = nconf.get('notification_message')
                                                            if (notification_message.cash_promotion_code){
                                                                var notification_data = notification_message.cash_promotion_code
                                                                data.title = notification_data.title
                                                                data.body = notification_data.body.replace("@value@", promotionInfo.credit)
                                                            }
    
                                                        }
                                                        data.type = 7 //
                                                        data.extra = { credit : promotionInfo.credit }
                                                        data.os = result[0].os;
                                                        Helper.ConsoleLog(JSON.stringify(data));
                                                        PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                            if(err){
                                                                Helper.ConsoleLog(err);
                                                                logger.error(err,logObj);
                                                                return;
                                                            }
    
                                                            Helper.ConsoleLog(result);
                                                        })
                                                    })
                                                        
                                                })
                                            }
                                         
                                        }else{
                                            Helper.ResponseFormat(res,false,{},Error.GetError("PC004","Promotion code limited."));
                                        }

                                        if(promotionInfo.other_action &&  Object.keys(promotionInfo.other_action ).length === 0){
                                            var special_function = {}
                                            if (promotionInfo.other_action.free_video_call && promotionInfo.other_action.free_video_call.start_time && promotionInfo.other_action.free_video_call.end_time){
                                                special_function.free_video_call =  JSON.parse(JSON.stringify(promotionInfo.other_action.free_video_call))
                                                special_function.free_video_call.code = promotionInfo.code;
                                            }

                                            if (promotionInfo.other_action.free_chat && promotionInfo.other_action.free_chat.start_time && promotionInfo.other_action.free_chat.end_time){
                                                special_function.free_chat = JSON.parse(JSON.stringify(promotionInfo.other_action.free_chat))
                                                special_function.free_chat.code = promotionInfo.code;
                                            }

                                            // Update user
                                            userModel.UpdateByID(cash.user.id,{ special_function : special_function  },function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return;
                                                }

                                                Helper.ConsoleLog("Update special function success !!!");
                                                logger.info("Update special function success !!!",logObj);
                                            })
                                        }


                                    })

                                },optionCheckCodeOnceWork)
                            }else{
                                promotionCodeModel.PushUserByID(promotionInfo._id,cash.user.id,function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                    Helper.ConsoleLog(result)


                                    if (result.nModified > 0){
                                        if (!Config.enable_cash_point){
                                            var cash_in = {
                                                cash : {
                                                    type : 6,
                                                    promotion_code : promotionInfo.code
                                                },
                                                value : promotionInfo.credit
                                            }

                                            var tran_id = (new Date).getTime();
                                            Transaction.CashInOut(accountInfo._id,cash_in,"in",tran_id,1,function (err,result){
                                                if(err){
                                                    Helper.ConsoleLog("Cash In fail !!!");
                                                    Helper.ConsoleLog(err);
                                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                    return;
                                                }

                                                Helper.ConsoleLog(result);
                                                if (!result){
                                                    Helper.ResponseFormat(res,false,Error.GetError("T002","Transaction fail."));
                                                    Helper.ConsoleLog("Cash In fail please check data !!!");
                                                    return;
                                                }

                                                Helper.ResponseFormat(res,true,{});


                                                firebaseModel.FindOneByUser(cash.user.id,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog("User have not firebase token");
                                                        return
                                                    }

                                                    if (result.length == 0){
                                                        return;
                                                    }

                                                    var data = {
                                                        title : "Bạn nạp tiền thành công",
                                                        body :"Bạn đã nạp thành công " + promotionInfo.credit + " thông qua mã khuyến mãi"
                                                    }

                                                    if (nconf.get('notification_message')){
                                                        var notification_message = nconf.get('notification_message')
                                                        if (notification_message.cash_promotion_code){
                                                            var notification_data = notification_message.cash_promotion_code
                                                            data.title = notification_data.title
                                                            data.body = notification_data.body.replace("@value@", promotionInfo.credit)
                                                        }

                                                    }
                                                    data.type = 7 //
                                                    data.extra = { credit : promotionInfo.credit }
                                                    data.os = result[0].os;
                                                    Helper.ConsoleLog(JSON.stringify(data));
                                                    PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog(err);
                                                            logger.error(err,logObj);
                                                            return;
                                                        }

                                                        Helper.ConsoleLog(result);
                                                    })
                                                })

                                            })
                                        }else{
                                            var point = accountInfo.point || 0;
                                            point = point + promotionInfo.credit;
                                            accountModel.UpdateByID({_id : accountInfo._id },{ point : point  },function(err,result){
                                                if(err){
                                                    Helper.ConsoleLog("Cash Point fail !!!");
                                                    Helper.ConsoleLog(err);
                                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                    return;
                                                }

                                                Helper.ResponseFormat(res,true,{});


                                                firebaseModel.FindOneByUser(accountInfo.user._id,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog("User have not firebase token");
                                                        return
                                                    }

                                                    if (result.length == 0){
                                                        return;
                                                    }

                                                    var data = {
                                                        title : "Bạn nạp tiền thành công",
                                                        body :"Bạn đã nạp thành công " + promotionInfo.credit + " thông qua mã khuyến mãi"
                                                    }

                                                    if (nconf.get('notification_message')){
                                                        var notification_message = nconf.get('notification_message')
                                                        if (notification_message.cash_promotion_code){
                                                            var notification_data = notification_message.cash_promotion_code
                                                            data.title = notification_data.title
                                                            data.body = notification_data.body.replace("@value@", promotionInfo.credit)
                                                        }

                                                    }
                                                    data.type = 7 //
                                                    data.extra = { credit : promotionInfo.credit }
                                                    data.os = result[0].os;
                                                    Helper.ConsoleLog(JSON.stringify(data));
                                                    PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog(err);
                                                            logger.error(err,logObj);
                                                            return;
                                                        }

                                                        Helper.ConsoleLog(result);
                                                    })
                                                })
                                            })
                                        }
                                    }else{
                                        Helper.ResponseFormat(res,false,{},Error.GetError("PC004","Promotion code limited."));
                                    }

                                    if(promotionInfo.other_action){
                                        var special_function = {}
                                        Helper.ConsoleLog("promotionInfo.code")
                                        Helper.ConsoleLog(promotionInfo.code)
                                        if (promotionInfo.other_action.free_video_call && promotionInfo.other_action.free_video_call.start_time && promotionInfo.other_action.free_video_call.end_time){
                                            special_function.free_video_call = JSON.parse(JSON.stringify(promotionInfo.other_action.free_video_call)) ;
                                            special_function.free_video_call["code"] = promotionInfo.code;
                                        }

                                        if (promotionInfo.other_action.free_chat && promotionInfo.other_action.free_chat.start_time && promotionInfo.other_action.free_chat.end_time){
                                            special_function.free_chat =   JSON.parse(JSON.stringify(promotionInfo.other_action.free_chat)) ;
                                            special_function.free_chat["code"] = promotionInfo.code;
                                        }

                                        // Update user
                                        userModel.UpdateByID(cash.user.id,{ special_function : special_function  },function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                logger.error(err,logObj);
                                                return;
                                            }

                                            Helper.ConsoleLog("Update special function success !!!");
                                            logger.info("Update special function success !!!",logObj);
                                        })
                                    }
                                })
                            }
                            // 6 : promotion code
                            // Find Ref if exist
                            if(!userInfo.ref_code){
                                ReferenceCodeService.GetByRefCode(cash.promotion_code.code,function (err,result) {
                                    if(err){
                                        return;
                                    }

                                    if(!result){
                                        Helper.ConsoleLog(Error.GetError("REF002","code invalid"));
                                        Helper.ConsoleLog(result);
                                        logger.error(Error.GetError("REF002","code invalid"),logObj)
                                        return;
                                    }

                                    if(!result.data || !result.data.telephone){
                                        Helper.ConsoleLog(result);
                                        Helper.ResponseFormat(res,false,{},Error.GetError("REF002","code invalid"));
                                        return;
                                    }
    
                                    ReferenceCodeService.PostToDrFitness(cash.promotion_code.code,userInfo,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        try{
                                            result = JSON.parse(result);
                                        }catch(ex){
                                            console.log("error parste data")
                                        }
                                        
                                        Helper.ConsoleLog(result.status)
                                        if ( result && result.status && result.status == 'ok'){
                                            Helper.ConsoleLog("Post to drfitness success!!!");
                                            logger.error("Post to drfitness success!!!",logObj)
                                            userModel.UpdateByOption({ _id : userInfo._id },{ 
                                                    $set :{
                                                        ref_code : cash.promotion_code.code.toString(),
                                                        ref_ip : ref_ip,
                                                        ref_imei : ref_imei
                                                    }
                                                },function (err,result) {
                                                if(err){
                                                    return;
                                                }

                                            })
                                        }else{
                                            Helper.ConsoleLog(result);
                                            logger.error(result,logObj)
                                        }

                                    })
                                })
                            }

                        }else{
                            if(userInfo.ref_code){
                                Helper.ResponseFormat(res,false,{},Error.GetError("REF002","code invalid"));
                                return;
                            }

                            ReferenceCodeService.GetByRefCode(cash.promotion_code.code,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("REF002","code invalid"));
                                    return;
                                }

                                if(!result){
                                    Helper.ConsoleLog(result);
                                    Helper.ResponseFormat(res,false,{},Error.GetError("REF002","code invalid"));
                                    return;
                                }

                                //result = JSON.parse(result)
                                if(!result.data || !result.data.telephone){
                                    Helper.ConsoleLog(result);
                                    Helper.ResponseFormat(res,false,{},Error.GetError("REF002","code invalid"));
                                    return;
                                }

                                ReferenceCodeService.PostToDrFitness(cash.promotion_code.code,userInfo,function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                    if ( result ){
                                        result = JSON.parse(result);
                                        Helper.ConsoleLog(result.status)
                                        if (result && result.status && result.status == 'ok'){
                                            Helper.ResponseFormat(res,true,{});
                                            // Update ref code
                                            userModel.UpdateByOption({ _id : userInfo._id },{ $set : { 
                                                ref_code : cash.promotion_code.code.toString(),
                                                ref_ip : ref_ip,
                                                ref_imei : ref_imei
                                            } },function (err,result) {
                                                if(err){
                                                    return;
                                                }
                                            })
                                        }else{
                                            logger.error(result,logObj);
                                            Helper.ConsoleLog(result);
                                            Helper.ResponseFormat(res,false,{});
                                        }
                                    }else{
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                })
                            })
                        }
                    })
                })

            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    }
}

module.exports = PromotionCodeController;