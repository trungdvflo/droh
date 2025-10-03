// call_history controller
var Helper = require('../helper/helper')
var Error = require('../helper/error')
var callHistoryModel = require('../models/call_history')
var prescriptionModel = require('../models/prescription')
var paraclinicalModel = require('../models/paraclinical')
//Service
var CallHistoryService = require("../service/call_history")
var mongoose = require('mongoose')
var paymentModel = require('../models/payment_his')
var logger = require('../helper/logger')
var ExportHelper = require("../helper/export_helper")
var repoCommon = require("../service/common")

var logController = {
    funcName : "",
    fileName : "call_history",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var departments = {
    GetAll(req,res) {
        logController.funcName = "getAll"
        logObj = Helper.NewObjLogType(logController)
        logger.info("call get all!!!",logObj)
        Helper.ConsoleLog("getAll - Department Controller", req.headers, req.body)
        
        try {
            var page = req.query.page
            var user = req.query.user
            var isPrint = req.query.isPrint
            
            var options = {}
            if(page)
                options.page = page
            if(user)
                options.user = user
            if(isPrint)
                options.isPrint = isPrint
            callHistoryModel.GetAll((err,result) => {
                console.log('you are here@@@@@@@@@@@@@@@@@@', result)
                if (err)
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
                Helper.ResponseFormat(res, true, result)
            },options)
        }catch (ex){
            logger.error(ex,logObj)
            Helper.ResponseFormat(res,false,{},Error.GetError("003"))
        }
    },
    FindOneByID(req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Department Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            var type_user = req.query.type_user;
            if ( !Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            callHistoryModel.FindOneByID(id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("C001","Call history invalid"))
                    return;
                }

                var callhisInfo =  JSON.parse(JSON.stringify(result[0]));
                // Check prescription
                var prescription_condition = {
                    call_history : id
                }
                prescriptionModel.FindByOption(prescription_condition,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                        return;
                    }

                    if(result.length > 0){
                        callhisInfo.prescription = result[0];
                    }

                    // Check service paraclinical
                    var paraclinical_condition = {
                        call_history : id
                    }
                    paraclinicalModel.FindByOption(paraclinical_condition,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                            return;
                        }


                        if(result.length > 0){
                            callhisInfo.paraclinical = result;
                        }

                        var condition = {
                            $or : [
                                { 'cash_out.call_history' : mongoose.Types.ObjectId(id) },
                                { 'cash_in.call_history' :  mongoose.Types.ObjectId(id)  }
                            ]
                        }

                        if (type_user == "patient"){
                            condition = { 'cash_out.call_history' : mongoose.Types.ObjectId(id) }
                        }

                        if (type_user == "doctor") {
                            condition = { 'cash_in.call_history' : mongoose.Types.ObjectId(id) }
                        }


                        paymentModel.FindByOption(condition,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                                return;
                            }

                            if (result.length == 1){
                                Helper.ConsoleLog(result[0]);
                                Helper.ConsoleLog( JSON.parse(JSON.stringify(result[0])).modified_time)
                                callhisInfo.user = result[0].user;
                                callhisInfo.in_out = result[0].in_out;
                                callhisInfo.from = undefined;
                                callhisInfo.to = undefined;
                                if (result[0].cash_in){
                                    callhisInfo.cash_in = result[0].cash_in;
                                }

                                if (result[0].cash_out){
                                    callhisInfo.cash_out = result[0].cash_out;
                                }

                                callhisInfo.status = result[0].status;
                                callhisInfo.balance_before = result[0].balance_before;
                                callhisInfo.value = result[0].value;
                                callhisInfo.balance_after = result[0].balance_after;
                                callhisInfo.state = result[0].state;
                                callhisInfo.modified_time =JSON.parse(JSON.stringify(result[0])).modified_time;

                            }

                            if (result.length > 1){
                                callhisInfo.payment =  result
                            }

                            var reponseData = JSON.parse(JSON.stringify(callhisInfo));
                            Helper.ResponseFormat(res,true,[ reponseData ]);
                        })
                    })
                })



            });

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetTest(req, res) {
        callHistoryModel.GetTest(function (err,result) {
            if (err){
                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"))
                return;
            }


            Helper.ResponseFormat(res,true,result);
        })
    },
    getOption(request, getPage) {
        var body = Helper.RequestFormatBody(request)
        var search = body.one_health_msg//.search
        var page = search.page
        var sort = search.sort
        var searchObj = {}
        
        if(!search)
            return {}
        if(search.name) {
            var regex = new RegExp(search.name, 'i')
            searchObj.$or = [
                {
                    from : {
                        $elemMatch: {
                            $or : [
                                {
                                    first_name : {
                                        $regex : regex
                                    }
                                },
                                {
                                    last_name : {
                                        $regex : regex
                                    }
                                }
                            ]
                        }
                    }
                },
                {
                    to : {
                        $elemMatch: {
                            $or : [
                                {
                                    first_name : {
                                        $regex : regex
                                    }
                                },
                                {
                                    last_name : {
                                        $regex : regex
                                    }
                                }
                            ]
                        }
                    }
                }
            ]
        }
        
        if (search.from) {
            if (!searchObj["$and"])
                searchObj["$and"] = []
            searchObj["$and"].push({'created_time': {$gte: new Date(search.from)}})
        }
        
        if (search.to) {
            if (!searchObj["$and"])
                searchObj["$and"] = []
            searchObj["$and"].push({'created_time': {$lte: new Date(search.to)}})
        }
        
        if(search.status)
            searchObj.status = search.status
        
        var returnValue = {
            condition: searchObj
        }
        
        if( getPage )
            returnValue.page = page || 1
        
        if(sort) {
            if(sort.field=='from') {
                returnValue.sort = {
                    from : {
                        first_name: sort.direction
                    }
                }
            } 
            if(sort.field=='to') {
               returnValue.sort = {
                    to : {
                        first_name: sort.direction
                    }
                }
            } else {
                returnValue.sort = {}
                returnValue.sort[sort.field] = sort.direction
            }
        }
        
        return returnValue
    },
    GetPageCountByOption(req, res) {
        try {
            var options = departments.getOption(req, false)
            callHistoryModel.GetPageCountByOption(options.condition, (err, result) => {
                if(err)
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
                Helper.ResponseFormat(res, true, result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj)
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    FindByOption(req, res) {
        var options = departments.getOption(req, true)
        //haveLimit
        callHistoryModel.FindLookup(options.condition, (err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    Print(req, res) {
        var options = departments.getOption(req, true)
        callHistoryModel.Print(options.condition, (err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    Export(req, res) {
        var options = departments.getOption(req, true)
        callHistoryModel.Export(options.condition, (err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    StatCallHistoryByDayMonthYear(req,res) {
        logController.funcName = "StatCallHistoryByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatCallHistoryByDayMonthYear!!!",logObj);
        try{
            var query = req.query;
            if (!query){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            var day = null;
            var month = null;
            var year = null;
            var type = null;
            if (query.day){
                day = query.day;
            }

            if(query.month){
                month = query.month;
            }

            if(query.year){
                year = query.year;
            }

            if(query.type){
                type = query.type;
            }
            CallHistoryService.StatCallHistoryByDayMonthYear(type,day,month,year,function (err,result,app_err) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(app_err){
                    Helper.ResponseFormat(res,false,{},app_err);
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    GetTop5DoctorHaveManyCall(req,res) {
        logController.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetTop5DoctorHaveManyCall!!!",logObj);
        try{
            CallHistoryService.GetTop5DoctorHaveManyCall(function (err,result,app_err) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(app_err){
                    Helper.ResponseFormat(res,false,{},app_err);
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    Count(req, res) {
        callHistoryModel.Count(result => {
            Helper.ResponseFormat(res, true, result)
        })
    }
}

module.exports = departments