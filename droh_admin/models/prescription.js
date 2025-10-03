/**
 * Created by Admin on 4/23/2017.
 */
try{
    var Helper = require('../helper/helper')
    var logger = require('../helper/logger')
    var OHCardHelper = require("../helper/oh_card")
    var ExportHelper = require("../helper/export_helper")
    var common = require("../service/common")
    var db = require('./db')
    
    var logModel = {
        funcName : "",
        fileName : "prescription",
        type : "model"
    }
    var logObj = "";
    var nconf = require("nconf");
    nconf.argv()
        .env()
        .file({ file: appRoot + '/config/config.json' });
    var limit = 25;
    if (nconf.get('paging_option')) {
        var paging_option = nconf.get('paging_option');
        if (paging_option.limit) {
            limit = paging_option.limit
        }
    }
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var prescriptionSchema = new Schema({
        doctor : {
            type : Schema.Types.ObjectId,
            ref : "User"
        },
        patient : {
            type : Schema.Types.ObjectId,
            ref : 'User',
        },
        prescription : [ new Schema({
            drug : {
                drug_material_id : Number,
                proprietary_name : String,
                original_name : String,
                price : Number,
                code : String,
                insurance_name : String,
                code_insurance : String
            },
            total_quantity : Number,
            days : Number,
            how_use : {
                morning : {
                    quantity : Number,
                    note : ""
                },
                afternoon : {
                    quantity : Number,
                    note : ""
                },
                evening : {
                    quantity : Number,
                    note : ""
                },
                night : {
                    quantity : Number,
                    note : ""
                }
            },
            unit : String,
            other_use : String,
            usage : String,
            note : String
        })],
        diagnose : String,
        summary_note : String,
        created_time : Date,
        modified_time : Date,
        type : Number,
        status : Number,
        total : Number,
        total_credit : Number,
        delivery_fee : Number,
        money_per_credit : Number,
        icd10 : [{
            code : {
                type : String
            },
            description : String
        }],
        room : {
            type : Schema.Types.ObjectId,
            ref : "Room"
        },
        call_history : {
            type : Schema.Types.ObjectId,
            ref : "CallHistory"
        },
        order_ticket_id : String,
        order_code : String,
        order_status : String,
        payment_type : {
            type : Number
        },
        created_by_web : Number,
        refund : [{
            type : Schema.Types.ObjectId,
            ref : "PaymentHis"
        }],
        deleted : Number,
        seq : Number,
        code : String
    },{versionKey : false})
    prescriptionSchema.pre('save',function(next){
        var self = this;
        if(self && self.isNew){
            //console.log("Pre new data !!!!s");
            OHCardHelper.GenCodeBySeq("prescriptions","seq","PC-",function(err,result){
                if(err){
                    callback(err);
                    return;
                }
    
                self.seq = result.seq;
                self.code = result.code;
                next()
            })
        }else{
            next();
        }
    })
    //var prescriptionModel = mongoose.model("Prescription",prescriptionSchema,"prescriptions")
    try{
        var prescriptionModel  = require('../schema')['prescription']
    }catch(ex){
        console.log(ex);
    }
    
    /*
        var userModel = require('./user');
        var roomModel = require('./room-list');
        var callHisModel = require('./call_history');
    */
    var nconf = require('nconf');
    // load config
    nconf.argv()
        .env()
        .file({  file: appRoot + '/config/config.json' });
    /*var limit = 25;
        if (nconf.get('paging_option')){
            var paging_option = nconf.get('paging_option');
            if (paging_option.limit){
                limit = paging_option.limit
            }
        }
    */
    var Prescription = {
        GetAll : function (callback,options) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!",logObj);
            try{
                var limit = 100;
                var offset = 0;
                var patient = null;
                var doctor = null;
                if (options){
                    if (options.page || options.page > 1)
                        offset = (options.page-1) + limit;
                    if(options.patient)
                        patient = options.patient;
                    if(options.doctor)
                        doctor = options.doctor;
                }

                var condition = {}
                if (patient)
                    condition.patient = patient
                if(doctor)
                    condition.doctor = doctor;
                var query =  prescriptionModel.find(condition);
                var fieldUser = ["username","last_name","first_name","sex"];
                query.limit(limit)
                if(options.page){
                    query.skip(offset);
                }
                query.sort({ modified_time : -1 })
                query.populate([
                    { path : "doctor", select : fieldUser },
                    { path : "patient", select : fieldUser }
                ])
                               
                query.exec(function (err,result) {
                    if (err){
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
        GetList : function(callback, options){
            logModel.funcName = "GetList";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetList!!!",logObj);
            try{
                var query = Prescription.getQuery(options)
                query.exec((err,result) => {
                    if(err){
                        callback(err);
                        logger.error(err,logObj);
                        Helper.ConsoleLog(err);
                        return;
                    }

                    callback(null,result)
                })
            }catch(ex){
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
                prescriptionModel.find({_id : id}).populate([
                    { path : "doctor" },
                    { path : "patient"}
                ])
                    .exec(function (err,result) {
                        if (err){
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            callback(err);
                            return;
                        }

                        callback(null,result);
                    })
            }catch (ex){
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        PushByID : function(id,pushOption,callback){
            logModel.funcName = "PushByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call PushByID!!!",logObj);
            try{
                prescriptionModel.update({_id : id},
                    { 
                        $addToSet: pushOption
                    }
                ,function(err,result){
                    if(err){
                        Helper.ConsoleLog(err);
                        callback(err);
                        logger.error(err,logObj);
                        return;
                    }

                    callback(null,result);
                })
            }catch(ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        Create : function (prescription,callback) {
            logModel.funcName = "Create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call Create!!!",logObj);
            try{
                prescriptionModel.create(prescription,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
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
                prescriptionModel.remove({_id : id},function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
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
        UpdateByID : function (id,prescription,callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!",logObj);
            try{
                prescriptionModel.update({_id : id},prescription,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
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
                var justGetID =true
                var fieldUser = ["username","last_name","first_name","sex"]
                var query = prescriptionModel.find(condition);
                if(justGetID){
                    query = prescriptionModel.find(condition,"_id");
                }

                if (options && options.showAll){
                    query = prescriptionModel.find(condition);
                }
                query.populate([
                    { path : "doctor",select : fieldUser },
                    { path : "patient",select : fieldUser }
                ])

                query.exec(function (err,result) {
                    //console.log('FindByOption--------------------------', result);
                    if (err){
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
        ReportPrescriptionByOption : function (condition,callback,options) {
            logModel.funcName = "ReportPrescriptionByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call ReportPrescriptionByOption!!!",logObj);
            try{
                prescriptionModel.count(condition,function (err,result) {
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
        },
        FindAllInfoByID : function (id,callback) {
            logModel.funcName = "FindAllInfoByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindAllInfoByID!!!",logObj);
            try{
                id = mongoose.Types.ObjectId(id);
                prescriptionModel.aggregate([
                    { $match : { _id :  id } },
                    {
                        $lookup : {
                            from: "payment_his",
                            localField: "_id",
                            foreignField: "cash_out.prescription",
                            as: "payment"
                        }
                    },
                    {
                        $unwind : { path : "$payment" , preserveNullAndEmptyArrays: true   }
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
                        $unwind : { path : "$patient" , preserveNullAndEmptyArrays: true   }
                    },
                    {
                        $lookup : {
                            from: "users",
                            localField: "doctor",
                            foreignField: "_id",
                            as: "doctor"
                        }
                    },
                    {
                        $unwind : { path : "$doctor" , preserveNullAndEmptyArrays: true   }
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
        UpdateByIdAndFind : function (id,updateInfo,callback) {
            logModel.funcName = "UpdateByIDAndFind";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByIDAndFind!!!",logObj);
            try{
                prescriptionModel.findOneAndUpdate({ _id : id},{ $set : updateInfo },{ new : true },function (err,result) {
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
        FindOptionV2 : function (condition,callback,options) {
            logModel.funcName = "FindOptionV2";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOptionV2!!!",logObj);
            try{
                var fields = {
                    "doctor.password" : 0,
                    "patient.password" : 0
                }

                prescriptionModel.aggregate([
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
                        $unwind : {
                            path : "$doctor",
                            preserveNullAndEmptyArrays : true
                        }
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
                        $unwind : {
                            path : "$patient",
                            preserveNullAndEmptyArrays : true
                        }
                    },
                    {
                        $match:  condition
                    },
                    {
                        $project : fields
                    }
                ],function (err,result) {
                    if (err){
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
        GetPageCount : function (callback,options) {
            logModel.funcName = "GetPageCount";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetPageCount!!!",logObj);
            try{
                var showAll = false;
                //var limitRecord = 100;
                var offset = 0;
                var conditionSearch = {}
                var condition = {
                    deleted : { $ne : 1  }
                }
                var sort = { created_time  : -1 }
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
    
                    if(options.from){
                        if(condition["$and"]){
                            condition["$and"].push(
                                {
                                    'created_time' : { $gte : new Date(options.from) }
                                }
                            )
                        }else {
                            condition["$and"]= [
                                {
                                    'created_time' : { $gte :  new Date(options.from) }
                                }
                            ]
                        }
                    }
    
                    if(options.to){
                        if(condition["$and"]){
                            condition["$and"].push(
                                {
                                    'created_time' : { $lte :  new Date(options.to) }
                                }
                            )
                        }else{
                            {
                                condition["$and"] = [
                                    {
                                        'created_time' : { $lte :  new Date(options.to) }
                                    }
                                ]
                            }
                        }
                    }
    
                    if(options.search){
                        conditionSearch = {
                            $text : { $search : "\"" + options.search  +"\""  }
                        }
                    }
    
    
                }
    
                if(showAll){
                    limitRecord = 1000;
                    offset = 0;
                }else{
                    limitRecord = limit;
                }
    
                var fields = {
                    "patient.username" : 0
                }
    
    
                Helper.ConsoleLog(JSON.stringify(condition));
                prescriptionModel.aggregate()
                .match(conditionSearch)
                .lookup({
                    from: "users",
                    localField: "doctor",
                    foreignField: "_id",
                    as: "doctor"
                })
                .unwind({
                    path: "$doctor",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "users",
                    localField: "patient",
                    foreignField: "_id",
                    as: "patient"
                })
                .unwind({
                    path: "$patient",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "specialities",
                    localField: "doctor.doctor_profile.specialities",
                    foreignField: "_id",
                    as: "doctor.doctor_profile.specialities"
                })
                .lookup({
                    from: "images",
                    localField: "doctor.avatar",
                    foreignField: "_id",
                    as: "doctor.avatar"
                })
                .unwind({
                    path: "$doctor.avatar",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "images",
                    localField: "patient.avatar",
                    foreignField: "_id",
                    as: "patient.avatar"
                })
                .unwind(  {
                    path: "$patient.avatar",
                    preserveNullAndEmptyArrays: true
                })
                .match(condition)
                .group({
                    _id : null,
                    count : { $sum  : 1 }
                })
                .project({
                    _id : 0,
                    count : 1
                })
                .exec(function (err,result) {
                    if(err){
                        callback(err);
                        logger.error(err,logObj);
                        Helper.ConsoleLog(err);
                        return;
                    }
    
                    var count = 0
                    if(result.length > 0){
                        count = result[0].count;
                    }
    
                    var pageCount =  Math.ceil(count/limit)
                    var response = {
                        total : count,
                        pages : pageCount,
                        page_size : limit
                    }
                    callback(null,response)
                })
    
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                callback(ex);
            }
        },
        getItemByPage : function(data, callback){
            return db.findWithParam(prescriptionModel, data, callback);
        },
        search: function (data, callback) {
            db.findWithParam(prescriptionModel, data, callback);
        },
        count: function (data, callback) {
            db.count(prescriptionModel, data, callback);
        },
        StatRevenuePrescriptionByDayMonthYear : function (callback) {
            logModel.funcName = "ReportPrescriptionByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call ReportPrescriptionByOption!!!",logObj);
            try{
                var currentDate = Helper.GetCurrentDate();
                var strDate = Helper.FindDateFromToByType("day",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
                var strMonth = Helper.FindDateFromToByType("month",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
    
                prescriptionModel.aggregate([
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
        },
        WebAdminUpdateStatus : function (id,status,callback) {
            logModel.funcName = "WebAdminUpdateStatus";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call WebAdminUpdateStatus!!!",logObj);
            try{
                prescriptionModel.update({ _id : id },{ $set: { status : status }},function (err,result) {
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
        export(options, callback) {
            var status = [
                '',
                'Chờ xác nhận',
                'Mới tạo',
                'Xác nhận thanh toán(Trả trước)',
                'Xác nhận thanh toán(Trả sau)',
                'Chờ giao hàng',
                'Hoàn thành',
                'Hủy',
                'Đã hoàn tiền'
            ]
            var order_status = {
                '' : 'Chưa có trạng thái',
                'draft' : 'Chưa thu tiền',
                'processing' : 'Đã thu tiền',
                'pending' : 'Đã xuất kho',
                'on-hold' : 'Tạm giữ',
                'completed' : 'Khách đã nhận',
                'shipped' : 'Đã chuyển hàng',
                'canceled' : 'Đã huỷ',
                'refunded' : 'Đã hoàn tiền',
                'return-to-pha' : 'Đã hoàn kho',
                'deleted' : 'Đã xoá'
            }
            var paymentTypes = [
                '',
                'Trả trước',
                'Trả sau',
                'Chưa thanh toán'
            ]
            var query = Prescription.getQuery(options, false)
            query.exec((err, list) => {
                if(err)
                    return callback(err)
                var listCall = []
                for(var i=0; i<list.length; i++) {
                    listCall.push({
                        'Mã': list[i].code,
                        'Bệnh nhân': list[i].patient.first_name + ' ' + list[i].patient.last_name,
                        'Bác sĩ': list[i].doctor.first_name + ' ' + list[i].doctor.last_name,
                        'Chẩn đoán': list[i].diagnose,
                        'Ngày tạo': common.toDatetime(list[i].created_time),
                        'Hình thức thanh toán': paymentTypes[list[i].payment_type],
                        'Trạng thái': status[list[i].status],
                        'Mã đơn hàng': list[i].order_code,
                        'Tình trạng giao hàng': order_status[list[i].order_status]
                    })                    
                }
                ExportHelper.writeExcel(listCall, 'danhsach_toathuoc', (err,result) => {
                    callback(listCall)
                })
            })
        },
        getQuery(options, haveLimit=true) {
            var limitRecord = limit
            var conditionSearch = {}
            var offset = 0
            var showAll = true
            var sortFeild = null
            var sortType = null
            var condition = {}
            if (options){
                if (options.page){
                    showAll =false;
                    if(options.page > 1){
                        offset = (options.page-1) *limitRecord;
                    }
                }
                if(options.patient)
                    condition["patient._id"]=  mongoose.Types.ObjectId(options.patient)
                if(options.doctor)
                    condition["doctor_id"] = mongoose.Types.ObjectId(options.doctor)
                if(options.from){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $gte : new Date(options.from) }
                            }
                        )
                    }else {
                        condition["$and"]= [
                            {
                                'created_time' : { $gte :  new Date(options.from) }
                            }
                        ]
                    }
                }

                if(options.to){
                    if(condition["$and"]){
                        condition["$and"].push(
                            {
                                'created_time' : { $lte :  new Date(options.to) }
                            }
                        )
                    }else{
                        {
                            condition["$and"] = [
                                {
                                    'created_time' : { $lte :  new Date(options.to) }
                                }
                            ]
                        }
                    }
                }

                if(options.status)
                    condition["status"] = parseInt(options.status)
                if(options.sortFeild)
                    sortFeild = options.sortFeild
                if(options.sortType)
                    sortType = options.sortType
                if(options.search) {
                    conditionSearch = {
                        $text : { $search : "\"" + options.search  +"\""  }
                    }
                }
            }

            var sortCond = {}
            if(sortFeild) {
                sortCond[sortFeild.toString().toLowerCase()] = 1
                if(sortType && sortType ==-1){
                    sortCond[sortFeild.toString().toLowerCase()] = -1
                }
            }else{
                sortCond.created_time = -1;
            }

            if (showAll){
                limitRecord = 1000;
                offset = 0;
            }

            //console.log("limitRecord, offset ",limitRecord,offset);
            condition["deleted"] = { $ne : 1 }
            Helper.ConsoleLog( JSON.stringify(condition));
            var feilds = {
                "_id": 1,
                "diagnose": 1,
                "doctor._id" : 1,
                "doctor.username" : 1,
                "doctor.first_name" : 1,
                "doctor.last_name" : 1,
                "patient._id": 1,
                "patient.username" : 1,
                "patient.first_name" : 1,
                "patient.last_name" : 1,
                "summary_note": 1,
                "status": 1,
                "created_time": 1,
                "modified_time": 1,
                "room": 1,
                "total": 1,
                "total_credit": 1,
                "money_per_credit": 1,
                "seq": 1,
                "code": 1,
                "payment_type": 1,
                "order_ticket_id": 1,
                "order_status": 1,
                "order_code": 1,
                "prescription" : 1

            }
            var query = prescriptionModel.aggregate()
                .match(conditionSearch)
                .lookup({
                    from: "users",
                    localField: "patient",
                    foreignField: "_id",
                    as: "patient"
                })
                .unwind({
                    path: "$patient",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "users",
                    localField: "doctor",
                    foreignField: "_id",
                    as: "doctor"
                })
                .unwind({
                    path: "$doctor",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "specialities",
                    localField: "doctor.doctor_profile.specialities",
                    foreignField: "_id",
                    as: "doctor.doctor_profile.specialities"
                })
                .lookup({
                    from: "images",
                    localField: "doctor.avatar",
                    foreignField: "_id",
                    as: "doctor.avatar"
                })
                .unwind({
                    path: "$doctor.avatar",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "images",
                    localField: "patient.avatar",
                    foreignField: "_id",
                    as: "patient.avatar"
                })
                .unwind({
                    path: "$patient.avatar",
                    preserveNullAndEmptyArrays: true
                })
                .match(condition)
                .sort(sortCond)
                .project(feilds)
            if(haveLimit)
                query.skip(offset).limit(limitRecord)
            return query
        }
                
    }

    module.exports = Prescription
}catch (ex){
    Helper.ConsoleLog(ex)
}
