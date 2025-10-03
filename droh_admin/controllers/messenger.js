/**
 * Created by Admin on 6/21/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var MessengerModel = require('../models/messenger');
var UserModel = require('../models/user');
var RoomModel = require('../models/room-list')
var logger = require('../helper/logger');
var nconf = require('nconf');
var fs = require('fs');
var logController = {
    funcName : "",
    fileName : "messenger",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
// load config
nconf.argv()
    .env()
    .file({ file: appRoot +'/config/config.json' });

var MessengerController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Messenger Controller", req.headers, req.body)
        try{

        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindListRoomAndMessageByUserID : function (req,res) {
        logController.funcName = "FindListRoomAndMessageByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindListRoomAndMessageByUserID!!!",logObj);
        Helper.ConsoleLog("FindListRoomAndMessageByUserID - Messenger Controller", req.headers, req.body)
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var options = {}
            var valid = Validator.ValidFindListRoomAndMessageByUserID(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }


            MessengerModel.FindListRoomAndMessageByUserID(data.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindMessengerByRoomID : function (req,res) {
        logController.funcName = "FindMessengerByRoomID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindMessengerByRoomID!!!",logObj);
        Helper.ConsoleLog("FindMessengerByRoomID - Messenger Controller", req.headers, req.body)
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var options = {}
            var valid = Validator.ValidFindMessengerByRoomID(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }


            // Check Update room Last Update
            MessengerModel.FindLastMessageByRoomID(data.room.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }


                if(result && result.length > 0 && result[0].status && result[0].status != 2){
                    RoomModel.UpdateLastMesageTimeByRoomID(data.room.id,function (err,result) {
                        if(err){
                            return;
                        }

                        Helper.ConsoleLog("Update Last Message Time Success");
                    })
                }


                MessengerModel.UpdateIsReadByRoomID(data.room.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    MessengerModel.FindMessengerByRoomID(data.room.id,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,result)
                    },options)
                })
            })


        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CountMessageUnReadByUserID : function (req,res) {
        logController.funcName = "CountMessageUnReadByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CountMessageUnReadByUserID!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!data || !data.user || !data.user.id){
                Helper.ResponseFormat(req,false,{}, Error.GetError("001" , "Request invalid format"));
                return
            }

            MessengerModel.CountMessageUnReadByID(data.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    DeleteMessageByRoomID : function (req,res) {
        logController.funcName = "DeleteMessageByRoomID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteMessageByRoomID!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if(!data || !data.room || !data.room.id){
                Helper.ResponseFormat(req,false,{}, Error.GetError("001" , "Request invalid format"));
                return
            }



            MessengerModel.DeleteMessageByRoomID(data.room.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                RoomModel.UpdateByID(data.room.id,{ status : -9,last_message_time : Helper.GetCurrentDate()},function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        return;
                    }

                    Helper.ConsoleLog(result);
                })

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = MessengerController;