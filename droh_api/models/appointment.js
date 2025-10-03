/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "appointment",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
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

//var appointmentModel = mongoose.model('Appointment',appointmentSchema,'appointments')
try {
    var appointmentModel = require('../schema/index')["appointment"];
    //console.log(UserModelDB)
    var InvoiceModel = require("./invoice");
    //console.log(InvoiceModel)
} catch (ex) {
    console.log(ex);
}


var Appointment = {
    GetList : function (callback,options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!",logObj);
        try{
            var showAll = false;
            var limitRecord = 100;
            var offset = 0;
            var condition = {
                deleted : { $ne : 1  }
            }
            var sort = {}
            var customSort = false;
            if(options) {
                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }

                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit
                }

                if (options.status){
                    condition.status = parseInt(options.status);
                }

                if (options.doctor){
                    condition["doctor._id"] = mongoose.Types.ObjectId(options.doctor)  ;
                }

                if (options.patient){
                    condition["patient._id"] = mongoose.Types.ObjectId(options.patient);
                }

                if(options.payment){
                    condition.payment_type =  parseInt(options.payment);
                }

                if(options.district){
                    condition['location.district.district_id'] =  parseInt(options.district);
                }

                if(options.date) {
                    Helper.ConsoleLog(options.date);
                    var searchDateFrom = new Date(options.date);
                    searchDateFrom.setHours(0,0,0,0);
                    //searchDateFrom.setMinutes(0);
                    var searchDateTo = new Date(options.date);
                    searchDateTo.setHours(23,59,59,0);
                   // searchDateTo.setMinutes(59);
                    condition.$and = [
                        {
                            appointment_time: {
                                $gte: searchDateFrom
                            }
                        },
                        {
                            appointment_time: {
                                $lte: searchDateTo
                            }
                        }
                    ]
                }

                if(options.sort_field){
                    sort[options.sort_field] = -1
                    customSort = true;
                }
            }

            if(!customSort){
                sort["appointment_time"] = -1
            }

            if(showAll){
                limitRecord = 1000;
                offset = 0;
            }else{
                limitRecord = limit;
            }

            Helper.ConsoleLog(limitRecord);
            Helper.ConsoleLog(offset);
            var fields = {
                "_id" : 1,
                "phone":1,
                "note": 1,
                "first_name" : 1,
                "last_name" : 1,
                "appointment_time": 1,
                "created_time": 1,
                "status": 1,
                "payment_type": 1,
                "amount": 1,
                "discount": 1,
                "total": 1,
                "reason" : 1,
                "code" : 1,
                "location": 1,
                "patient._id" : 1,
                "patient.username" : 1,
                "patient.avatar._id" : 1,
                "patient.first_name" : 1,
                "patient.last_name" : 1,
                "doctor._id" : 1,
                "doctor.avatar._id" : 1,
                "doctor.username" : 1,
                "doctor.first_name" : 1,
                "doctor.last_name" : 1,
                "doctor.doctor_profile.specialities._id" : 1,
                "doctor.doctor_profile.specialities.name" : 1,
                "doctor.doctor_profile.doctor_title" : 1,
                "doctor_refer.speciality._id" : 1,
                "doctor_refer.speciality.name" : 1,
                "doctor_refer.note" : 1,
            }


            Helper.ConsoleLog(JSON.stringify(condition));
            var query =  appointmentModel.aggregate([
                {
                    $lookup : {
                        from: "users",
                        localField: "doctor",
                        foreignField: "_id",
                        as: "doctor"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "specialities",
                        localField: "doctor.doctor_profile.specialities",
                        foreignField: "_id",
                        as: "doctor.doctor_profile.specialities"
                    }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "doctor.avatar",
                        foreignField: "_id",
                        as: "doctor.avatar"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "users",
                        localField: "patient",
                        foreignField: "_id",
                        as: "patient"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$patient",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "patient.avatar",
                        foreignField: "_id",
                        as: "patient.avatar"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$patient.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "specialities",
                        localField: "doctor_refer.speciality",
                        foreignField: "_id",
                        as: "doctor_refer.speciality"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor_refer.speciality",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $match : condition
                },
                {
                    $sort : sort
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

                callback(null,result);
            })

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var condition = {
                _id : mongoose.Types.ObjectId(id),
                deleted : { $ne : 1  }
            }
            var query =  appointmentModel.aggregate([
                {
                    $lookup : {
                        from: "users",
                        localField: "doctor",
                        foreignField: "_id",
                        as: "doctor"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "specialities",
                        localField: "doctor.doctor_profile.specialities",
                        foreignField: "_id",
                        as: "doctor.doctor_profile.specialities"
                    }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "doctor.avatar",
                        foreignField: "_id",
                        as: "doctor.avatar"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "users",
                        localField: "patient",
                        foreignField: "_id",
                        as: "patient"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$patient",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "images",
                        localField: "patient.avatar",
                        foreignField: "_id",
                        as: "patient.avatar"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$patient.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup : {
                        from: "specialities",
                        localField: "doctor_refer.speciality",
                        foreignField: "_id",
                        as: "doctor_refer.speciality"
                    }
                },
                {
                    $unwind:
                        {
                            path: "$doctor_refer.speciality",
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

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            callback(ex);
        }
    },
    FindOneByIDV2 : function (id) {
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        return new Promise(function(resolve,reject){
            try{
                var condition = {
                    _id : mongoose.Types.ObjectId(id),
                    deleted : { $ne : 1  }
                }
                var query =  appointmentModel.aggregate([
                    {
                        $lookup : {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "doctor"
                        }
                    },
                    {
                        $unwind:
                            {
                                path: "$doctor",
                                preserveNullAndEmptyArrays: true
                            }
                    },
                    {
                        $lookup : {
                            from: "specialities",
                            localField: "doctor.doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor.doctor_profile.specialities"
                        }
                    },
                    {
                        $lookup : {
                            from: "images",
                            localField: "doctor.avatar",
                            foreignField: "_id",
                            as: "doctor.avatar"
                        }
                    },
                    {
                        $unwind:
                            {
                                path: "$doctor.avatar",
                                preserveNullAndEmptyArrays: true
                            }
                    },
                    {
                        $lookup : {
                            from: "users",
                            localField: "patient",
                            foreignField: "_id",
                            as: "patient"
                        }
                    },
                    {
                        $unwind:
                            {
                                path: "$patient",
                                preserveNullAndEmptyArrays: true
                            }
                    },
                    {
                        $lookup : {
                            from: "images",
                            localField: "patient.avatar",
                            foreignField: "_id",
                            as: "patient.avatar"
                        }
                    },
                    {
                        $unwind:
                            {
                                path: "$patient.avatar",
                                preserveNullAndEmptyArrays: true
                            }
                    },
                    {
                        $lookup : {
                            from: "specialities",
                            localField: "doctor_refer.speciality",
                            foreignField: "_id",
                            as: "doctor_refer.speciality"
                        }
                    },
                    {
                        $unwind:
                            {
                                path: "$doctor_refer.speciality",
                                preserveNullAndEmptyArrays: true
                            }
                    },
                    {
                        $match : condition
                    }
                ],function (err,result) {
                    if(err){
                        reject(err);
                        logger.error(err,logObj);
                        Helper.ConsoleLog(err);
                        return;
                    }
                    if(result.length > 0){
                        resolve(result[0]);
                    }else{
                        resolve(null)
                    }
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                reject(ex);
            }
        })
      
    },
    UpdateByID : function (condition,updateInfo,callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!",logObj);
        try{
            appointmentModel.update(condition,{ $set : updateInfo },{ multi : true },function (err,result) {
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
    Create : function (appointment,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            appointmentModel.create(appointment,function (err,result) {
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
    GetDistrict : function (callback,options) {
        logModel.funcName = "GetDistrict";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetDistrict!!!",logObj);
        try{
            var condition = {
                deleted : { $ne : 1 },
                "location.district.district_id" : { $ne : null }
            }

            if(options){
                if(options.doctor){
                    condition["doctor"]  = mongoose.Types.ObjectId(options.doctor)
                }

                if(options.patient){
                    condition["patient"]  = mongoose.Types.ObjectId(options.patient)
                }
            }

            appointmentModel.aggregate([
                {
                    $match : condition
                },
                {
                    $group : {
                        _id : "$location.district.district_id",
                        district_id : { $last : "$location.district.district_id" },
                        vi_name : { $last : "$location.district.vi_name" },
                        en_name : { $last : "$location.district.en_name" }
                    }
                }
            ],function (err,result) {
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
    }
}

module.exports = Appointment;

