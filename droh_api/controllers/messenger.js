/**
 * Created by Admin on 6/21/2017.
 */
var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var MessengerModel = require('../models/messenger');
var UserModel = require('../models/user');
var RoomModel = require('../models/room-list')
var logger = require('../helper/logger');
var nconf = require('nconf');
var fs = require('fs');
var logController = {
    funcName: "",
    fileName: "messenger",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
// load config
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var AIService = require('../service/ai_service')

var MessengerController = {
    GetAll: function (req, res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!", logObj);
        Helper.ConsoleLog("GetAll - Messenger Controller", req.headers, req.body)
        try {

        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindListRoomAndMessageByUserID: function (req, res) {
        logController.funcName = "FindListRoomAndMessageByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindListRoomAndMessageByUserID!!!", logObj);
        Helper.ConsoleLog("FindListRoomAndMessageByUserID - Messenger Controller", req.headers, req.body)
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var options = req.query || {};
            var valid = Validator.ValidFindListRoomAndMessageByUserID(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            if (!options.page)
                options.all = true;
            MessengerModel.FindListRoomAndMessageByUserID(data.user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result && result.length > 0) {
                    for (var i = 0; i < result.length; i++) {
                        if (data.user && data.user.id && result[i].sender && result[i].sender._id && data.user.id.toString() == result[i].sender._id.toString()) {
                            result[i].count_unread = 0;
                            result[i].status = 2;
                            //console.log("Find it");
                        }
                    }
                }

                Helper.ResponseFormat(res, true, result)
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindMessengerByRoomID: function (req, res) {
        logController.funcName = "FindMessengerByRoomID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindMessengerByRoomID!!!", logObj);
        Helper.ConsoleLog("FindMessengerByRoomID - Messenger Controller", req.headers, req.body)
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var query = req.query || {};
            var options = {}
            var valid = Validator.ValidFindMessengerByRoomID(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            if (query.page) {
                options.page = query.page;
            }

            // Check Update room Last Update
            MessengerModel.FindLastMessageByRoomID(data.room.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                console.log("Last message ", result);
                if (result && result.length > 0) {
                    if (result[0].status && result[0].status != 2) {
                        RoomModel.UpdateLastMesageTimeByRoomID(data.room.id, function (err, result) {
                            if (err) {
                                return;
                            }

                            Helper.ConsoleLog("Update Last Message Time Success");
                        })
                    }

                    console.log("result[0].receiver._id ", result[0].receiver);
                    //console.log("req user", req.user);
                    if (req.user) {
                        data.userID = data.userID || req.user._id.toString();
                    }
                    console.log("data userID", data.userID);
                    if (data.userID && result[0].receiver && data.userID == result[0].receiver) {
                        MessengerModel.UpdateIsReadByRoomID(result[0].room, function (err, result) {
                            if (err) {
                                console.log("error ", err);
                                return;
                            }

                            console.log("UpdateIsReadByRoomID result ", result);
                        })
                    }
                }



                /*MessengerModel.UpdateIsReadByRoomID(data.room.id,function (err,result) {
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
                })*/

                MessengerModel.FindMessengerByRoomID(data.room.id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res, true, result)
                }, options)
            })


        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    CountMessageUnReadByUserID: function (req, res) {
        logController.funcName = "CountMessageUnReadByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CountMessageUnReadByUserID!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if (!data || !data.user || !data.user.id) {
                Helper.ResponseFormat(req, false, {}, Error.GetError("001", "Request invalid format"));
                return
            }

            MessengerModel.CountMessageUnReadByID(data.user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    DeleteMessageByRoomID: function (req, res) {
        logController.funcName = "DeleteMessageByRoomID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteMessageByRoomID!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if (!data || !data.room || !data.room.id) {
                Helper.ResponseFormat(req, false, {}, Error.GetError("001", "Request invalid format"));
                return
            }



            MessengerModel.DeleteMessageByRoomID(data.room.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                RoomModel.UpdateByID(data.room.id, { deleted: 1, last_message_time: Helper.GetCurrentDate() }, async function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        return;
                    }

                    Helper.ConsoleLog(result);
                    // Check chat bot 
                    try {
                        var roomId = mongoose.Types.ObjectId(data.room.id)
                        var room = await RoomModel.Model.aggregate([
                            {
                                $match: { _id: roomId }
                            },
                            {
                                $lookup: {
                                    from: 'users',
                                    localField: 'to',
                                    foreignField: '_id',
                                    as: 'to'
                                }
                            },
                            {
                                $unwind: {
                                    path: "$to"
                                }
                            }
                        ])


                        console.log("room AI", room)
                        if (room && room.length > 0 && room[0].to.username == 'chatbot') {
                            // Clear session AI

                            AIService.RemoveSession({ room: room[0]._id }).then(suc => { }).catch(err => { })
                        }
                    } catch (ex2) {

                    }



                })

                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    DeleteMessageByRoomIDV2:async function (req, res) {
        logController.funcName = "DeleteMessageByRoomID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteMessageByRoomID!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            if (!data || !data.room || !data.room.id) {
                Helper.ResponseFormat(req, false, {}, Error.GetError("001", "Request invalid format"));
                return
            }

            // Check room exist 
            let roomId = mongoose.Types.ObjectId(data.room.id)
            var room = await RoomModel.Model.aggregate([
                {
                    $match: { _id: roomId }
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'to',
                        foreignField: '_id',
                        as: 'to'
                    }
                },
                {
                    $unwind: {
                        path: "$to"
                    }
                }
            ])

            if (!room || room.length == 0) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return
            }
            let isSuccess  = true;
            console.log("room AI", room)
            if (room[0].to.username == 'chatbot') {
                // Clear session AI
                isSuccess = false;
                isSuccess = await AIService.RemoveSession({ room: room[0]._id })
                if (!isSuccess){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                    return
                }
            } 


            let update = await RoomModel.Model.update({
                _id : data.room.id
            },{
                $set : { deleted: 1, last_message_time: new Date() } 
            })

            Helper.ResponseFormat(res, true, update)
            try{
                let mesUpdate = await MessengerModel.Model.update({
                    room : data.room.id
                },{
                    deleted: 1
                })
            }catch(ex1){
                console.error(ex1);
            }
         
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    }
}


module.exports = MessengerController;