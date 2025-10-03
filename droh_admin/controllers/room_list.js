/**
 * Created by Admin on 4/19/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var mongoose = require('mongoose');
var RoomModel = require('../models/room-list');
var PaymentHisModel = require('../models/payment_his');
var UserModel = require("../models/user");
var AccountModel = require("../models/account");
var Transaction = require('../helper/transaction');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "room_list",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var RoomController =  {
    CloseRoom : function (req,res) {
        logController.funcName = "CloseRoom";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CloseRoom!!!",logObj);
        Helper.ConsoleLog("CloseRoom - Room Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var user = body.one_health_msg.user;
            var room = body.one_health_msg.room;

            if (!user || !user.id ||  !room){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if (!Validator.isMongoID(user.id )){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            UserModel.GetOneByID(user.id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0 ){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U003", "user is invalid"));
                    return;
                }

                if (result[0].type != 2 ){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U020", "doctor is not existed"));
                    return;
                }

                var doctor = result[0]
                RoomModel.FindRoomByRoomNum(room,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if (result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("R003","room invalid"));
                        return;
                    }

                    if (doctor._id.toString() != result[0].from._id.toString() && doctor._id.toString() != result[0].to._id.toString()){
                        Helper.ResponseFormat(res,false,{},Error.GetError("R003","room invalid"));
                        return;
                    }

                    var roomInfo = result[0];
                    RoomModel.UpdateByID(result[0]._id,{ status : 2 },function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }


                        RoomModel.UpdateLastMesageTimeByRoomID(roomInfo._id,function (err,result) {
                            if(err){
                                Helper.ConsoleLog("Update room time fail")
                                return;
                            }

                            Helper.ConsoleLog("Update room time success");
                        })

                        AccountModel.FindOneByUserID(doctor._id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if(result.length ==0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("A006","doctor not have account"));
                                return;
                            }

                            // Quy doi tien qua credit  vd 1000 = 1 credit
                            // Cash in : 3 chat
                            var creditCast = cash_info.chat.cash_in;
                            var cash_in = {
                                cash : {
                                    type : 3,
                                    room_chat :mongoose.Types.ObjectId(roomInfo._id)
                                },
                                value : creditCast //
                            }

                            var tran_id = (new Date).getTime();
                            Helper.ConsoleLog(cash_in);
                            Transaction.CashInOut(result[0]._id,cash_in,"in",tran_id,1,function (err,result){
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    Helper.ConsoleLog("Cash in fail !!!");
                                    Helper.ConsoleLog(err);
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                if (!result){
                                    Helper.ConsoleLog("Cash in fail please check data !!!");
                                    Helper.ResponseFormat(res,false,Error.GetError("T002","Transaction fail."));
                                    return;
                                }
                                Helper.ConsoleLog("Cash in success !!!");
                                Helper.ResponseFormat(res,true,{});
                            })
                        })

                    })
                })
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetAll :  function (req,res) {
        RoomModel.GetAll(function (err,result) {
            if(err){
                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                return;
            }

            Helper.ResponseFormat(res,true,result);
        })
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Room Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            RoomModel.FindOneByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CheckUpdateMessenger : function (req,res) {
        logController.funcName = "CheckUpdateMessenger";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CheckUpdateMessenger!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidCheckUpdateMessenger(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            RoomModel.CheckLastMessageTime(data.user.id,data.last_message_time,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ConsoleLog(result);
                if(!result || result == 0){
                    Helper.ResponseFormat(res,true,{ new : 0 });
                    return;
                }

                Helper.ResponseFormat(res,true,{ new : 1,last_message_time : result[0].last_message_time });
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = RoomController;