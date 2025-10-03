// schedule controller
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "schedule",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var scheduleSchema = new Schema({
    day_of_week : {
        type : Number,
        required : true
    },
    time_set : [
        {
            from : Number,
            to : Number
        }
    ],
    appointment_schedules : [
        {
            appointments : {
                type : Schema.Types.ObjectId,
                ref : "Appointment"
            },
            from : Date,
            to : Date
        }
    ]
})

var scheduleColSchema = new Schema({
    description : String,
    doctor : {
        type : Schema.Types.ObjectId,
        required : true,
        ref : "User"
    },
    areas : [ new Schema({
        province : { // khu vuc co the ho tro
            province_id : Number,
            code : {
                type : String
            },
            vi_name : String,
            en_name : String
        },
        district : {
            district_id : Number,
            vi_name : String,
            en_name : String
        }
    })],
    province : new Schema({ // phong kham
        province_id : Number,
        code : {
            type : String
        },
        vi_name : String,
        en_name : String
    },{ _id: false}),
    district : new Schema({
        district_id : Number,
        vi_name : String,
        en_name : String
    },{ _id: false}),
    ward : new Schema({
        ward_id : Number,
        auto_suggest_code : String,
        vi_name : String,
        en_name : String
    },{ _id: false}),
    address : String,
    amount : Number,
    lat : Number,
    lng : Number,
    schedule : [ scheduleSchema ],
    status : {
        type : Number,
        default : 1,
    },
    repeat_week : Number,
    active_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    plan_time : {
       type : Number,
       default : 60
    },
    expire_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    disabled : {
       type : Number,
       default : 0
    },
    deleted : Number,
})

var db = require('../models/db.js')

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

//var scheduleModel = mongoose.model('Schedule',scheduleColSchema,'schedule')
try{
    var scheduleModel  = require('../schema')['schedule']
}catch(ex){
    console.log(ex);
}
var Schedule = {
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
            }
            condition["status"] = { $ne : -1 }
            if(options){
                if(options.showAll && options.showAll == 1){
                    showAll = true;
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
                    /*condition.$or = [{
                        $and : [
                            { active_time : { $lte : current_date } },
                            { expire_time : { $gte : expire_date } }
                        ],
                    }, {
                        repeat_week : 1
                    }]*/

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
                    Helper.ConsoleLog(dateQuery);
                    dateQuery.setHours(0);
                    dateQuery.setMinutes(0);
                    condition.$or = [{
                        $or : [
                            { active_time : { $lte : dateQuery } },
                            { expire_time : { $gte : dateQuery } }
                        ]
                    },{  repeat_week : 1 }]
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
                            "time_set.from": {
                                "$lte": start_time
                            },
                            "time_set.to": {
                                "$gte": end_time
                            }
                        }
                    }

                    if (day_of_week != null){
                        condition.schedule.$elemMatch.day_of_week = day_of_week;
                    }
                    if(start_time)
                    condition.schedule.$elemMatch["time_set.from"] = {
                        "$lte": start_time
                    }

                    if(end_time){
                        condition.schedule.$elemMatch["time_set.to"] = {
                            "$gte": end_time
                        }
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
                    // Web Admin show locked schedule.
                    delete  condition.status
                }

            }


            Helper.ConsoleLog(condition)
            Helper.ConsoleLog(JSON.stringify(condition))
            /*var query =  scheduleModel.find(condition)
            if(!showAll){
                query.limit(limit).skip(offset)
            }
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
            })*/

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
                'created_time' : 1,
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
                    $limit : limitRecord
                },
                {
                    $skip : offset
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
    FindByOneID: function (id,callback,options) {
        logModel.funcName = "FindByOneID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOneID!!!",logObj);
        try{
            var condition = {
                _id : mongoose.Types.ObjectId(id),
                deleted : { $ne : 1  }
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
            
            console.log('condition========================1', condition);
            var query =  scheduleModel.find(condition)
            if(!showAll){
                query.limit(limit).skip(offset)
            }
            query.populate([
                {
                    path : "doctor",
                    select : [
                        "first_name",
                        "last_name",
                        "location",
                        "avatar"
                    ],
                    populate: [
                        { path: 'avatar', model: 'Image', select : [ "url"]},
                    ],
                    populate: [
                        { path: 'doctor_profile', model: 'Speciality', select : [ "name"]},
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

                for(var i= 0;i < result.length; i++){
                    if (result[i].doctor && result[i].doctor.avatar && result[i].doctor.url){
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
                    $limit : limitRecord
                },
                {
                    $skip : offset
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
    update: function(data, callback) {
        db.updateAttr(scheduleModel, data.findData, data.updateData, callback);
    },
    remove: function (data, callback) {
        db.updateAttr(scheduleModel, data.findData, { schedule : data.updateData}, callback); 
    },
    // Timesets
    add: function (data, callback) {
        //return db.addItem(scheduleModel, data, callback);
        //console.log('data---------------', data.updateData.time_set);
        //"grades.$[].std"
        db.updateAttr(scheduleModel, data.findData, { schedule : data.updateData}, callback); 
    },
    getItem: function (data, callback) {
        db.findItem(scheduleModel, data, callback);
    },
    getByUserDate: function (data, callback) {
        return db.findItem(scheduleModel, data, callback);
    }
    /*,
    getByUserWeek: function (data, callback) {
        return db.findItem(scheduleModel, data, callback);
    }*/
}

module.exports = Schedule;