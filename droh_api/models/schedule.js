/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "schedule",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({  file: appRoot + '/config/config.json' });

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

var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}

var familyDoctorSpeciality = "59b9d93a5ab43f6ce610d788"
if( nconf.get("family_doctor_speciality")){
    familyDoctorSpeciality=nconf.get("family_doctor_speciality")
}

try {
    var scheduleModel  = require('../schema/index')["schedule"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}
var Schedule = {
    Model : scheduleModel,
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var showAll = false;
            var offset = 0;
            var condition = {
                deleted : { $ne : 1  },
                disabled  : { $ne : 1 },
                status : { $ne : -1 },
                "doctor.status" : 2
            }
            
            if(options){
                if(options.family_doctor){
                    options.speciality = familyDoctorSpeciality
                }

                if(options.showAll && options.showAll == 1){
                    showAll = true;
                }

                if( options.begin_date){
                    var begin_date = new Date(options.begin_date)
                    if(condition["$or"]){
                        condition["$or"].push(
                            {
                                active_time : { $lte : begin_date }   
                            }
                        )
                        condition["$or"].push(
                            {
                                repeat_week : 1
                            }
                        )
                    }else{
                        condition.$or = [{
                            expire_time : { $gte : begin_date }
                        },{
                            repeat_week : 1
                        }]
                    }
                }

                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit
                }

                if(options.showWeek && options.showWeek == 1){
                    var current_date = Helper.GetCurrentDate();
                    var expire_date = Helper.GetCurrentDate();
                    if(options.start_date){
                        current_date = new Date(options.start_date);
                        expire_date = new  Date(options.start_date);
                    }

                    var expire_date = new Date(expire_date.setDate(current_date.getDate()  + 7))

                    condition.$or = [{
                            "active_time": {
                                "$lte": current_date
                            },
                            "expire_time": {
                                "$gte": current_date
                            }
                        },
                        {
                            "active_time": {
                                "$lte": expire_date
                            },
                            "expire_time": {
                                "$gte": expire_date
                            }
                        },
                        {
                            "active_time": {
                                "$gte": current_date
                            },
                            "expire_time": {
                                "$lte": expire_date
                            }
                        },{
                        repeat_week : 1
                    }]


                }

                if (options.date_range){
                    var arrDate = options.date_range.split(",");
                    var start_date= null;
                    var end_date = null;
                    Helper.ConsoleLog(options.date_range);
                    if(arrDate[0]){

                        start_date = new Date( parseInt(arrDate[0]));
                    }

                    if(arrDate[1]){
                        end_date = new Date( parseInt(arrDate[1]));
                    }

                    condition.$or =  [{
                            "active_time": {
                                "$lte": start_date
                            },
                            "expire_time": {
                                "$gte": start_date
                            }
                        },
                        {
                            "active_time": {
                                "$lte": end_date
                            },
                            "expire_time": {
                                "$gte": end_date
                            }
                        },
                        {
                            "active_time": {
                                "$gte": start_date
                            },
                            "expire_time": {
                                "$lte": end_date
                            }
                        },
                        {
                            "repeat_week": 1
                        }
                        ]

                    Helper.ConsoleLog(JSON.stringify(condition));
                }

                if (options.date){
                    var dateQuery = new Date (options.date);
                    dateQuery.setHours(0);
                    dateQuery.setMinutes(0);
                    if(dateQuery.getTime() < Helper.GetCurrentDate().getTime()){
                        dateQuery =  Helper.GetCurrentDate();
                    }
                    Helper.ConsoleLog(dateQuery);
                    condition.$or = [
                        {
                            active_time: {
                                $lte: dateQuery
                            },
                            expire_time: {
                                $gte: dateQuery
                            }
                        },
                        {
                            active_time: {
                                $lte: dateQuery
                            },
                            expire_time: {
                                $gte: dateQuery
                            }
                        },
                        {
                            active_time: {
                                $gte: dateQuery
                            },
                            expire_time: {
                                $lte: dateQuery
                            }
                        },
                        {  repeat_week : 1 }
                    ]
                    options.day_of_week = dateQuery.getDay()
                }

                if (options.appointment_date){
                    var appointment_date = new Date (options.appointment_date);
                    var day_of_week = appointment_date.getDay();
                    var hours = appointment_date.getHours();
                    var min = appointment_date.getMinutes();
                    var total_min = hours * 60 + min;
                    condition.$or = [{
                        $and : [
                            { active_time : { $lte : appointment_date } },
                            { expire_time : { $gte : appointment_date } }
                        ]
                    },{  repeat_week : 1 }]
                    condition.schedule = {
                        "$elemMatch": {
                            "day_of_week": day_of_week,
                                "time_set.from": {
                                "$lte": total_min
                            },
                            "time_set.to": {
                                "$gte": total_min
                            }
                        }
                    }
                }else if (options.time_set){
                    var arrTime = options.time_set.split(",");
                    var start_time = null;
                    var end_time = null;
                    if(arrTime[0]){
                        start_time = parseInt(arrTime[0]);
                    }

                    if(arrTime[1]){
                        end_time = parseInt(arrTime[1]);
                    }

                    var day_of_week = null;
                    if (options.date){
                        var dateQuery = new Date(options.date);
                        dateQuery.setHours(0);
                        dateQuery.setMinutes(0);
                        day_of_week = dateQuery.getDay();
                    }

                    if(options.day_of_week){
                        day_of_week = parseInt(options.day_of_week);
                    }

                    condition.schedule = {
                        "$elemMatch": {
                            $or : [
                                {
                                    "time_set.from": {
                                        "$lte": start_time
                                    },
                                    "time_set.to": {
                                        "$gte": start_time
                                    }
                                },
                                {
                                    "time_set.from": {
                                        "$lte": end_time
                                    },
                                    "time_set.to": {
                                        "$gte": end_time
                                    }
                                },
                                {
                                    "time_set.from": {
                                        "$gte": start_time
                                    },
                                    "time_set.to": {
                                        "$lte": end_time
                                    }
                                }
                            ]
                        }
                    }


                    if(start_time && end_time){
                        condition.schedule = {
                            "$elemMatch": {
                                $or : [
                                    {
                                        "time_set.from": {
                                            "$lte": start_time
                                        },
                                        "time_set.to": {
                                            "$gte": start_time
                                        }
                                    },
                                    {
                                        "time_set.from": {
                                            "$lte": end_time
                                        },
                                        "time_set.to": {
                                            "$gte": end_time
                                        }
                                    },
                                    {
                                        "time_set.from": {
                                            "$gte": start_time
                                        },
                                        "time_set.to": {
                                            "$lte": end_time
                                        }
                                    }
                                ]
                            }
                        }
                    }else if(start_time){
                        condition.schedule.$elemMatch["time_set.from"] = {
                            "$lte": start_time
                        }
                    }else if(end_time){
                        condition.schedule.$elemMatch["time_set.to"] = {
                            "$gte": end_time
                        }
                    }

                    if (day_of_week != null){
                        condition.schedule.$elemMatch.day_of_week = day_of_week;
                    }

                }

                if(options.day_of_week){
                    if (condition.schedule){
                        if(condition.schedule.$elemMatch){
                            condition.schedule.$elemMatch["day_of_week"] =  parseInt(options.day_of_week)
                        }else{
                            condition.schedule.$elemMatch = {
                                'day_of_week' :  parseInt(options.day_of_week)
                            }
                        }
                    }else{
                        condition.schedule ={
                            $elemMatch : {
                                'day_of_week' :  parseInt(options.day_of_week)
                            }
                        }
                    }
                }

                if (options.speciality){
                    Helper.ConsoleLog(options.speciality)
                    var speciality  = mongoose.Types.ObjectId(options.speciality);
                    condition['doctor.doctor_profile.specialities._id'] = speciality;
                }

                if (options.district){
                    condition['areas.district.district_id'] = parseInt(options.district);
                }

                if(options.user){
                    condition['doctor._id'] = mongoose.Types.ObjectId(options.user);
                }

            }


            Helper.ConsoleLog(condition)
            Helper.ConsoleLog(JSON.stringify(condition))
            var limitRecord = 1000;
            if(!showAll){
                limitRecord = limit;
            }else{
                offset = 0
            }

            var fields = {
                '_id' : 1,
                'areas' : 1,
                'amount' : 1,
                'active_time' : 1,
                'repeat_week' : 1,
                'expire_time' : 1,
                'schedule' : 1,
                'status': 1,
                'appointment_schedules': 1,
                'doctor._id' : 1,
                'doctor.username' : 1,
                'doctor.first_name' : 1,
                'doctor.last_name' : 1,
                'doctor.avatar.url' : 1,
                'doctor.doctor_profile.doctor_title' : 1,
                'doctor.doctor_profile.work_at' : 1,
                'doctor.doctor_profile.specialities._id' : 1,
                'doctor.doctor_profile.specialities.name' : 1,
                'doctor.rate.rate' : 1,
                'doctor.rate.total_rate' : 1,
                'doctor.rate.count' : 1,
                'doctor.rate._id' : 1

            }
            scheduleModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "doctor"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "rate",
                            localField: "doctor._id",
                            foreignField: "user",
                            as: "doctor.rate"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor.rate" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "doctor.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "doctor.avatar",
                            foreignField: "_id",
                            as: "doctor.avatar"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor.avatar" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                for(var i= 0;i < result.length; i++){
                    if (result[i].doctor && result[i].doctor.avatar){
                        if (result[i].doctor.avatar.url.indexOf(url) == -1){
                            result[i].doctor.avatar.url = url + result[i].doctor.avatar.url;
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
    Create : function (schedule,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            scheduleModel.create(schedule,function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    UpdateByOption: function (condition,updateInfo,callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!",logObj);
        try{
            scheduleModel.update(condition,{ $set : updateInfo },function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    FindByOneID: function (id,callback) {
        logModel.funcName = "FindByOneID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOneID!!!",logObj);
        try{
            var condition = {
                _id : id,
                deleted : { $ne : 1  }
            }
            var query =  scheduleModel.find(condition)
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    FindByOption : function (condition,callback,options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!",logObj);
        try{
            var showAll = false;
            var limitRecord = 20;
            var offset = 0;
            if(options){
                if(options.showAll && options.showAll == 1){
                    showAll = true;
                }

                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit
                }
            }

            condition.deleted = { $ne : 1  }
            //var query =  scheduleModel.find(condition)
            if(!showAll){
                //query.limit(limit).skip(offset)
                limitRecord = limit;
            }else{
                limitRecord = 1000;
                offset = 0;
            }
  
            var fields = {
                'doctor.password' : 0
            }
            Helper.ConsoleLog(condition);
            //condition = {}
            scheduleModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "doctor"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "doctor.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "doctor.avatar",
                            foreignField: "_id",
                            as: "doctor.avatar"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor.avatar" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                for(var i= 0;i < result.length; i++){
                    if (result[i].doctor && result[i].doctor.avatar){
                        if (result[i].doctor.avatar.url.indexOf(url) == -1){
                            result[i].doctor.avatar.url = url + result[i].doctor.avatar.url;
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
    FindByDoctor : function (doctor_id,callback) {
        logModel.funcName = "FindByDoctor";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByDoctor!!!",logObj);
        try{
            var doctor_id  = mongoose.Types.ObjectId(doctor_id);
            var condition = {
                doctor : doctor_id,
                deleted : { $ne : 1 }
            }
            var query =  scheduleModel.find(condition)
            query.populate([
                {
                    path : "doctor",
                    select : [
                        "first_name",
                        "last_name",
                        "location"
                    ]
                }
            ])
            query.exec(function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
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
    UpdateDisabledByID : function (scheduleId,disabled,callback) {
        logModel.funcName = "FindByDoctor";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByDoctor!!!",logObj);
        try{
            scheduleModel.update({ _id : scheduleId },{ $set : { disabled : disabled } },function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindFullOption : function (condition,callback,options) {
        logModel.funcName = "FindFullOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindFullOption!!!",logObj);
        try{
            var showAll = false;
            var offset = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page - 1) * limit
                }
            }

            condition["status"] = { $ne : -1 }
            condition["deleted"] = { $ne : 1 }
            condition["disabled"] = { $ne : 1 }

            condition['doctor.status'] = 2;

            var limitRecord = 1000;
            if(!showAll){
                limitRecord = limit;
            }else{
                offset = 0
            }

            var fields = {
                '_id' : 1,
                'areas' : 1,
                'amount' : 1,
                'active_time' : 1,
                'repeat_week' : 1,
                'lat' : 1,
                'lng' : 1,
                'expire_time' : 1,
                'schedule' : 1,
                'doctor._id' : 1,
                'doctor.username' : 1,
                'doctor.first_name' : 1,
                'doctor.last_name' : 1,
                'doctor.avatar.url' : 1,
                'doctor.location' : 1,
                'doctor.doctor_profile.doctor_title' : 1,
                'doctor.doctor_profile.work_at' : 1,
                'doctor.doctor_profile.specialities._id' : 1,
                'doctor.doctor_profile.specialities.name' : 1
            }
            scheduleModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "doctor"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "doctor.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor.doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "doctor.avatar",
                            foreignField: "_id",
                            as: "doctor.avatar"
                        }
                },
                {
                    $unwind :
                        {
                            path : "$doctor.avatar" ,
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $skip : offset
                },
                {
                    $limit : limitRecord
                },
                {
                    $project : fields
                }
            ],function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                for(var i= 0;i < result.length; i++){
                    if (result[i].doctor && result[i].doctor.avatar){
                        if (result[i].doctor.avatar.url.indexOf(url) == -1){
                            result[i].doctor.avatar.url = url + result[i].doctor.avatar.url;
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
    PushAppointmentTimeSchedule : function (condition,appointmentInfo,callback) {
        logModel.funcName = "PushAppointmentTimeSchdule";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushAppointmentTimeSchdule!!!",logObj);
        try{
            scheduleModel.update(condition, {
                $push: {
                    'schedule.$.appointment_schedules' : appointmentInfo
                }
            },function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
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
    DeleteAppointmentTimeSchedule : function (condition,appointmentID,callback) {
        logModel.funcName = "PushAppointmentTimeSchdule";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call PushAppointmentTimeSchdule!!!",logObj);
        try{
            scheduleModel.update(condition, {
                $pull: {
                    'schedule.$.appointment_schedules'  : {
                        appointment : appointmentID
                    }
                }
            },function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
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

module.exports = Schedule;

