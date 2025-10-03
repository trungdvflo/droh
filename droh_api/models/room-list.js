/**
 * Created by Admin on 4/16/2017.
 */
/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "room-list",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
try {
    var roomModel  = require('../schema/index')["room-list"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var Room = {
    Model : roomModel,
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            roomModel.find({})
                .populate([
                    {path : "from", select : ["username" ,"first_name","last_name"]},
                    {path : "to", select : ["username" ,"first_name","last_name"]}
                ])
                .exec(function (err,result) {
                    if (err){
                        callback(err,null);
                        logger.error(err,logObj);
                        return;
                    }

                    callback(null,result);
                })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            roomModel.find({_id : id },{})
                .populate([
                    {path : "from", select : ["username" ,"first_name","last_name"]},
                    {path : "to", select : ["username" ,"first_name","last_name"]}
                ])
                .exec(function (err,result) {
                    if (err){
                        callback(err,null);
                        logger.error(err,logObj);
                        return;
                    }

                    callback(null,result);
                })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByIDV2 : function (id,callback) {
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        return new Promise(function(resolve,reject){
            try{
                return roomModel.find({_id : id },{})
                    .populate([
                        {path : "from", select : ["username" ,"first_name","last_name"]},
                        {path : "to", select : ["username" ,"first_name","last_name"]}
                    ]).then(function(room){
                        resolve(room);
                    }).catch(function(err){
                        reject(err);
                    })
                    
            }catch (ex){
                reject(ex);
                logger.error(ex,logObj);
                console.log(ex);
            }
        })
      
    },
    Create : function (room,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            room.created_time = Helper.GetCurrentDate();
            room.modified_time = Helper.GetCurrentDate();
            roomModel.create(room,function (err,result) {
                if (err){
                    callback(err,null);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    DeleteByID : function (id,callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!",logObj);
        try{
            roomModel.delete({ _id : id },function (err,result) {
                if (err){
                    callback(err,null);
                    log.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByFromTo : function (from,to,callback) {
        logModel.funcName = "FindByFromTo";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByFromTo!!!",logObj);
        try{
            roomModel.find({ $or: [{from : from , to : to},{from : to , to : from }]}).populate([
                {path : "from", select : ["username" ,"first_name","last_name"]},
                {path : "to", select : ["username" ,"first_name","last_name"]}
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindRoomByRoomNum : function (roomNum,callback) {
        logModel.funcName = "FindRoomByRoomNum";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindRoomByRoomNum!!!",logObj);
        try{
            roomModel.find({ room : roomNum}).populate([
                {path : "from", select : ["username" ,"first_name","last_name"]},
                {path : "to", select : ["username" ,"first_name","last_name"]}
            ]).exec(function (err,result) {
                if(err){
                    console.log(err);
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            console.log(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByFromToOrRoomNum : function (from,to,room,callback) {
        logModel.funcName = "FindByFromTo";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByFromTo!!!",logObj);
        try{
            roomModel.find({ $or: [{from : from , to : to},{from : to , to : from },{room : room}]}).populate([
                {path : "from", select : ["username" ,"first_name","last_name"]},
                {path : "to", select : ["username" ,"first_name","last_name"]}
            ]).exec(function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function (id,update,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            roomModel.update({_id : id},{ $set : update },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateLastMesageTimeByRoomNum :function (room_num,callback) {
        logModel.funcName = "UpdateLastMesageTimeByRoomNum";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateLastMesageTimeByRoomNum!!!",logObj);
        try{
            roomModel.update({ room : room_num  },{ $set : { last_message_time : Helper.GetCurrentDate() }  },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    CheckLastMessageTime : function (user_id,last_message_time,callback) {
        logModel.funcName = "CheckLastMessageTime";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CheckLastMessageTime!!!",logObj);
        try{
           // var userObjID = mongoose.Schema.ObjectId(user_id)

            var dateMessage = new Date(last_message_time)
            Helper.ConsoleLog({ $or : [ { from : user_id },{ to : user_id } ]})
            var query = roomModel.find({ $or : [ { from : user_id },{ to : user_id } ]})
            query.sort({ last_message_time : -1 }).limit(1)
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    return
                }

                Helper.ConsoleLog(result.length)
                Helper.ConsoleLog(result);
                if (result.length > 0){
                    if (last_message_time != ""){
                        Helper.ConsoleLog((new Date(last_message_time)))
                        Helper.ConsoleLog( result[0].last_message_time)
                        if(!result[0].last_message_time || result[0].last_message_time <=  (new Date(last_message_time))){
                            result = [];
                        }
                    }
                }

                callback(null,result)
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger(ex,logObj);
        }
    },
    UpdateLastMesageTimeByRoomID :function (room_id,callback) {
        logModel.funcName = "UpdateLastMesageTimeByRoomID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateLastMesageTimeByRoomID!!!",logObj);
        try{
            roomModel.update({ _id : room_id  },{ $set : { last_message_time : Helper.GetCurrentDate() }  },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateLastMessageTimeByUserId : function(userId,callback){
        logModel.funcName = "UpdateLastMessageTimeByUserId";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateLastMessageTimeByUserId!!!",logObj);
        try{
            roomModel.update({
                $or : [
                    {
                        from : userId
                    },
                    {
                        to : userId
                    }
                ] 
            },{ $set : { last_message_time : Helper.GetCurrentDate() }  },{ multi : true },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Room;