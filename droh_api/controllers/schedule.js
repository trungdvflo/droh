/**
 * Created by Admin on 4/19/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
    var Helper = require('../helper/helper');
    var Error = require('../helper/error');
    var mongoose = require('mongoose');
    var GoogleMapHelper = require('../helper/google-map');
    var UserModel = require("../models/user");
    var ScheduleModel = require('../models/schedule');
    var ProvinceModel = require('../models/province');
    var DistrictModel = require('../models/district');
    const OrderModel = require('../models/order').Model;
    const ScheduleAppModel = require('../schedule_appointment/appointment/schedule_appointment.model')
    const HospitalSource = require('../schedule_appointment/schedule.const').Sources
    const {BookOnlineExamModel} = require('../video_call_schedule/models')
    // Service
    var UserService = require('../service/user');
    var InvoiceService = require('../service/invoice');
    var logger = require('../helper/logger');
    var logController = {
        funcName: "",
        fileName: "schedule",
        type: "Controller"
    }
    var Validator = require('../helper/validator');
    var logObj = "";

    const _getTakebloods = async (userId) => {
        const queryCond = {
            categoryType: 'take_blood',
            order_status: {$nin: ['expired', 'cancel', 'refund', 'done']},
            user: userId
        }
        const selectFields = {
            _id: 1,
            source: 1,
            'takeblood_info.date_appointment': 1,
            'takeblood_info.time_appointment': 1,
            'takeblood_info.address': 1
        }
        const data = (await OrderModel.find(queryCond).select(selectFields).lean()).map(orderItem => {
            const result = {
                _id: orderItem._id,
                type: 'take_blood',
                service_name: 'Khám/Xét nghiệm tại nhà',
                title: 'Gói khám lấy máu tại nhà',
                address: orderItem.takeblood_info.address,
                date: orderItem.takeblood_info.date_appointment,
                time: orderItem.takeblood_info.time_appointment,
                url: ''
            }
            const hosInfo = HospitalSource.find(hosItem => hosItem.key === orderItem.source);
            if(hosInfo){
                result['url'] = hosInfo.image || HospitalSource[0]['image']
            }
            return result;
        })
        return data;
    }

    const _getScheduleApps = async (userId) => {
        const queryCond = {
            user: userId,
            status: {$nin: ["done", "fail",'refund','cancel','expire']}
        }
        const selectFields = {
            _id: 1,
            source: 1,
            time: 1,
            appoint_date: 1
        }
        const data = (await ScheduleAppModel.find(queryCond).select(selectFields).lean()).map(dtItem => {
            const result = {
                _id: dtItem._id,
                type: 'appt_hospital',
                service_name: 'Đặt khám tại bệnh viện',
                hospital_name: '',
                address: '',
                date: dtItem.appoint_date,
                time: dtItem.time || '',
                url: ''
            }
            const hosInfo = HospitalSource.find(hosItem => hosItem.key === dtItem.source);
            if(hosInfo){
                result['hospital_name'] = hosInfo.name;
                result['address'] = hosInfo.address;
                result['url'] = hosInfo.image
            }
            return result;
        })
        return data;
    }

    const _getCallSchedule = async (userId) => {
        const queryCond = {
            user: userId,
            status: 'new',
            payment_status: 'paid'
        }
        const selectFields = {
            doctor: 1,
            created_time: 1,
            start_time: 1,
            end_time: 1,
            invoice: 1,
            profile: 1
        }
        let data = await BookOnlineExamModel.find(queryCond).populate({
            path: 'doctor',
            select: 'first_name last_name'
        }).populate({
            path: 'profile',
            select: 'first_name last_name sex relationship location birthday'
        }).select(selectFields).lean()
        data = [...data].map(examItem => {
            const result = {
                _id: examItem._id,
                type: 'call_video_schedule',
                service_name: 'Cuộc gọi video',
                title: 'Cuộc gọi video',
                doctor: examItem.doctor,
                start_time: examItem.start_time,
                end_time: examItem.end_time,
                invoice_id: examItem.invoice,
                profile: examItem.profile,
                created_time: examItem.created_time,
                url: HospitalSource[0]['image']
            }
            return result;
        })
        return data;
    }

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

                    if(query.begin_date){
                        options.begin_date = query.begin_date;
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

                    if(query.family_doctor){
                        options.family_doctor = query.family_doctor;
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
                                if (schedule && schedule.time_set)
                                    for (var l = 0; l < schedule.time_set.length; l++) {
                                        //Helper.ConsoleLog(" l:::" + l);
                                        if (schedule.appointment_schedules) {
                                            for (var p = 0; p < schedule.appointment_schedules.length; p++) {
                                                var appointment_schedule = schedule.appointment_schedules[p];
                                                if (schedule.time_set[l] && schedule.time_set[l].to && schedule.time_set[l].from){
                                                    var dateSelect = new Date(options.date);
                                                    if(dateSelect.getTime() < appointment_schedule.from.getTime()){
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
                                                                //Helper.ConsoleLog("time set");
                                                                //Helper.ConsoleLog(schedule.time_set);
                                                            }
                                                        }else {
                                                            //Helper.ConsoleLog("time set");
                                                            //Helper.ConsoleLog(schedule.time_set);
                                                        }
                                                    }
                                                }
                                            }
                                        }else {
                                            // No thing to do
                                            break;
                                        }

                                        if(schedule.time_set.length ==0){
                                            var dateSelect = new Date(options.date);
                                            if (dateSelect.getDay() == schedule.day_of_week){
                                                result.splice(i, 1);
                                                i--;
                                            }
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
                var query = req.query;
                var options = {};
                if(!param || !param.id){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("001" , "Request invalid format"));
                    return;
                }
                ScheduleModel.FindByOneID(param.id, async function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    result = JSON.parse(JSON.stringify(result));
                    var invoicePrePay = null;
                    var invoicePostPaid = null;
                    if (result.length > 0)
                        result = result[0]
                    var checkInvoice = query.checkinvoice || headers.checkinvoice;
                    if(checkInvoice){
                        invoicePrePay = await InvoiceService.checkPromotionForSchedule(req.user._id,result._id,'prepay');
                        invoicePostPaid = await InvoiceService.checkPromotionForSchedule(req.user._id,result._id,'postpaid');
                    }
    
                    result.invoice = invoicePrePay;     
                    result.invoicePostPaid = invoicePostPaid;              
                    Helper.ResponseFormat(res, true, [result]);

                    //Helper.ResponseFormat(res, true, result)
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
                var query = req.query;
                var options = {}
                var condition  = {}

                if(!param || !param.id){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("001" , "Request invalid format"));
                    return;
                }

                condition["doctor._id"] =  mongoose.Types.ObjectId(param.id)

                ScheduleModel.FindByOption(condition,function (err, result) {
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
                    var originalSchedule = null
                    if(result.length > 0){
                        isExisted = true
                        updateIdSchedule = result[0];
                        originalSchedule = updateIdSchedule.schedule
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
                                    if(originalSchedule){
                                        for (var i =0; i < data.schedule.length;i++){
                                            var schedule = data.schedule[i];
                                            for (var j =0 ; j < originalSchedule.length;j++){
                                                var oriSchedule = originalSchedule[j];
                                                if(schedule.day_of_week == oriSchedule.day_of_week && oriSchedule.appointment_schedules){
                                                    data.schedule[i].appointment_schedules =  oriSchedule.appointment_schedules;
                                                }
                                            }
                                        }
                                    }

                                    var newSchedule = {
                                        doctor: doctorInfo._id,
                                        schedule: data.schedule,
                                        areas: data.areas,
                                        province : data.province,
                                        district : data.district,
                                        ward : data.ward,
                                        address : data.address,
                                        status : -1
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

                        console.log("Google location =====",result[0].administrativeLevels)
                        //Helper.ConsoleLog(!result[0].administrativeLevels)

                        DistrictModel.FindByName(result[0].administrativeLevels.level2short,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            if (result.length ==0){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("SCH003", "Location not found"));
                                return;
                            }

                            console.log("location ====== ",result[0]);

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
                                //"areas.district.district_id": location.district_id,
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

                                console.log("doctor count ==== ",result.length)

                                // Access raditus
                                var radius = "200000" // 5000 m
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
                var limitDateTo = Helper.GetCurrentDate();
                var limitDateFrom = Helper.GetCurrentDate();

                if(query){
                    if(query.start_date){
                        options.start_date = query.start_date
                        limitDateTo = new Date(options.start_date);
                        limitDateFrom = new Date(options.start_date);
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

                    if(query.family_doctor){
                        options.family_doctor = query.family_doctor;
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
                    /*    if(i > 0){
                            next_date.setHours(0,0,0);
                        }*/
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
                    var endDate = days[days.length - 1];

                    //Helper.ConsoleLog(days[0]);

                    Helper.ConsoleLog(result.length);
                    limitDateTo.setHours(0,0,0);
                    limitDateTo.setDate(limitDateTo.getDate() + 8);


                    limitDateFrom.setHours(0,0,0);

                    Helper.ConsoleLog("limitDateTo");
                    Helper.ConsoleLog(limitDateTo);
                    Helper.ConsoleLog("limitDateFrom");
                    Helper.ConsoleLog(limitDateFrom);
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
                                        if(schedule && (((scheduleData.active_time && scheduleData.expire_time) &&  days[k].getTime() >= scheduleData.active_time.getTime() && days[k].getTime() <= scheduleData.expire_time.getTime())
                                            ||(scheduleData.repeat_week && scheduleData.repeat_week == 1  ))){
                                            //Helper.ConsoleLog(days[k].getDay())
                                            if(schedule.day_of_week && schedule.day_of_week == days[k].getDay()) {
                                                //Helper.ConsoleLog("k ====:"+ k);
                                                for (var l = 0; l < schedule.time_set.length; l++) {
                                                    //Helper.ConsoleLog(" l:::" + l);
                                                    //Helper.ConsoleLog(schedule.time_set[l]);
                                                    if (schedule.appointment_schedules) {
                                                        for (var p = 0; p < schedule.appointment_schedules.length; p++) {
                                                            var appointment_schedule = schedule.appointment_schedules[p];
                                                            // Check date excluse
                                                            if (schedule.time_set[l] && schedule.time_set[l].from &&  schedule.time_set[l].to){
                                                                //if( appointment_schedule.from.getTime() >= days[0].getTime() && appointment_schedule.from.getTime() <= days[days.length -1].getTime()){

                                                                if( appointment_schedule.from.getTime() >= limitDateFrom.getTime() && appointment_schedule.from.getTime() <= limitDateTo.getTime()){
                                                                    Helper.ConsoleLog("appointment_schedule from");
                                                                    Helper.ConsoleLog(appointment_schedule.from);
                                                                //if(true){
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
                                                                          /*  Helper.ConsoleLog("time set");
                                                                            Helper.ConsoleLog(schedule.time_set);*/
                                                                        }
                                                                    }else {
                                                                      /*  Helper.ConsoleLog("time set");
                                                                        Helper.ConsoleLog(schedule.time_set);*/
                                                                    }
                                                                }
                                                            }

                                                        }
                                                    }else {
                                                        // No thing to do
                                                        break;
                                                    }
                                                }

                                                // Add into array
                                                for (var l = 0; l < schedule.time_set.length; l++) {
                                                    //Helper.ConsoleLog("timeSchedules index add: " + l);
                                                    timeSchedules.push({
                                                        date: days[k],
                                                        day_of_week: schedule.day_of_week,
                                                        from_time: schedule.time_set[l].from,
                                                        to_time: schedule.time_set[l].to
                                                    })
                                                    //Helper.ConsoleLog("timeSchedules");
                                                    //Helper.ConsoleLog(timeSchedules);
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
                    var arrayTest = []
                    var arrayAdd = []
                    for (var i =0;i <timeSchedules.length;i++){
                        switch (timeSchedules[i].day_of_week)
                        {
                            case 0:
                                if(weekSchedule.length > 0){
                                    var updateSchedule = {};
                                    var isExisted = false;
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 0){
                                           /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                            }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                                updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                updateSchedule.from_time = timeSchedules[i].from_time
                                                updateSchedule.to_time = timeSchedules[i].to_time
                                            }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                            }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }


                                            //Helper.ConsoleLog(weekSchedule);
                                        }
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
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 1){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }


                                            //Helper.ConsoleLog(weekSchedule);
                                        }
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
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 2){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }


                                            //Helper.ConsoleLog(weekSchedule);
                                        }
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
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 3){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }


                                            //Helper.ConsoleLog(weekSchedule);
                                        }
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
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 4){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }

                                            //Helper.ConsoleLog(weekSchedule);
                                        }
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
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 5){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }


                                            //Helper.ConsoleLog(weekSchedule);
                                        }
                                    }

                                    if(!isExisted){
                                        weekSchedule.push(timeSchedules[i])
                                    }
                                }else{
                                    weekSchedule.push(timeSchedules[i])
                                }

                                break;
                            case 6:
                                arrayTest.push(timeSchedules[i])
                                if(weekSchedule.length > 0){
                                    var updateSchedule = {};
                                    var isExisted = false;
                                    for(var j =0;j< weekSchedule.length;j++){
                                        if(weekSchedule[j].day_of_week == 6){
                                            /* if (timeSchedules[i].from_time < weekSchedule[j].from_time ){
                                             weekSchedule[j].from_time = timeSchedules[i].from_time;
                                             }else if(timeSchedules[i].from_time > weekSchedule[j].to_time){
                                             updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                             updateSchedule.from_time = timeSchedules[i].from_time
                                             updateSchedule.to_time = timeSchedules[i].to_time
                                             }else if(timeSchedules[i].to_time > weekSchedule[j].to_time){
                                             weekSchedule[j].to_time = timeSchedules[i].to_time;
                                             }*/
                                            var addNew = false;
                                            if ( weekSchedule[j].from_time >= timeSchedules[i].from_time &&  weekSchedule[j].from_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].from_time = timeSchedules[i].from_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if ( weekSchedule[j].to_time >= timeSchedules[i].from_time &&  weekSchedule[j].to_time <= timeSchedules[i].to_time){
                                                weekSchedule[j].to_time = timeSchedules[i].to_time;
                                                isExisted = true;
                                                addNew = true;
                                            }

                                            if(!addNew){
                                                if(weekSchedule[j].from_time < timeSchedules[i].from_time && timeSchedules[i].to_time <  weekSchedule[j].to_time ){
                                                    isExisted = true;
                                                }else {
                                                    updateSchedule.day_of_week = timeSchedules[i].day_of_week;
                                                    updateSchedule.from_time = timeSchedules[i].from_time
                                                    updateSchedule.to_time = timeSchedules[i].to_time
                                                }
                                            }

                                            //Helper.ConsoleLog(weekSchedule);
                                        }
                                    }


                                    if(!isExisted){
                                        arrayAdd.push(timeSchedules[i]);
                                        weekSchedule.push(timeSchedules[i])
                                    }
                                }else{
                                    arrayAdd.push(timeSchedules[i]);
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

                    if(query.family_doctor){
                        options.family_doctor = query.family_doctor;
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

                    //Helper.ConsoleLog(result);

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
                    var config_time = 60;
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

                                            schedule.appointment_schedules.sort(function (a,b) {
                                                return a.from - b.from
                                            })

                                            for (var l =0;l < schedule.time_set.length;l++){
                                                var offset = schedule.time_set[l].to - schedule.time_set[l].from;
                                                if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                    Helper.ConsoleLog("offset before");
                                                    Helper.ConsoleLog(offset);
                                                    //Helper.ConsoleLog("time_set from");
                                                    //Helper.ConsoleLog(schedule.time_set[l].from);
                                                }
                                                for (var m =0;m < schedule.appointment_schedules.length;m++){
                                                    var appointment = schedule.appointment_schedules[m];
                                                    if (appointment && appointment.from && appointment.to){
                                                        if(appointment.from.getDate() == days[j].getDate()
                                                            && appointment.from.getMonth() == days[j].getMonth()
                                                            && appointment.from.getFullYear() == days[j].getFullYear()){
                                                          /*  if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                Helper.ConsoleLog(appointment.from)
                                                            }*/

                                                            var app_from = appointment.from.getHours() * 60 + appointment.from.getMinutes();
                                                            var app_to = appointment.to.getHours() * 60 + appointment.to.getMinutes();
                                                            if (app_from >= schedule.time_set[l].from && schedule.time_set[l].to > app_from){

                                                                var app_offset = app_to - app_from;
                                                              /*  if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                    Helper.ConsoleLog("app_offset")
                                                                    Helper.ConsoleLog(app_offset)
                                                                }*/

                                                                if ((app_from - schedule.time_set[l].from) <= config_time){
                                                                    app_offset += (app_from - schedule.time_set[l].from);
                                                                  /*  if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                        Helper.ConsoleLog("from")
                                                                        Helper.ConsoleLog(app_from - schedule.time_set[l].from)
                                                                    }*/

                                                                }

                                                                if (( schedule.time_set[l].to -app_to) <= config_time && ( schedule.time_set[l].to -app_to) >0){
                                                                    app_offset += ( schedule.time_set[l].to -app_to);
                                                                  /*  if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                        Helper.ConsoleLog("to")
                                                                        Helper.ConsoleLog(schedule.time_set[l].to -app_to)
                                                                    }*/

                                                                }

                                                                if(m > 0){
                                                                    var app_to_before =schedule.appointment_schedules[m-1].to.getHours() * 60 + schedule.appointment_schedules[m-1].to.getMinutes();
                                                                   /* if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                        Helper.ConsoleLog("app_to_before")
                                                                        Helper.ConsoleLog(app_to_before)
                                                                        Helper.ConsoleLog("app_from")
                                                                        Helper.ConsoleLog(app_from)
                                                                        Helper.ConsoleLog(app_from - app_to_before)
                                                                    }*/
                                                                    if ((app_from - app_to_before) <= (config_time + 1)){
                                                                        app_offset += (app_from - app_to_before);
                                                                        if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                                            Helper.ConsoleLog("between")
                                                                            Helper.ConsoleLog(app_from - app_to_before)
                                                                        }
                                                                    }
                                                                }

                                                                offset = offset - app_offset;
                                                            }
                                                        }

                                                    }

                                                }

                                                //if(offset > 0){
                                                totalMinSchedule += offset;
                                                if ( days[j].getDate() == 21 && days[j].getMonth() == 8){
                                                    Helper.ConsoleLog("offset after")
                                                    Helper.ConsoleLog(offset)
                                                    Helper.ConsoleLog("totalMinSchedule")
                                                    Helper.ConsoleLog(totalMinSchedule)

                                                }
                                                //}

                                            }

                                           /* if(schedule.appointment_schedules){
                                                for (var l =0;l < schedule.appointment_schedules.length;l++){
                                                    var from_min =  schedule.appointment_schedules[l].from.getHours() * 60 +  schedule.appointment_schedules[l].from.getMinutes();
                                                    var to_min = schedule.appointment_schedules[l].to.getHours() * 60 +  schedule.appointment_schedules[l].to.getMinutes();
                                                    //Helper.ConsoleLog(from_min);

                                                    var offset = to_min - from_min;

                                                    if(offset > 0){
                                                        totalMinInAppointment += offset;
                                                    }
                                                }
                                            }*/

                                            //Helper.ConsoleLog("totalMinSchedule")
                                            //Helper.ConsoleLog(totalMinSchedule)
                                            if (totalMinSchedule >= config_time){
                                                list.push(days[j]);
                                            }

                                           /* if((totalMinSchedule - totalMinInAppointment) > 60){
                                                list.push(days[j]);
                                            }*/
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

                    Helper.ResponseFormat(res,true,list,{});
                },options)

            }catch (ex){
                logger.error(ex, logObj);
                Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
                Helper.ConsoleLog(ex);
            }
        },
        GetSummaryList: async function(req, res, next){
            try {
                const userId = req.user._id;
                if(!userId){
                    return Helper.exceptionHandler(res, new Error('userId is required !'))
                }
                const [take_blood, schedule_appointment, call_schedule] = await Promise.all([_getTakebloods(userId), _getScheduleApps(userId), _getCallSchedule(userId)]);
                let finalResult = take_blood.concat(schedule_appointment)
                finalResult = [...finalResult].concat(call_schedule)
                return Helper.ResponseFormat(res, true, finalResult)
            } catch (error) {
                return Helper.exceptionHandler(res, error)
            }
        }
    }

    module.exports = ScheduleController;