var ExportHelper = require("../helper/export_helper")
var userModel = require('../models/user')
var db = require("../models/db")

try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "paraclinical",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var paraclinicalSchema = new Schema({
        doctor : {
            type : Schema.Types.ObjectId,
            ref : "User"
        },
        patient : {
            type : Schema.Types.ObjectId,
            ref : "User"
        },
        services : [ new Schema({
            service_id: Number,
            code : String,
            code_insurance : String,
            payment_type: String,
            item_type: String,
            vi_name: String,
            en_name: String,
            normal_price: Number,
            insurance_price: Number,
            insurance_name : String,
            service_group_id: Number,
            vi_group_name: String,
            en_group_name: String,
            status_pac : Number,
            pac_result : {

            }
        })],
        total : Number,
        total_credit : Number,
        money_per_credit : Number,
        note : String,
        status : Number,
        simple_code : String,
        appointment_date : {
            type :Date
        },
        room : {
            type : Schema.Types.ObjectId,
            ref : "Room"
        },
        call_history : {
            type : Schema.Types.ObjectId,
            ref : "CallHistory"
        },
        created_time : Date,
        modified_time : Date
    })

    //var paraclinicalModel = mongoose.model("Paraclinical",paraclinicalSchema,"paraclinical");
    try{
        var paraclinicalModel  = require('../schema')['paraclinical']
    }catch(ex){
        console.log(ex);
    }
    
    //var userModel = require('./user')
    //var roomModel = require('./room-list')
    //var CallHistory = require('./call_history')
    var limit = 25
    var Paraclinical = {
        Model : paraclinicalModel,
        GetAll : function (callback,options) {
            logModel.funcName = "GetAll"
            logObj = Helper.NewObjLogType(logModel)
            logger.info("call GetAll!!!",logObj)
            try {
                var query = paraclinicalModel.find().sort({ created_time : -1}).populate([
                    { path : 'doctor'  },
                    { path : 'patient' },
                    { path : 'call_history' , select : ["room"] },
                    { path : 'room' , select : ["room"] }
                ])
                query.select('-services.pac_result.risData.images.url')
                query.select('-services.pac_result.risData.reportUrl.url')
                query.exec(function (err,result) {
                    if(err) {
                        Helper.ConsoleLog(err)
                        logger.error(err,logObj)
                        callback(err)
                        return
                    }
                    callback(null,result)
                })
            } catch (ex) {
                Helper.ConsoleLog(ex)
                logger.error(ex,logObj)
                callback(ex)
            }
        },
        GetListAndCount: function (callback, options) {
            return paraclinicalModel.count(options.condition).populate(options.populate).exec(function (err, total) {
                if(err)
                    return callback(err)
                var returnValue = {
                    total : total,
                    pages : Math.ceil(total/limit),
                    page_size : limit
                }
                var arrIds = null
                function get(getCallback, moreOption) {
                    if(moreOption && options.condition.$or) {
                        arrIds = options.patientdoctor.map(function(item){ return mongoose.Types.ObjectId(item._id) })
                        options.condition.$or.push({ doctor : {$in: arrIds }} )
                        options.condition.$or.push({ patient : {$in: arrIds }} )
                    }
                    return paraclinicalModel.find( options.condition )
                        .sort(options.sort)
                        .populate(options.populate)
                        .select(options.fields || null)
                        .skip(options.offset)
                        .limit(options.limit)
                        .exec(function(err, list) {
                            if(err) {
                                return getCallback(err)
                            }
                            returnValue.list = list
                            getCallback(null, returnValue)
                    })
                }
                get(callback, (options || null))
            })
        },
        getSearchParams: function(searchvalue) {
            if(searchvalue=='')
                return {deleted : { $ne: 1 }};
            return { 
                $or : [
                    { first_name: new RegExp(searchvalue, 'i') },
                    { last_name: new RegExp(searchvalue, 'i') }
                ],
                deleted : { $ne: 1 }
            }
        },
        GetListAndPrint: function (callback, options) {
            var arrIds = null
            function get(getCallback, moreOption) {
                if(moreOption && options.condition.$or) {
                    arrIds = options.patientdoctor.map(function(item){ return mongoose.Types.ObjectId(item._id) })
                    options.condition.$or.push({ doctor : {$in: arrIds }} )
                    options.condition.$or.push({ patient : {$in: arrIds }} )
                }
                return paraclinicalModel.find( options.condition )
                    .sort(options.sort)
                    .populate(options.populate)
                    .select(options.fields || null)
                    .exec(function(err, list) {
                        if(err)
                            return getCallback(err)
                        getCallback(null, { list : list })
                })
            }
            get(callback, (options || null))
        },
        /*ExportExcel: function (callback, options, response) {
            var status = [
                '',
                'Chờ xác nhận',
                'Chờ đến bênh viện',
                'Chờ đến bênh viện',
                'Chờ kết quả',
                'Hoàn thành'
            ]
            var payment = {
                '' : 'Chờ xác nhận',
                'before' : 'Trả trước',
                'after' : 'Trả sau'
            }
            return paraclinicalModel.find(options.condition)
                .sort(options.sort)
                .populate(options.populate)
                .select(options.fields || null)
                .skip(options.offset)
                .limit(options.limit)
                .exec(function(err, list) {
                    if(err)
                        return callback(err)
                var listCls = [];
                for(var i=0; i<list.length; i++) {
                    var patient = list[i].patient ? (list[i].patient.first_name + ' ' + list[i].patient.last_name) : ''
                    var doctor = list[i].doctor ? (list[i].doctor.first_name + ' ' + list[i].doctor.last_name) : ''
                    listCls.push({
                        'Bệnh nhân' : patient,
                        'Bác sĩ' : doctor,
                        'Tên' : list[i].services[0].vi_name,
                        'Nhóm' : list[i].services[0].vi_group_name,
                        'Chuẩn đoán' : list[i].diagnose || '',
                        'Trạng thái' : status[list[i].status],
                        'Hình thức thanh toán' : (list[i].services[0] && payment[list[i].services[0].payment_type]) ? payment[list[i].services[0].payment_type] : '',
                        'Ngày tạo' : list[i].created_time,
                        'Mã' : (list[i].services[0] && list[i].services[0].code) ? list[i].services[0].code : '',
                        'Mã khám' : (list[i].services[0] && list[i].services[0].simple_code) ? list[i].services[0].simple_code : '',
                        'Mã bảo hiểm y tế' : list[i].code_insurance
                    })                    
                }
                ExportHelper.writeExcel(listCls, options.filename, function (err,result) {
                    callback(listCls)
                })
            })
        },*/
        FindOneByID : function (id,callback) {
            logModel.funcName = "FindOneByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByID!!!",logObj);
            try{
                var query = paraclinicalModel.find({ _id : id}).populate([
                    { path : 'doctor' ,select : ["first_name" , "last_name", "sex", "birthday" , "avatar","address" , "ward", "district" ,"province","doctor_profile"]  , populate: {
                            path:  'doctor_profile.specialities',
                            model: 'speciality', select : ["name"]
                        }
                    },
                    { path : 'patient',select : ["first_name" , "last_name", "sex", "birthday" , "avatar","address" , "ward", "district" ,"province"] },
                    { path : 'call_history' , select : ["room"] },
                    { path : 'room' , select : ["room"] }
                ])
                query.select('-services.pac_result.risData.images.url');
                query.select('-services.pac_result.risData.reportUrl.url');
                query.exec(function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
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
        Create : function (paraclinical,callback) {
            logModel.funcName = "FindOneByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByID!!!",logObj);
            try{
                paraclinicalModel.create(paraclinical,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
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
        UpdateByID : function (id,paraclinical,callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!",logObj);
            try{
                paraclinicalModel.update({_id : id},{ $set : paraclinical},function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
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
        DeleteByID : function (id,callback) {
            logModel.funcName = "DeleteByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call DeleteByID!!!",logObj);
            try{
                paraclinicalModel.remove({_id : id},function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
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
        FindByOption : function (condition,callback,options) {
            logModel.funcName = "FindByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByOption!!!",logObj);
            try{
                var showAllDetail = false;
                if(options){
                    if(options.showAllDetail){
                        showAllDetail = true
                    }
                }

                var justGetID = true;
                if(!condition.status){
                    condition.status = {
                        $ne : -9
                    }
                }

                var query =  paraclinicalModel.find(condition)
                if (options && options.justShowID){
                    var query =  paraclinicalModel.find(condition)
                }
                /*if (justGetID){
                    query =  paraclinicalModel.find(condition,"_id")
                }*/

                var fieldUser = ["username","last_name","first_name","sex","his_info","birthday"]
                var listPopulate = []
                listPopulate.push({ path : 'doctor',select : fieldUser  });
                listPopulate.push( { path : 'patient',select : fieldUser });
                if(showAllDetail){
                    listPopulate.push( { path : 'call_history' });
                    listPopulate.push( { path : 'room' });
                }

                query.select('-services.pac_result.risData.images.url');
                query.select('-services.pac_result.risData.reportUrl.url');
                query.populate(listPopulate)
                query.exec(function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
                        return;
                    }

                    Helper.ConsoleLog(result);
                    callback(null,result);
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        FindNewCode : function (callback) {
            logModel.funcName = "FindNewCode";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindNewCode!!!",logObj);
            try{
                var query = paraclinicalModel.find({
                    simple_code : { $exists:true,$ne : null, $ne : ""}
                },{ simple_code : 1}).limit(1).sort({ created_time : 1 })
                query.exec(function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        callback(err);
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
        LookupCondition : function (condition,callback) {
            logModel.funcName = "LookupCondition";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call LookupCondition!!!",logObj);
            try{

            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        UpdateByOption : function (condition,updateInfo,callback) {
            logModel.funcName = "UpdateByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByOption!!!",logObj);
            try{
                condition.status = {
                    $ne : -9
                }
                paraclinicalModel.update(condition,{ $set : updateInfo },{ multi : true },function (err,result) {
                    if(err){
                        callback(err);
                        logger.error(err);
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
        FindByIDURL : function (id,callback) {
            logModel.funcName = "FindByIDURL";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByIDURL!!!",logObj);
            try{
                id = parseFloat(id);
                var query = paraclinicalModel.find({ 'services.pac_result.risData.images.id' : id });
                query.exec(function (err,result) {
                    if(err){
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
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
        FindReportPACByID : function (id,callback) {
            logModel.funcName = "FindReportPACByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindReportPACByID!!!",logObj);
            try{
                id = parseFloat(id);
                var query = paraclinicalModel.find({ $or : [{ 'services.pac_result.risData.reportUrl.id' : id},{ 'services.pac_result.labData.reportUrl.id' : id}] });
                query.exec(function (err,result) {
                    if(err){
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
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
        GetPaymentInfoByParaclinicalID : function (condition,callback) {
            logModel.funcName = "GetPaymentInfoByParaclinicalID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetPaymentInfoByParaclinicalID!!!",logObj);
            try{
                paraclinicalModel.aggregate([
                    { $match :condition  },
                    {
                        $lookup:
                            {
                                from: "payment_his",
                                localField: "_id",
                                foreignField: "cash_out.paraclinical",
                                as: "payment"
                            }
                    },
                    {
                        $unwind : { path : "$payment" , "preserveNullAndEmptyArrays": true}
                    },
                    {
                        $lookup:
                            {
                                from: "users",
                                localField: "patient",
                                foreignField: "_id",
                                as: "patient"
                            }
                    },
                    {
                        $unwind : { path : "$patient" , "preserveNullAndEmptyArrays": true}
                    },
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
                        $unwind : { path : "$doctor" , "preserveNullAndEmptyArrays": true}
                    },
                    {
                        $project : {
                            "patient._id" : 1,
                            "patient.username" : 1,
                            "patient.first_name" : 1,
                            "patient.last_name" : 1,
                            "patient.sex" : 1,
                            "patient.birthday" : 1,
                            "doctor._id" : 1,
                            "doctor.username" : 1,
                            "doctor.first_name" : 1,
                            "doctor.last_name" : 1,
                            "doctor.sex" : 1,
                            "doctor.birthday" : 1,
                            "status" : 1,
                            "total" : 1,
                            "payment.transaction" : 1,
                            "services" : 1,

                        }
                    }
                ],function (err,result) {
                    if(err){
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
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
        StatRevenueParaclinicalByDayMonthYear : function (callback) {
            logModel.funcName = "StatRevenueParaclinicalByDayMonthYear";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call StatRevenueParaclinicalByDayMonthYear!!!",logObj);
            try{
                var currentDate = Helper.GetCurrentDate();
                var strDate = Helper.FindDateFromToByType("day",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
                var strMonth = Helper.FindDateFromToByType("month",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())

                paraclinicalModel.aggregate([
                    { $match: { status : 5 } },
                    {
                        $group:{
                            _id : null,
                            total_cash : { $sum : "$total" },
                            total_day : { $sum : {
                                $cond : [ { $and : [
                                    { $gt : ["$modified_time",strDate.data.fromDate] },
                                    { $lt : ["$modified_time",strDate.data.toDate] }
                                ]
                                }, "$total",0 ]
                            }
                            },
                            total_month : { $sum : {
                                $cond : [ { $and : [
                                    { $gt : ["$modified_time",strMonth.data.fromDate] },
                                    { $lt : ["$modified_time",strMonth.data.toDate] }
                                ]
                                }, "$total",0 ]
                            }
                            }
                        }
                    },
                    {
                        $project : {
                            "total_cash" : 1,
                            "total_day" : 1,
                            "total_month" : 1,
                            "_id" : 1
                        }
                    }
                ],function (err,result) {
                    if(err){
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        return;
                    }

                    callback(null,{ count : result});
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        }
    } 

    module.exports = Paraclinical;
}catch (ex){
    Helper.ConsoleLog(ex);
}