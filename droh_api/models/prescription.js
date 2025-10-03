/**
 * Created by Admin on 4/23/2017.
 */
try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "prescription",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    try {
        var prescriptionModel   = require('../schema/index')["prescription"];
        //console.log(UserModelDB)
    } catch (ex) {
        console.log(ex);
    }

    var nconf = require('nconf');
// load config
    nconf.argv()
        .env()
        .file({  file: appRoot + '/config/config.json' });

    var limit = 25;
    if (nconf.get('paging_option')){
        var paging_option = nconf.get('paging_option');
        if (paging_option.limit){
            limit = paging_option.limit
        }
    }
    var InvoiceModel = require("./invoice");
    //console.log(InvoiceModel)


    var Prescription = {
        Model : prescriptionModel,
        GetAll : function (callback,options) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!",logObj);
            try{
                var limitRecords = Object.assign(limit);
                var offset = 0;
                var patient = null;
                var doctor = null;
                if (options){
                    if (options.page || options.page > 1){
                        offset = (options.page-1)*limitRecords ;
                    }

                    if(options.patient){
                        patient = options.patient;
                    }

                    if(options.doctor){
                        doctor = options.doctor;
                    }
                }

                var condition = {is_active: {$ne: false }}
                if (patient){
                    condition.patient = patient
                }

                if(doctor){
                    condition.doctor = mongoose.Types.ObjectId(doctor);
                }
                Helper.ConsoleLog(condition);
                var query =  prescriptionModel.find(condition)
                var fieldUser = ["username","last_name","first_name","sex"]
                query.sort({ modified_time : -1 })
                if(options.page){
                    query.skip(offset);
                }
                query.limit(limitRecords)
                query.populate([
                    { path : "doctor",select : fieldUser },
                    { path : "patient",select : fieldUser }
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
        FindByOptionV2 : function (condition,options) {
            logModel.funcName = "FindByOptionV2";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByOptionV2!!!",logObj);
            return new Promise(function(resolve,reject){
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
    
                    query.then(function(result){
                        resolve(result)
                    }).catch(function(err){
                        throw err;
                    })
                }catch (ex){
                    Helper.ConsoleLog(ex);
                    logger.error(ex,logObj);
                    reject(ex);
                }
            })
          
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
        FindAllInfoByIDV2 : function (id,callback) {
            logModel.funcName = "FindAllInfoByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindAllInfoByID!!!",logObj);
            try{
                id = mongoose.Types.ObjectId(id);
                prescriptionModel.aggregate([
                    { $match : { _id :  id } },
                    {
                        $lookup : {
                            from: "invoices",
                            localField: "_id",
                            foreignField: "prescription",
                            as: "invoice"
                        }
                    },
                    {
                        $unwind : { path : "$invoice" , preserveNullAndEmptyArrays: true   }
                    },
                    {
                        $lookup : {
                            from: "payment_his",
                            localField: "invoice._id",
                            foreignField: "cash_out.invoice",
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
                        $lookup:
                            {
                                from: "payment_his",
                                localField: "refund",
                                foreignField: "_id",
                                as: "refund"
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
        }
    }

    module.exports = Prescription
}catch (ex){
    Helper.ConsoleLog(ex)
}
