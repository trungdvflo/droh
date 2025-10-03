// models/Rolemodel
var db = require("./db");
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "role",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var ObjectId = mongoose.Schema.Types.ObjectId;

var Schema = mongoose.Schema;
// type = 1 : admin , type = 2 : doctor , type =3 : patent, type =4 : staff
var roleSchema = new Schema({
    name : String,
    description : String,
    /*type : Number,
    status : Number,*/
    deleted: Number,
    connections: [{
        kind: String,
        item: {type: ObjectId, refPath: 'connections.kind'}
    }],
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    active : {
        type : Number,
        default : 1
    },
    connections: [{
        kind: String,
        item: {type: ObjectId, refPath: 'connections.kind'}
    }],
})

db.modifyParams(roleSchema);
var roleModel = mongoose.model("Role",roleSchema,"roles");

var Role = {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var query = roleModel.find({ deleted: { $ne: 1 } })
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var query = roleModel.find({ _id : id})
            query.exec(function (err,result) {
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    UpdateByID : function(id,data,callback){
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            roleModel.update({ _id : id },{ $set : data },function(err,result){
                if(err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj)
                    callback(err);
                    return
                }

                callback(null,result);
            })
        }catch(ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    remove: function (data, callback) {
        return db.updateItem(roleModel, { _id: data._id }, { _id: data._id, deleted: 1 }, callback);
    },
    add: function (data, callback) {
        db.addItem(roleModel, data, callback);
    },
    update: function(data, callback){
        db.updateItem(roleModel, data.finditem, data.updateitem, callback);
    },
    search: function (data, callback) {
        db.simpleSearchItem(roleModel, data, callback);
    }
}

module.exports = Role;