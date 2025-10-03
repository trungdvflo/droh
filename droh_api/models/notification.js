var mongoose = require('mongoose');
var Connection = require('../connection');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "config",
    type : "model"
}
var logObj = "";


const Schema = mongoose.Schema;

const notificaionSchema = new Schema({
    creator: {
        type: Schema.Types.ObjectId,
    },
    post: {
        type: Schema.Types.ObjectId,
    },
    media: {
        type: Schema.Types.ObjectId
    },
    comment: {
        type: Schema.Types.ObjectId,
    },
    title: {
        type: String
    },
    target: {
        type: Schema.Types.ObjectId
    },
    actionId: {
        type: Schema.Types.ObjectId
    },
    body: {
        type: String
    },
    type: Number,
    extra: {},
    status: {
        type: String,
        enum: ['new', 'sent', 'clicked', 'sent_fail'],
        default: 'new'
    },
    action: {
        type: String,
        default : "",
        required: true
    },
    like: {
        type: Schema.Types.ObjectId,
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    deleted: {
        type: Number,
        default: 0
    }
}, { collection: "notifications", versionKey: false })

notificaionSchema.index({
    creator: 1,
    media: 1,
    post: 1,
    comment: 1,
    like: 1
})

const NotificationModel = Connection.social.model("Notification", notificaionSchema, "notifications");

module.exports = {
    Create : function(notification,callback){
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            NotificationModel.create(notification,function(err,result){
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch(ex){
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateByID : function(id,updateInfo,callback){
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            NotificationModel.update({_id : id},{ $set : updateInfo },function(err,result){
                if(err){
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch(ex){
            logger.error(ex,logObj);
            callback(ex);
        }
    }
}
