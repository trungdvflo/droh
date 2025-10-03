/**
 * Created by Admin on 6/27/2017.
 */
var UserModel = require('../models/user');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var DeliveryModel = require('../models/delivery_info');
var ScheduleModel = require('../models/schedule');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "schedule",
    type : "service"
}
var logObj = "";
var ScheduleService = {
    MapInfoProvinceAndDistrictByCode : function (array,index,callback) {
        logModel.funcName = "MapInfoProvinceAndDistrictByCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call MapInfoProvinceAndDistrictByCode!!!",logObj);
        try{

        }catch (ex){
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    UpdateAppointmentTimeToSchedule : function (doctorId,appointment_info,callback) {
        logModel.funcName = "UpdateAppointmentTimeToSchedule";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateAppointmentTimeToSchedule!!!",logObj);
        try{
            /* Ext : appointment_info:
             * {
             *   appointment : createdAppointment._id,
             *   from : createdAppointment.appointment_time,
             *   to:  createdAppointment.end_time
             * }
             */

            var day_of_week = appointment_info.from.getDay();
            var beginTime = appointment_info.from.getHours() * 60 + appointment_info.from.getMinutes();
            ScheduleModel.PushAppointmentTimeSchedule({
                doctor  : doctorId,
                'schedule.day_of_week' : day_of_week,
            },appointment_info,function (err,result) {
                if (err) {
                    Helper.ConsoleLog(err)
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                //Helper.ConsoleLog(result);
                callback(null,result);
            });
        }catch (ex){
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = ScheduleService;