/**
 * Created by Admin on 7/14/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger');
var crypto = require('crypto');
var logHelper = {
    funcName : "",
    fileName : "appointment",
    type : "service"
}
var logObj = "";
// Model
var AppointmentModel =require("../models/appointment");
var UserModel = require("../models/user");
var Error = require('../helper/error');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var AppointmentService = {
    DoctorUpdateStatus : function (userID,appointmentId,callback) {
        logHelper.funcName = "DoctorUpdateStatus";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("DoctorUpdateStatus!!!",logObj);
        try{
            UserModel.GetOneByID(userID,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length ==0){
                    callback(null,null,Error.GetError("U003","User id invalid"));
                    return;
                }

                var userID = result[0];
                // Find Schedule
                AppointmentModel.FindOneByID(appointmentId,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    if(result.length ==0){
                        callback(null,null,Error.GetError("AP003","Appointment invalid"));
                        return;
                    }

                    callback(null,result);
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = AppointmentService;