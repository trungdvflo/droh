// schedule controller
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var mongoose = require('mongoose');
var GoogleMapHelper = require('../helper/google-map');
var UserModel = require("../models/user");
var ScheduleModel = require('../models/schedule');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var FirebaseModel = require('../models/firebase_token')
// Service
var UserService = require('../service/user');
//
var PushNotification = require('../helper/push_notification')
var logger = require('../helper/logger');
var logController = {
    funcName: "",
    fileName: "schedule",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var ScheduleController = {
    GetList: function (req, res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!", logObj);
        try {
            var query  = req.query;
            var options = {}
            if (query){
                if (query.week){
                    options.showWeek = query.showWeek;
                }

                if (query.date){
                    options.date = query.date;
                }

                if (query.appointment_date){
                    options.appointment_date = query.appointment_date;
                }

                if(query.speciality){
                    options.speciality = query.speciality
                }

                if(query.user){
                    options.user = query.user
                }


                if(query.district){
                    options.district = query.district
                }

                if(query.time_set){
                    options.time_set = query.time_set
                }

                if(query.day_of_week){
                    options.day_of_week = query.day_of_week
                }

            }
            var durationAppointment = 60;

            ScheduleModel.GetList(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                for( var i =0; i < result.length; i++ ){
                    var scheduleData = result[i];
                    if(scheduleData.schedule){
                        for(var j = 0;j < scheduleData.schedule.length;j++){
                            var schedule = scheduleData.schedule[j]
                            for (var l = 0; l < schedule.time_set.length; l++) {
                                Helper.ConsoleLog(" l:::" + l);
                                if (schedule.appointment_schedules) {
                                    for (var p = 0; p < schedule.appointment_schedules.length; p++) {
                                        var appointment_schedule = schedule.appointment_schedules[p];
                                        if (schedule && schedule.time_set && schedule.time_set[l] && schedule.time_set[l].to && schedule.time_set[l].from){
                                            var scheduleMinFrom = appointment_schedule.from.getHours() * 60;
                                            scheduleMinFrom += appointment_schedule.from.getMinutes();
                                            var scheduleMinTo = appointment_schedule.to.getHours() * 60;
                                            scheduleMinTo += appointment_schedule.to.getMinutes();
                                            var offsetAppointment = scheduleMinTo - scheduleMinFrom;
                                            var offsetTimeSet = schedule.time_set[l].to - schedule.time_set[l].from;
                                            var scheduleFrom = schedule.time_set[l].from;
                                            var scheduleTo = schedule.time_set[l].to;
                                            if (scheduleMinFrom >= scheduleFrom && scheduleMinFrom <= scheduleTo) {
                                                // duration appointment default 60 min.
                                                if ((offsetTimeSet - offsetAppointment) < durationAppointment) {
                                                    schedule.time_set.splice(l, 1);
                                                    if (l != 0) {
                                                        l--;
                                                    }
                                                } else {
                                                    var isPushArray = false;
                                                    if ((scheduleMinFrom - scheduleFrom) > durationAppointment) {
                                                        schedule.time_set.push({
                                                            from: scheduleFrom,
                                                            to: scheduleMinFrom - 1
                                                        })
                                                        isPushArray = true;
                                                        //l--;
                                                    }

                                                    if ((scheduleTo - scheduleMinTo) > durationAppointment) {
                                                        schedule.time_set.push({
                                                            from: scheduleMinTo + 1,
                                                            to: scheduleTo
                                                        })
                                                        isPushArray = true;
                                                        //l--;
                                                    }
                                                    schedule.time_set.splice(l, 1);
                                                    if (isPushArray) {
                                                        if (l != 0) {
                                                            l--;
                                                        }
                                                    }
                                                    Helper.ConsoleLog("time set");
                                                    Helper.ConsoleLog(schedule.time_set);
                                                }
                                            }else {
                                                Helper.ConsoleLog("time set");
                                                Helper.ConsoleLog(schedule.time_set);
                                            }
                                        }

                                    }
                                }else {
                                    // No thing to do
                                    break;
                                }
                            }

                        }
                    }
                }

                Helper.ResponseFormat(res, true, result)
            }, options)
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        try{
            var param = req.params;
            var options = {}
            if(!param || !param.id){
                Helper.ResponseFormat(res, false, {}, Error.GetError("001" , "Request invalid format"));
                return;
            }
            ScheduleModel.FindByOneID(param.id,function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result)
            }, options)
        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    FindByUserID : function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!", logObj);
        
        try{
            var param = req.params;
            var options = {}
            var condition  = {}
            if(!param || !param.id){
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
                return;
            }
            condition.doctor = param.id;//mongoose.Types.ObjectId(param.id);
            
            ScheduleModel.FindByOption(condition,function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }
                //data = { doctor : mongoose.Types.ObjectId(data.doctor) };
                Helper.ResponseFormat(res, true, result)
            }, options)
        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
            Helper.ConsoleLog(ex);
        }
    },
    Create: function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreateSchedule(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            // Check Exist Schedule

            ScheduleModel.FindByDoctor(data.doctor,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                var isExisted = false;
                var updateIdSchedule = null;
                if(result.length > 0){
                    isExisted = true
                    updateIdSchedule = result[0];
                }

                UserModel.GetOneByID(data.doctor, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.RequestFormatBody(res, false, {}, Error.GetError("004", "ID invalid"));
                        return;
                    }

                    var doctorInfo = result[0];
                    var areas = [];
                    var listProvince = [];
                    var listDistrict = [];
                    for (var i = 0; i < data.areas.length; i++) {
                        if (data.areas[i].province) {
                            listProvince.push(data.areas[i].province);
                        }
                        if (data.areas[i].district) {
                            listDistrict.push(data.areas[i].district);
                        }
                    }

                    // Find province , district, ward info
                    UserService.GetProvinceDistrictWard(data.province,data.district,data.ward,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.province){
                            data.province =result.province;
                        }

                        if (result.district){
                            data.district = result.district;
                        }

                        if(result.ward){
                            data.ward = result.ward;
                        }

                        ProvinceModel.FindByListCode(listProvince, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length == 0) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            var provinces = result;
                            DistrictModel.FindByListCode(listDistrict, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                if (result.length == 0) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                var districts = result;
                                Helper.ConsoleLog(JSON.stringify(districts));
                                for (var i = 0; i < data.areas.length; i++) {
                                    for (var j = 0; j < provinces.length; j++) {
                                        if (data.areas[i].province == provinces[j].province_id) {
                                            var province = {
                                                province_id :  provinces[j].province_id,
                                                vi_name : provinces[j].vi_name,
                                                en_name : provinces[j].en_name,
                                                code : provinces[j].code
                                            }
                                            data.areas[i].province = province;
                                            break;
                                        }
                                    }

                                    for (var k = 0; k < districts.length; k++) {
                                        Helper.ConsoleLog(districts[k].district_id);
                                        if (data.areas[i].district == districts[k].district_id) {
                                            var district = {
                                                district_id :  districts[k].district_id,
                                                vi_name : districts[k].vi_name,
                                                en_name : districts[k].en_name
                                            }
                                            data.areas[i].district = district;
                                            break;
                                        }
                                    }
                                }

                                //Helper.ConsoleLog(JSON.stringify(data.areas));
                                // expire default 90 days after.
                                var currentDate = Helper.GetCurrentDate();
                                var newSchedule = {
                                    doctor: doctorInfo._id,
                                    schedule: data.schedule,
                                    areas: data.areas,
                                    province : data.province,
                                    district : data.district,
                                    ward : data.ward,
                                    address : data.address
                                }

                                if (data.repeat_week && data.repeat_week == 1){
                                    newSchedule.repeat_week = data.repeat_week;
                                }

                                if (!data.repeat_week  || data.repeat_week != 1){
                                    newSchedule.expire_time = data.expire_date;
                                    newSchedule.active_time = data.active_date;
                                    newSchedule.repeat_week = 0;
                                }

                                if (data.disabled){
                                    newSchedule.disabled = data.disabled;
                                }

                                var plan_time_default = 60;
                                if (data.plan_time){
                                    newSchedule.plan_time=data.plan_time;
                                }else {
                                    newSchedule.plan_time=plan_time_default;
                                }

                                if (data.lat){
                                    newSchedule.lat = data.lat;
                                }

                                if (data.lng){
                                    newSchedule.lng = data.lng;
                                }

                                var amount = 200000;
                                if (data.amount){
                                    amount = data.amount;
                                    newSchedule.amount =data.amount;
                                }

                                Helper.ConsoleLog(JSON.stringify(newSchedule))
                                logger.info(JSON.stringify(newSchedule),logObj)
                                if (!isExisted){
                                    ScheduleModel.Create(newSchedule, function (err, result) {
                                        if (err) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        Helper.ConsoleLog(result);
                                        Helper.ResponseFormat(res, true, { _id : result._id });
                                    })
                                }else{
                                   ScheduleModel.UpdateByOption({ _id : updateIdSchedule._id },newSchedule,function (err,result) {
                                       if(err){
                                           Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                           return;
                                       }

                                       Helper.ConsoleLog(result);
                                       Helper.ResponseFormat(res, true, { _id : updateIdSchedule._id });
                                   })
                                }
                            })
                        })
                    })


                })
            })
            // Check Valid Doctor

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    FindByScheduleByTimeAndLocation : function (req,res) {
        logController.funcName = "FindByScheduleByTimeAndLocation";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByScheduleByTimeAndLocation!!!", logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidFindByScheduleByTimeAndLocation(data);

            if(!valid.status) {
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }
            if (!data.district_id){
                GoogleMapHelper.ChangeLatLntToDistrict(data.lat,data.lng,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("SCH003", "Location not found"));
                        return;
                    }
                    if(!result[0].administrativeLevels || !result[0].administrativeLevels.level2short){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("SCH003", "Location not found"));
                        return;
                    }

                    Helper.ConsoleLog(!result[0].administrativeLevels)

                    DistrictModel.FindByName(result[0].administrativeLevels.level2short,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length ==0){
                            Helper.ResponseFormat(res, false, {}, Error.GetError("SCH003", "Location not found"));
                            return;
                        }

                        var location = result[0];
                        var appointDate = Helper.GetCurrentDate();
                        if(data.date){
                            appointDate = new Date(data.date);
                        }
                        var hours = appointDate.getHours();
                        var min = appointDate.getMinutes();
                        var dayOfWeek = appointDate.getDay();
                        var totalMin = hours*60 + min
                        Helper.ConsoleLog(totalMin)
                        var condition = {
                            "areas.district.district_id": location.district_id,
                            $or : [
                                {
                                    $and : [
                                        {
                                            "expire_time": {
                                                "$gte": appointDate
                                            }
                                        },
                                        {
                                            "active_time": {
                                                "$lte": appointDate
                                            }
                                        }
                                    ]
                                },
                                {
                                    "repeat_week" : 1
                                }
                            ]
                        }

                        if (data.date){
                            condition.schedule = {
                                "$elemMatch": {
                                    "day_of_week": dayOfWeek,
                                    "time_set.from": {
                                        "$lte": totalMin
                                    },
                                    "time_set.to": {
                                        "$gte": totalMin
                                    }
                                }
                            }
                        }

                        if (data.speciality ){
                            condition["doctor.doctor_profile.specialities._id"] = mongoose.Types.ObjectId(data.speciality);
                        }

                        Helper.ConsoleLog(JSON.stringify(condition));
                        //ScheduleModel.FindByOption(condition,function (err,result) {
                        ScheduleModel.FindFullOption(condition,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            // Access raditus
                            var radius = "5000" // 5000 m
                            var dataRes = []
                            Helper.ConsoleLog(result);
                            for(var i =0; i < result.length;i++){
                                var lat = null;
                                var lng = null;
                                if(result[i].lat){
                                    lat = result[i].lat;
                                }

                                if(result[i].lng){
                                    lng = result[i].lng;
                                }

                                if (!lat || !lng){
                                    if (result[i].doctor && result[i].doctor.location && result[i].doctor.location.lat && result[i].doctor.location.lng){
                                       lat = result[i].doctor.location.lat;
                                       lng : result[i].doctor.location.lng;
                                    }
                                }

                                if(lat && lng){
                                    var doctorCoordinate ={
                                        lat : lat,
                                        lng : lng
                                    }
                                    var distance = GoogleMapHelper.DistanceBetween(doctorCoordinate,{ lat : data.lat , lng : data.lng });
                                    Helper.ConsoleLog(distance);
                                    if (distance ==0 ){
                                        distance = 1;
                                    }
                                    if(distance && distance <= radius){
                                        var doctorObj = JSON.parse(JSON.stringify( result[i].doctor))
                                        doctorObj.lat = lat;
                                        doctorObj.lng = lng;
                                        dataRes.push(doctorObj);
                                    }
                                }
                            }

                            Helper.ResponseFormat(res,true,dataRes);
                        })

                    })
                })
            }else{
                DistrictModel.FindOneByID(data.district_id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length ==0){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("SCH003", "Location not found"));
                        return;
                    }

                    var location = result[0];
                    var appointDate = Helper.GetCurrentDate();
                    Helper.ConsoleLog(data.date);
                    if(data.date){
                        appointDate = new Date(data.date);
                    }
                    var hours = appointDate.getHours();
                    var min = appointDate.getMinutes();
                    var dayOfWeek = appointDate.getDay();
                    var totalMin = hours*60 + min
                    Helper.ConsoleLog(totalMin)
                    var condition = {
                        "areas.district.district_id": location.district_id,
                        "active_time": {
                            "$lte": appointDate
                        },
                        "expire_time": {
                            "$gte": appointDate
                        },
                        "disabled" : { $ne : 1 }
                    }

                    if (data.date){
                        condition.schedule = {
                            "$elemMatch": {
                                "day_of_week": dayOfWeek,
                                    "time_set.from": {
                                    "$lte": totalMin
                                },
                                "time_set.to": {
                                    "$gte": totalMin
                                }
                            }
                        }
                    }


                    if (data.speciality ){
                        condition["doctor.doctor_profile.specialities._id"] = mongoose.Types.ObjectId(data.speciality);
                    }
                    Helper.ConsoleLog(JSON.stringify(condition));
                    //ScheduleModel.FindByOption(condition,function (err,result) {
                    ScheduleModel.FindFullOption(condition,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        // Access raditus
                        var radius = "5000" // 5000 m
                        var dataRes = []
                        for(var i =0; i < result.length;i++){
                            if(result.doctor){
                                dataRes.push(result[i].doctor);
                            }
                        }

                        Helper.ResponseFormat(res,true,dataRes);
                    })

                })
            }

        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    UpdateDisabledByUserID : function (req,res) {
        logController.funcName = "FindByScheduleByTimeAndLocation";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByScheduleByTimeAndLocation!!!", logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!param || !param.id){
                Helper.RequestFormatBody(res, false, {}, Error.GetError("004", "ID invalid"));
                return;
            }

            if (!data){
                Helper.RequestFormatBody(res, false, {},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if (data.disabled == undefined  || data.disabled == null){
                Helper.RequestFormatBody(res, false, {},Error.GetError("001" , "Request invalid format"));
                return;
            }

            ScheduleModel.UpdateByOption({ doctor : param.id},{ disabled :  data.disabled},function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ConsoleLog(result.n);
                if (result.n > 0){
                    Helper.ResponseFormat(res, true,{ is_existed : 1 });
                }else{
                    Helper.ResponseFormat(res, true,{ is_existed : 0 });
                }

            })

        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    UpdateDisabledByID : function (req,res) {
        logController.funcName = "FindByScheduleByTimeAndLocation";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByScheduleByTimeAndLocation!!!", logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!param || !param.id){
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"));
                return;
            }

            if (!data){
                Helper.ResponseFormat(res, false, {},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if (data.disabled == undefined  || data.disabled == null){
                Helper.ResponseFormat(res, false, {},Error.GetError("001" , "Request invalid format"));
                return;
            }

            ScheduleModel.UpdateByOption({ _id : param.id},{ disabled :  data.disabled},function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ConsoleLog(result.n);
                if (result.n > 0){
                    Helper.ResponseFormat(res, true,{ is_existed : 1 });
                }else{
                    Helper.ResponseFormat(res, true,{ is_existed : 0 });
                }

            })

        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    GetListTimeSchedule : function (req,res) {
        logController.funcName = "GetListTimeSchedule";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetListTimeSchedule!!!", logObj);
        try{
            var query = req.query;
            var options ={}
            if(query){
                if(query.start_date){
                    options.start_date = query.start_date
                }

                if(query.limit_date){
                    options.limit_date = query.limit_date
                }

                if(query.speciality){
                    options.speciality = query.speciality;
                }

                if(query.district){
                    options.district = query.district;
                }

                if(query.user){
                    options.user = query.user;
                }
            }
            options.showWeek = 1;

            ScheduleModel.GetList(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                //Helper.ConsoleLog( JSON.stringify(result));
                var days = [];
                var countDay = 7;
                var currentDate = new Date (Helper.GetCurrentDate());
                if(options.start_date){
                    currentDate = new Date (options.start_date);
                }

                var limit_date = null;
                if(options.limit_date){
                    limit_date =  new Date(options.limit_date);
                }else{
                    var limit_date = new Date(Helper.GetCurrentDate());
                    limit_date.setMonth(limit_date.getMonth() +  3);
                    Helper.ConsoleLog("limit date");
                    Helper.ConsoleLog(limit_date);
                }

                Helper.ConsoleLog(limit_date);

                if (limit_date){
                    if(currentDate > limit_date){
                        currentDate = limit_date;
                    }
                }

                Helper.ConsoleLog(currentDate);
                //days.push(currentDate);
                for(var i =0; i < countDay;i++){
                    var next_date = new Date(currentDate);
                    next_date.setDate(currentDate.getDate() + i);
                    if(limit_date){
                        //var next_date = new Date(currentDate.setDate(currentDate.getDate() + 1))
                        if(next_date <= limit_date){
                            days.push(next_date);
                        }
                    }else{
                        //Helper.ConsoleLog("not limit time");
                        //var next_date = new Date(currentDate.setDate(currentDate.getDate() + 1))
                        days.push(next_date);
                    }
                }

                Helper.ConsoleLog(days);

                //Helper.ConsoleLog(days[0]);

                Helper.ConsoleLog(result.length);
                var durationAppointment = 60;
                var timeSchedules = []
                for( var i =0; i < result.length; i++ ){
                    var scheduleData = result[i];
                    Helper.ConsoleLog(result[i]._id);
                    // Valid Date

                    if(scheduleData.schedule){
                        //Helper.ConsoleLog(scheduleData.schedule.length)
                        for(var j = 0;j < scheduleData.schedule.length;j++){
                            var schedule = scheduleData.schedule[j]
                            if(days.length > 0){
                                for (var k =0; k < days.length;k++){
                                    //Helper.ConsoleLog("Active Time");
                                    //Helper.ConsoleLog(scheduleData.active_time);
                                    //Helper.ConsoleLog("Expire Time");
                                    //Helper.ConsoleLog(scheduleData.expire_time);
                                    //Helper.ConsoleLog("Allow");
                                    //Helper.ConsoleLog(new Date(days[k]));
                                    if((((scheduleData.active_time && scheduleData.expire_time) &&  days[k].getTime() >= scheduleData.active_time.getTime() && days[k].getTime() <= scheduleData.expire_time.getTime())
                                        ||(scheduleData.repeat_week && scheduleData.repeat_week == 1  ))){
                                        //Helper.ConsoleLog(days[k].getDay())
                                        if(schedule.day_of_week == days[k].getDay()) {
                                            //Helper.ConsoleLog("k ====:"+ k);
                                            for (var l = 0; l < schedule.time_set.length; l++) {
                                                //Helper.ConsoleLog(" l:::" + l);
                                                if (schedule.appointment_schedules) {
                                                    for (var p = 0; p < schedule.appointment_schedules.length; p++) {
                                                        var appointment_schedule = schedule.appointment_schedules[p];
                                                        var scheduleMinFrom = appointment_schedule.from.getHours() * 60;
                                                        scheduleMinFrom += appointment_schedule.from.getMinutes();
                                                        var scheduleMinTo = appointment_schedule.to.getHours() * 60;
                                                        scheduleMinTo += appointment_schedule.to.getMinutes();
                                                        var offsetAppointment = scheduleMinTo - scheduleMinFrom;
                                                        var offsetTimeSet = schedule.time_set[l].to - schedule.time_set[l].from;
                                                        var scheduleFrom = schedule.time_set[l].from;
                                                        var scheduleTo = schedule.time_set[l].to;
                                                        if (scheduleMinFrom >= scheduleFrom && scheduleMinFrom <= scheduleTo) {
                                                            // duration appointment default 60 min.
                                                            if ((offsetTimeSet - offsetAppointment) < durationAppointment) {
                                                                schedule.time_set.splice(l, 1);
                                                                if (l != 0) {
                                                                    l--;
                                                                }
                                                            } else {
                                                                var isPushArray = false;
                                                                if ((scheduleMinFrom - scheduleFrom) > durationAppointment) {
                                                                    schedule.time_set.push({
                                                                        from: scheduleFrom,
                                                                        to: scheduleMinFrom - 1
                                                                    })
                                                                    isPushArray = true;
                                                                    //l--;
                                                                }

                                                                if ((scheduleTo - scheduleMinTo) > durationAppointment) {
                                                                    schedule.time_set.push({
                                                                        from: scheduleMinTo + 1,
                                                                        to: scheduleTo
                                                                    })
                                                                    isPushArray = true;
                                                                    //l--;
                                                                }
                                                                schedule.time_set.splice(l, 1);
                                                                if (isPushArray) {
                                                                    if (l != 0) {
                                                                        l--;
                                                                    }
                                                                }
                                                                Helper.ConsoleLog("time set");
                                                                Helper.ConsoleLog(schedule.time_set);
                                                            }
                                                        }else {
                                                            Helper.ConsoleLog("time set");
                                                            Helper.ConsoleLog(schedule.time_set);
                                                        }
                                                    }
                                                }else {
                                                    // No thing to do
                                                    break;
                                                }
                                            }

                                            // Add into array
                                            for (var l = 0; l < schedule.time_set.length; l++) {
                                                timeSchedules.push({
                                                    date: days[k],
                                                    day_of_week: schedule.day_of_week,
                                                    from_time: schedule.time_set[l].from,
                                                    to_time: schedule.time_set[l].to
                                                })
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        //Helper.ConsoleLog( JSON.stringify(scheduleData.schedule));
                    }
                }



                var weekSchedule = []
                //Helper.ConsoleLog( JSON.stringify(timeSchedules));
                timeSchedules.sort(function (a,b) {
                    return a.from_time-b.from_time
                })
                for (var i =0;i <timeSchedules.length;i++){
                    switch (timeSchedules[i].day_of_week)
                    {
                        case 0:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 0){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){

                                        }

                                        //Helper.ConsoleLog(weekSchedule);
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 1:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 1){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 2:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 2){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 3:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 3){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 4:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 4){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 5:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 5){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;
                        case 6:
                            if(weekSchedule.length > 0){
                                var updateSchedule = {};
                                var isExisted = false;
                                var addNewUpdate = true;
                                for(var j =0;j< weekSchedule.length;j++){
                                    if(weekSchedule[j].day_of_week == 6){
                                        isExisted = true;
                                        if(updateSchedule.from_time){
                                            if( updateSchedule.from_time >= weekSchedule[j].from_time &&  updateSchedule.from_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.to_time >  weekSchedule[j].to_time){
                                                    weekSchedule[j].to_time = updateSchedule.to_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if( updateSchedule.to_time >= weekSchedule[j].from_time &&  updateSchedule.to_time <= weekSchedule[j].to_time){
                                                if (updateSchedule.from_time <  weekSchedule[j].from_time){
                                                    weekSchedule[j].from_time = updateSchedule.from_time;
                                                }
                                                addNewUpdate = false;
                                            }

                                            if (updateSchedule.from_time <  weekSchedule[j].from_time && updateSchedule.to_time >  weekSchedule[j].to_time  ){
                                                weekSchedule[j].from_time = updateSchedule.from_time;
                                                weekSchedule[j].to_time = updateSchedule.to_time;
                                                addNewUpdate = false;
                                            }
                                        }

                                        if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                            weekSchedule[j].from_time = timeSchedules[i].from_time;
                                        }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                            updateSchedule.date =  timeSchedules[i].date;
                                            updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                            updateSchedule.from_time = timeSchedules[i].from_time
                                            updateSchedule.to_time = timeSchedules[i].to_time
                                        }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                            weekSchedule[j].to_time = timeSchedules[i].to_time;
                                        }
                                    }
                                }

                                if(updateSchedule.from_time && addNewUpdate){
                                    weekSchedule.push(timeSchedules[i])
                                }

                                if(!isExisted){
                                    weekSchedule.push(timeSchedules[i])
                                }
                            }else{
                                weekSchedule.push(timeSchedules[i])
                            }

                            break;

                    }
                }

                var finalWeekSchedule = [];
                var currentSchedule = null;
                weekSchedule.sort(function(a, b){return a.date-b.date});
                for (var i =0; i < weekSchedule.length;i++){
                    if(currentSchedule && weekSchedule[i].date == currentSchedule){
                        if(finalWeekSchedule.length > 0){
                            finalWeekSchedule[finalWeekSchedule.length -1].time_set.push({
                                from :  weekSchedule[i].from_time,
                                to : weekSchedule[i].to_time
                            })
                        }
                    }else{
                        currentSchedule = weekSchedule[i].date;
                        var objSchedule = {
                            date : weekSchedule[i].date,
                            day_of_week : weekSchedule[i].day_of_week,
                            time_set : []
                        }
                        objSchedule.time_set.push({
                            from :  weekSchedule[i].from_time,
                            to : weekSchedule[i].to_time
                        })
                        finalWeekSchedule.push(objSchedule)
                    }
                }

                Helper.ResponseFormat(res, true, finalWeekSchedule,{},true)
            }, options)
        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    GetListAvailableDateHaveSchedule : function (req,res) {
        logController.funcName = "GetListTimeSchedule";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetListTimeSchedule!!!", logObj);
        try{
            var query = req.query;
            var options ={}
            if (query){
                if(query.speciality){
                    options.speciality = query.speciality;
                }

                if(query.district){
                    options.district = query.district;
                }

                if(query.user){
                    options.user = query.user;
                }
            }
            var start_date = Helper.GetCurrentDate();
            var currentDate =  Helper.GetCurrentDate();
            var limitAvailableDate = 90;
            var temp_date = currentDate;
            var end_date = new Date(temp_date.setDate(temp_date.getDate() + 90));
            Helper.ConsoleLog(end_date);
            options.date_range = start_date.getTime()+ "," + end_date.getTime()


            var days =[]
            currentDate = Helper.GetCurrentDate();
            //Helper.ConsoleLog(Helper.GetCurrentDate().setDate(90));
            for (var i =0;i < limitAvailableDate;i++){
                var nextDate = Helper.GetCurrentDate();
                var dayCount = currentDate.getDate() + i;
                nextDate.setDate(dayCount);
                days.push(nextDate);
            }

            Helper.ConsoleLog(days.length);



            ScheduleModel.GetList(function (err,result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ConsoleLog(result);
                var tempSchedule = []
                for (var i =0; i < result.length;i++){
                    var doctorSchedule = result[i];
                    var objSchedule_short = {
                        day_of_week : [],
                        schedules : [],
                        appointment_schedules : []
                    }

                    if (doctorSchedule.active_time){
                        objSchedule_short.active_time = doctorSchedule.active_time;
                    }

                    if (doctorSchedule.expire_time){
                        objSchedule_short.expire_time = doctorSchedule.expire_time;
                    }

                    if (doctorSchedule.repeat_week){
                        objSchedule_short.repeat_week = doctorSchedule.repeat_week
                    }

                    if(doctorSchedule.schedule){
                        for (var j=0; j < doctorSchedule.schedule.length;j++){
                            if (doctorSchedule.schedule[j]){
                                objSchedule_short.day_of_week.push(doctorSchedule.schedule[j].day_of_week);
                                objSchedule_short.schedules.push(doctorSchedule.schedule[j]);
                            }
                        }
                    }

                    tempSchedule.push(objSchedule_short);
                }


                Helper.ConsoleLog(days[0]);
                //Helper.ConsoleLog(tempSchedule);
                Helper.ConsoleLog(days[days.length-1]);
                var list = [];
                for (var i=0; i < tempSchedule.length; i++){
                    for (var j =0 ; j < days.length;j++){
                        var day_of_week = days[j].getDay();
                        if(
                            (((tempSchedule[i].active_time && tempSchedule[i].expire_time) &&  days[j].getTime() >= tempSchedule[i].active_time.getTime() && days[j].getTime() <= tempSchedule[i].expire_time.getTime())
                            ||(tempSchedule[i].repeat_week && tempSchedule[i].repeat_week == 1  ))
                            && tempSchedule[i].day_of_week.indexOf(day_of_week) > -1 ){
                            if (list.indexOf(days[j]) == -1){
                                var isAllow = false;
                                var totalMinSchedule = 0;
                                var totalMinInAppointment = 0;
                                for (var k =0; k <  tempSchedule[i].schedules.length; k++){
                                    var schedule = tempSchedule[i].schedules[k];
                                    if(schedule.day_of_week == day_of_week){
                                        for (var l =0;l < schedule.time_set.length;l++){
                                            var offset = schedule.time_set[l].to - schedule.time_set[l].from;
                                            if(offset > 0){
                                                totalMinSchedule += offset;
                                            }
                                        }

                                        if(schedule.appointment_schedules){
                                            for (var l =0;l < schedule.appointment_schedules.length;l++){
                                                var from_min =  schedule.appointment_schedules[l].from.getHours() * 60 +  schedule.appointment_schedules[l].from.getMinutes();
                                                var to_min = schedule.appointment_schedules[l].to.getHours() * 60 +  schedule.appointment_schedules[l].to.getMinutes();
                                                Helper.ConsoleLog(from_min);

                                                var offset = to_min - from_min;
                                                if(offset > 0){
                                                    totalMinInAppointment += offset;
                                                }
                                            }
                                        }


                                        if((totalMinSchedule - totalMinInAppointment) > 60){
                                            list.push(days[j]);
                                        }
                                    }
                                    //list.push(days[j]);
                                }

                            }
                        }
                    }
                }

                //Helper.ConsoleLog(list);
                list.sort(function (a,b) {
                    return a-b
                });

                Helper.ConsoleLog(list[list.length -1]);
                for (var i=0; i < list.length;i++){
                    list[i] = list[i].toISOString().substring(0, 10);
                    //list[i] = list[i].getFullYear() + "-" +(list[i].getMonth()+ 1)+ "-" + list[i].getDate()  ;
                }

                Helper.ResponseFormat(res,true,list,{},true);
            },options)

        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    StaffUpdateStatus : function (req,res) {
        logController.funcName = "StaffUpdateStatus";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StaffUpdateStatus!!!", logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            Helper.ConsoleLog(param.id);
            Helper.ConsoleLog(data);
            if (!param || !param.id  ){
                Helper.ResponseFormat(res, false, {}, Error.GetError("001" , "Request invalid format"));
                return;
            }

            var valid  = Validator.UpdateStaffStatus(data);
            if(!valid.status){
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            var updateInfo ={
                status : parseInt(data.status)
            }

            if (data.amount){
                updateInfo.amount  = data.amount
            }
            ScheduleModel.FindByOneID(data.schedule,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if(result.length ==0){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"));
                    return;
                }

                var ScheduleInfo = result[0];
                ScheduleModel.UpdateByOption({ _id : data.schedule },updateInfo,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result)
                    if(result.nModified > 0)
                        ScheduleController.sendNotification(param.id, ScheduleInfo.doctor._id, data.status);
                    //Send notification
                })
            })


        }catch (ex){
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    schedulePattern: function(doctor_id) {
        return {
            "doctor" : doctor_id,
            "province" : {
                "province_id" : 0,
                "vi_name" : "",
                "en_name" : "",
                "code" : 0
            },
            "district" : {
                "district_id" : 0,
                "vi_name" : "",
                "en_name" : ""
            },
            "ward" : {
                "ward_id" : 0,
                "auto_suggest_code" : "",
                "vi_name" : "",
                "en_name" : ""
            },
            "address" : "",
            "expire_time" : Helper.GetCurrentDate(),
            "active_time" : Helper.GetCurrentDate(),
            "repeat_week" : 1,
            "lat" : 0,
            "lng" : 0,
            "amount" : 0,
            "modified_time" : Helper.GetCurrentDate(),
            "created_time" : Helper.GetCurrentDate(),
            "plan_time" : 0,
            "status" : 0,
            "schedule" : [],
            "areas" : []
        }
    },
    create: function(request, response) {
        var data = request.body;
        data.from = ScheduleController.hourTominute(data.from);
        data.to = ScheduleController.hourTominute(data.to);
        var id = data._id || null;
        data = {
            findData : {doctor:data.doctor},
            updateData : {
                from : data.from,
                to : data.to
            },
            day: data.day
        }
        if( id )
            data.updateData.id = id;
        
        return ScheduleModel.getItem(data.findData, function(result) {
                // If have schedule
                if(result.length!=0) {
                    var schedule = result[0].schedule;
                    //if(schedule[data.day]) {
                    // if not existed timeset
                    if(typeof schedule[data.day] == 'undefined' || schedule[data.day]==null) {
                        schedule[data.day] = {};
                        schedule[data.day].time_set = [];
                    }
                        
                    var time_set = schedule[data.day].time_set;
                    if(data.updateData.id && time_set.length!=0) {//update timeset
                        for(var i=0; i<time_set.length; i++) {
                            if(time_set[i]._id==data.updateData.id) {
                                schedule[data.day].time_set[i].from = data.from
                                schedule[data.day].time_set[i].to = data.to
                                break;
                            }
                        }
                    } else { //addnew timeset
                        schedule[data.day].time_set.push({from : data.updateData.from, to : data.updateData.to})
                        schedule[data.day].day_of_week = data.day;
                    }
                    data.updateData = schedule;
                    ScheduleModel.add(data, function() {
                        Helper.ResponseFormat(response, true, result);
                    });
                } else {
                    // insert an empty schedule with timeset
                    var new_schedule = ScheduleController.schedulePattern(data.findData.doctor)
                    new_schedule.schedule[data.day] = {};
                    new_schedule.schedule[data.day].time_set = [];
                    new_schedule.schedule[data.day].time_set.push({from : data.updateData.from, to : data.updateData.to})
                    new_schedule.schedule[data.day].day_of_week = data.day;
                    ScheduleModel.Create(new_schedule,function (err,result) {
                       if (err)
                            throw err;
                        Helper.ResponseFormat(response, false, [result], Error.GetError("002"));
                    })
                }
        });
    },
    update: function(request, response) {
        var data = request.body;
        //console.log('getItem==========', data.findData, result);
        data.from = ScheduleController.hourTominute(data.from);
        data.to = ScheduleController.hourTominute(data.to);
        data = {
            findData : {doctor:data.doctor},
            updateData : {
                from : data.from,
                to : data.to,
                id : data._id
            },
            day: data.day
        }            
        
        return ScheduleModel.getItem(data.findData, function(result) {
            // If have schedule
            if(result.length!=0) {
                var schedule = result[0].schedule;
                var time_set = schedule[data.day].time_set;
                if(data.updateData.id) {//update timeset
                    for(var i=0; i<time_set.length; i++) {
                        if(time_set[i]._id==data.updateData.id) {
                            schedule[data.day].time_set[i].from = data.updateData.from
                            schedule[data.day].time_set[i].to = data.updateData.to
                            break;
                        }
                    }
                }
                data.updateData = schedule;
                ScheduleModel.update(data, function() {
                    Helper.ResponseFormat(response, true, result);
                });
            } else {
                
            }
        });
    },
    remove: function(request, response){
        var data = request.query;
        data = {
            findData : {doctor:data.doctor},
            updateData : { id : data._id },
            day : data.day
        }
        return ScheduleModel.getItem(data.findData, function(result) {
            if(result.length==0)
                return;
            var schedule = result[0].schedule;
            var time_set = schedule[data.day].time_set;
            schedule[data.day].time_set = time_set.filter(function(obj){
                return obj._id != data.updateData.id;
            })
            data.updateData = schedule;
            ScheduleModel.remove(data, function() {
                Helper.ResponseFormat(response, true, result);
            });
        });
    },
    detail: function(request, response){},   
    updateSchedule: function(request, response) {
        var data = request.body
        var schedule_id = data.updateData._id
        var doctor_id = data.updateData.doctor._id
        var schedules = data.updateData.schedule
        for(var i=0; i<schedules.length; i++) {
            if(schedules[i]==null)
                continue
            for(var j=0; j<schedules[i].time_set.length; j++) {
                schedules[i].time_set[j].from = ScheduleController.hourTominute(schedules[i].time_set[j].from)
                schedules[i].time_set[j].to = ScheduleController.hourTominute(schedules[i].time_set[j].to)
            }
        }
        data.updateData.schedule = schedules
        var destData = data
        return ScheduleModel.getItem(destData.findData, result => {
            if(result.length) {
                var oldStatus = result[0].status
                if (destData.updateData.doctor)
                    delete destData.updateData.doctor
                ScheduleModel.update(destData, result => {
                    Helper.ResponseFormat(response, true, result)
                    if(oldStatus==destData.updateData.status)
                        return
                    ScheduleController.sendNotification(schedule_id, doctor_id, destData.updateData.status)
                })
            } else {
                destData.updateData.doctor = mongoose.Types.ObjectId(destData.findData.doctor)
                delete destData.updateData._id
                ScheduleModel.Create(destData.updateData, (err, result) => {
                    Helper.ResponseFormat(response, true, result)
                    ScheduleController.sendNotification(schedule_id, doctor_id, data.updateData.status)
                })
            } 
        })
    },
    getByUserDate: function(request, response) {
        var data = request.query;
        //var fromMinute = data.start.split(':');
        //fromMinute = 60*(parseInt(fromMinute[0])) + fromMinute[1];
        //var fromMinute = hourTominute(data.start);
        //var toMinute = hourTominute(data.end);
        data = { doctor : data.doctor };
        //console.log('data===========', data);
        return ScheduleModel.getByUserDate(data, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    getByDoctor: function(request, response) {
        var id = request.param('id');
        //var fromMinute = data.start.split(':');
        //fromMinute = 60*(parseInt(fromMinute[0])) + fromMinute[1];
        //var fromMinute = hourTominute(data.start);
        //var toMinute = hourTominute(data.end);
        //data = { doctor : data.doctor };
        console.log('data===========', id);
        return ScheduleModel.FindByDoctor(id, function(err, result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    hourTominute: function(hour) {
        var minute = hour.split(':');
        return 60*(parseInt(minute[0])) + parseInt(minute[1]);
    },
    sendNotification: function(schedule_id, doctor_id, status) {
        FirebaseModel.FindOneByUser(doctor_id,function (err,result) {
            if(err || result.length ==0)
                return;
            var tokenInfo = result[0];
            var notiData = {
                title : "Đăng kí lịch khám thành công.",
                body : "Lịch khám của bạn đã đươc duyệt."
            }
            if(notification_message && notification_message.confirm_schedule){
                var confirm_schedule =  notification_message.confirm_schedule
                notiData.title = confirm_schedule.title;
                notiData.body = confirm_schedule.body;
            }
            if (status == -1) {
                notiData = {
                    title : "Lịch khám của bạn đã bị khóa.",
                    body : "Lịch khám của bạn đã bị khóa, chi tiết xin liên hệ bộ hỗ trợ đễ biết thêm chi tiết."
                }
                if(notification_message && notification_message.reject_schedule){
                    var reject_schedule =  notification_message.reject_schedule
                    notiData.title = reject_schedule.title;
                    notiData.body = reject_schedule.body;
                }
            }
            notiData.type = 28;
            notiData.extra = {
                schedule : schedule_id
            }
            notiData.os = tokenInfo.os;
            PushNotification.SendNotification(notiData,tokenInfo.token,function (err,result) {
                if(err){
                    logger.error(err);
                    Helper.ConsoleLog(err);
                    return;
                }
                Helper.ConsoleLog(result);
            })
        })
    }
}

module.exports = ScheduleController;