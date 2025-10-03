/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "department",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var departmentSchema = new Schema({
    name : {
        type : String,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    created_time : {
        type : Date
    },
    modified_time : {
        type : Date
    },
    deleted : Number
});
// Map to model
var DepartmentModel = mongoose.model("Department",departmentSchema);


var Department  = {
    GetAll : function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
             DepartmentModel.find({},function (err,result) {
                 if(err){
                     logger.error(err,logObj);
                     Helper.HandleError("getAll",err,"Model - Department",false);
                     callback(err,null);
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
        logModel.funcName = "findOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call findOneByID!!!",logObj);
        try{
            DepartmentModel.find({ _id : id },function (err,result) {
                if(err){
                    logger.error(err,logObj);
                    Helper.HandleError("findOneByID",err,"Model - department",false);
                    callback(err,null);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = Department;
