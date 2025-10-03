/**
 * Created by Admin on 6/5/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "hospital_ref",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var hospitalRefSchema = new Schema({
    name : String,
    description : String,
    status : Number,
    created_time : Date,
    modified_time : Date,
    deleted : Number
})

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


var hospitalRefModel = mongoose.model("HospitalRef",hospitalRefSchema,"hospitals_ref");
var HospitalRef =  {
    GetAll : function (callback,options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!",logObj);
        try{
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit
                }
            }


        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}