/**
 * Created by Admin on 6/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "messenger",
    type : "model"
}
var logObj = "";
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({  file: appRoot + '/config/config.json' });

var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder'))
{
    separateFolder = nconf.get('separateFolder')
}

var url  = "localhost/";
var physical_path  = "C:"+separateFolder+"inetpub"+separateFolder +"wwwroot"+separateFolder;

if (imageConf){
    if (imageConf.url){
        url = imageConf.url;
    }

    if (imageConf.physical_path){
        physical_path = imageConf.physical_path
    }
}

var mongoose = require('mongoose');
try {
    var messengerModel = require('../schema/index')["messenger"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var Messenger = {
    Model : messengerModel,
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit;
                }
            }

            var query = messengerModel.find({ deleted : { $ne : 1 }})
            query.limit(limit).skip(offset).sort({ created_time : -1 })
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindByUser : function (user_id,callback,options) {
        logModel.funcName = "FindByUser";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByUser!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit;
                }
            }

            var query = messengerModel.find({ $or : [{ sender : user_id }, { receiver : user_id  }],deleted : { $ne : 1 } })
            query.limit(limit).skip(offset).sort({ created_time : -1 })
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindMessengerByRoomID : function (room_id,callback,options) {
        logModel.funcName = "FindMessengerByRoomID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindMessengerByRoomID!!!",logObj);
        try{
            var offset = 0;
            //limit = 1;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1) * limit;
                }
            }
            var feilds = ["username","first_name","last_name","avatar"]
            var query = messengerModel.find({ room : room_id, deleted : { $ne : 1 }})
            query.limit(limit).skip(offset).sort({ created_time : -1 })
            query.populate([
                {path : "sender",populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                }, select : feilds},
                {path : "receiver",populate: {
                    path: 'avatar',
                    model: 'image',
                    select : ["url"]
                }, select : feilds}
            ])
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err,logObj);
                    return;
                }

                for (var i =0;i < result.length;i++) {
                    if (result[i].sender && result[i].sender.avatar) {
                        if (result[i].sender.avatar.url.indexOf(url) == -1) {
                            result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        }
                    }

                    if (result[i].receiver && result[i].receiver.avatar) {
                        if (result[i].receiver.avatar.url.indexOf(url) == -1) {
                            result[i].receiver.avatar.url = url + result[i].receiver.avatar.url;
                        }
                    }
                }
                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindListRoomAndMessageByUserID : function(user_id,callback,options) {
        logModel.funcName = "FindListRoomAndMessageByUserID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindListRoomAndMessageByUserID!!!",logObj);
        try {           
            var limitRecords = typeof limit == "number" ? limit : 0;
            var offset = 0;
            var objID = mongoose.Types.ObjectId(user_id);
            options = options || {}

            limitRecords = options.limit ? parseInt(options.limit) : limitRecords;
            offset = (options.page && options.page > 1) ? (parseInt(options.page) - 1)*limitRecords : 0;
            limitRecords = options.all ? 1000 : limitRecords;
            console.log(" limitRecords ", limitRecords)
            messengerModel.aggregate([
                { $match: {  $or: [ { receiver : objID },{ sender : objID } ]  ,deleted : { $ne : 1 }  } },
                {
                    $group :
                        {
                            _id : "$room",
                            status : { $last : "$status" },
                            count_unread : { $sum : {
                                $cond : [ { $ne : ["$status",2] },1,0 ]
                            }
                            },
                            message : { $last : "$message" },
                            sender :{   $last : "$sender" },
                            to : { $last : { $cond : [ { $ne : [ "$receiver",objID] },"$receiver","$sender"]  } },
                            receiver :{ $last : "$receiver"  },
                            type : { $last : "$type" },
                            room : { $last : "$room"  },
                            created_time :{ $last : "$created_time"  }
                        }
                },
                {
                    $sort : { created_time : -1 }
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecords
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "sender",
                            foreignField: "_id",
                            as: "sender"
                        }
                },
                {
                    $unwind: { path: "$sender" , preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "receiver",
                            foreignField: "_id",
                            as: "receiver"
                        }
                },
                {
                    $unwind: { path: "$receiver" , preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "sender.avatar",
                            foreignField: "_id",
                            as: "sender.avatar"
                        }
                },
                {
                    $unwind: { path: "$sender.avatar" , preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "to",
                            foreignField: "_id",
                            as: "to"
                        }
                },
                {
                    $unwind: { path: "$to", preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "to.avatar",
                            foreignField: "_id",
                            as: "to.avatar"
                        }
                },
                {
                    $unwind: { path: "$to.avatar",preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "receiver.avatar",
                            foreignField: "_id",
                            as: "receiver.avatar"
                        }
                },
                {
                    $unwind: { path: "$receiver.avatar", preserveNullAndEmptyArrays : true}
                },
                {
                    $lookup:
                        {
                            from: "rooms-chat",
                            localField: "room",
                            foreignField: "_id",
                            as: "room"
                        }
                },
                {
                    $unwind: { path: "$room", preserveNullAndEmptyArrays : true}
                },
                {
                    $project : {
                        "room._id" : 1,
                        "to._id" : 1,
                        "to.type" : 1,
                        "to.doctor_profile" : 1,
                        "to.username" : 1,
                        "to.last_name" : 1,
                        "to.first_name" : 1,
                        "to.avatar.url" : 1,
                        "room.last_message_time" : 1,
                        "room.room" : 1,
                        "room.status" : 1,
                        "message" : 1,
                        "type" : 1,
                        "created_time" : 1,
                        "sender._id" : 1,
                        "sender.username" : 1,
                        "sender.first_name" : 1,
                        "sender.last_name" : 1,
                        "sender.avatar.url" : 1,
                        "receiver._id" : 1,
                        "receiver.username" : 1,
                        "receiver.first_name" : 1,
                        "receiver.last_name" : 1,
                        "receiver.avatar.url" : 1,
                        "count_unread" : 1,
                        "status" : 1
                    }
                }
            ], function (err, result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                for(var i= 0;i < result.length; i++){
                    if (result[i].sender && result[i].sender.avatar){
                        if (result[i].sender.avatar.url.indexOf(url) == -1){
                            result[i].sender.avatar.url = url + result[i].sender.avatar.url;
                        }
                    }

                    if (result[i].to && result[i].to.avatar){
                        if (result[i].to.avatar.url.indexOf(url) == -1){
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                    }


                    if (result[i].receiver && result[i].receiver.avatar){
                        if (result[i].receiver.avatar.url.indexOf(url) == -1){
                            result[i].receiver.avatar.url = url + result[i].receiver.avatar.url;
                        }
                    }

                    if ( result[i].type  && result[i].type == 2){
                        result[i].message = "Tin nhắn hình ảnh"
                    }
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateIsReadByRoomID : function (room_id,callback) {
        logModel.funcName = "UpdateIsReadByRoomID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateIsReadByRoomID!!!",logObj);
        try{
            messengerModel.update({ room : room_id, deleted : { $ne : 1 }},{ $set: { status: 2 } }, {
                multi: true
            },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    CountMessageUnReadByID : function (user_id,callback) {
        logModel.funcName = "CountMessageUnReadByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CountMessageUnReadByID!!!",logObj);
        try{
            var objID =mongoose.Types.ObjectId(user_id);
            messengerModel.aggregate([
                { $match: {   receiver : objID  ,deleted : { $ne : 1 }  } },
                {
                    $group :
                        {
                            _id : "$receiver",
                            count_unread : { $sum : {
                                $cond : [ { $ne : ["$status",2] },1,0 ]
                            }
                            },
                        }
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err,logObj);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    DeleteMessageByRoomID : function (room_id,callback) {
        logModel.funcName = "DeleteMessageByRoomID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteMessageByRoomID!!!",logObj);
        try{
            messengerModel.update({ room : room_id},{ $set: { deleted: 1 } }, {
                multi: true
            },function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindLastMessageByRoomID : function (room_id,callback) {
        logModel.funcName = "FindLastMessageByRoomID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindLastMessageByRoomID!!!",logObj);
        try{
            var query = messengerModel.find({ room : room_id });
            query.limit(1).sort({ created_time : -1 })
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    }
}

module.exports = Messenger;