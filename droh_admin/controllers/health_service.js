/**
 * Created by Admin on 3/20/2017.
 */
var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var ErrUtil = require('../error_code');
var fs = require('fs');
var PushNotification = require("../helper/push_notification")
// Model
var HealthServiceModel = require("../models/health_service");
var GroupHealthService = require("../models/group_health_service");
var ProvinceModel = require("../models/province");
var DistrictModel = require("../models/district");
var ServiceModel = require('../models/service');
// Service
var UserService = require('../service/user');

var HealthService = require("../service/healthService");

var logController = {
    funcName : "",
    fileName : "health_service",
    type : "Controller"
}
var Validator = require('../helper/validator');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var logObj = "";

var HealthServiceController =  {
    GetList : function (req,res) {
        logController.funcName = "GetList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetList!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            if(query){
                if(query.group){
                    options.group  = query.group;
                }

                if(query.search){
                    options.search = query.search;
                }

                if(query.page){
                    options.page = query.page;
                }

                if(query.from){
                    options.from = query.from;
                }

                if(query.to){
                    options.to = query.to;
                }

                if(query.categoryType){
                    options.categoryType = query.categoryType;
                }

                if(query.listCategoryType){
                    options.listCategoryType = query.listCategoryType;
                }

                if (query.status){
                    options.status = parseInt(query.status);
                }

                if (query.warning){
                    options.warning = query.warning
                }

                if (query.show_delete){
                    options.show_delete = query.show_delete
                }
                // //Source
                // if(query.source){
                //     options.source = query.source;
                // }

                if(query.showAll){
                    options.showAll = query.showAll == 'true' ? true : false
                }
            }

            HealthServiceModel.GetList(async function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                
                var condition = {source: query.source}
                var report = await HealthServiceModel.Model.aggregate([
                    { 
                        $match : condition
                    },
                    {
                        $group : {
                            _id : null,
                            warning : { 
                                $sum : {
                                    $cond : [
                                        { $eq : ["$warning", true] },
                                        1,
                                        0
                                    ]
                                }
                            }
                        }
                    }
                ])
                if (report && report.length > 0)
                    report = report[0]
                var resp = {
                    list : result,
                    report : report
                }

                Helper.ResponseFormat(res,true,resp);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindList : function (req,res) {
        logController.funcName = "FindList";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindList!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            if(query){
                if(query.group){
                    options.group  = query.group;
                }

                if(query.status){
                    options.status  = query.status;
                }

                if(query.categoryType){
                    options.categoryType  = query.categoryType;
                }
            }

            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!data){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            if(data){
                if(data.group){
                    options.group  = data.group;
                }

                if(data.search){
                    options.search  = data.search;
                }
            }

            HealthServiceModel.GetList(function (err,result) {
                if(err){
                    console.log(ex);
                    Helper.ResponseFormat(res,false,{},Error.GetError("002", ex.message));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)

        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var param = req.params;
            var query = req.query;
            var options = {}
            if(query){
                if(query.showContent){
                    options.showContent = query.showContent;
                }
            }
            
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }
            HealthServiceModel.FindOneByID(param.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    ExportJsonFile : function (req,res) {
        logController.funcName = "ExportJsonFile";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportJsonFile!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            if(query){
                if(query.group){
                    options.group  = query.group;
                }

                if(query.search){
                    options.search = query.search;
                }

            }

            options.fields = {
                "_id" : 1,
                "banner._id" : 1,
                "banner.url" : 1
            }

            HealthServiceModel.GetList(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                var json = JSON.stringify(result);

                if (!fs.existsSync(appRoot+"/multidata")){
                    fs.mkdirSync(appRoot+"/multidata")
                }

                try{
                    fs.writeFileSync(appRoot+'/multidata/healthServiceBanner.json', json, 'utf8');
                }catch (ex){
                    console.log(ex);
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreateHealthService(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // Check exist group
            GroupHealthService.FindOneByID(data.group, async function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("GS001","Group invalid"));
                    return;
                }

                var groupInfo = result[0];
                var currentDate = Helper.GetCurrentDate();
                var newHealthService = {
                    title : data.title,
                    group : groupInfo._id,
                    price : data.price,
                    provider : {},
                    created_time : currentDate,
                    modified_time : currentDate,
                    categoryType : data.categoryType,
                    status : 1,
                    type : 1,
                    originPrice : data.originPrice || 0,
                    source : data.source || 'hong_duc'
                }

                if (data.provider){
                    if(data.provider.address){
                        newHealthService.provider.address = data.provider.address;
                    }

                    if(data.provider.name){
                        newHealthService.provider.name = data.provider.name;
                    }
                }

                if(data.group){
                    newHealthService.group = data.group;
                }
    
                if (data.group_user)
                    newHealthService.group_user = data.group_user

                if(data.payment_only)
                    newHealthService.payment_only = data.payment_only;

                if (data.status && data.status == -1){
                    newHealthService.status = data.status;
                }

                if(data.only)
                    newHealthService.only = data.only;

                if(data.type){
                    newHealthService.type = parseInt(data.type);
                }

                if(data.html){
                    newHealthService.html = data.html;
                }

                if(data.show_type)
                    newHealthService.show_type = data.show_type

                if (newHealthService.show_type && newHealthService.show_type == 'phone_list')
                    newHealthService.phones = data.phones
                else 
                    newHealthService.phones = []

                if (data.content){
                    newHealthService.content = '<html><head>'
                        +'<meta name="viewport" content="width=device-width, initial-scale=1">'
                        +'<meta charset="UTF-8" />'
                        +'<link rel="stylesheet" href="https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />'
                        +'<script src="https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js"></script>'
                        +'<script src="https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js"></script>'
                        +'<script src="https://mobile.onehealth.vn/bower_components/angular/angular.js"></script>'
                        +'</head><body class="container">'+data.content+'</body>'
                        +'<script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive";}}}</script> </html>'
                }

                newHealthService.area = data.area;
                
                newHealthService.his_service_pack = data.his_service_pack ? true : false;
                if (data.his_service_pack_code)
                    newHealthService.his_service_pack_code = data.his_service_pack_code;
                if(newHealthService.categoryType == "examination" || newHealthService.categoryType == "out_hospital"){
                    var serviceIDs = [];
                    var source = data.source || 'hong_duc'
                    data.services.forEach(service => serviceIDs.push(service.service_id) );
                    var services = await ServiceModel.FindByListServiceIDWithPromise(serviceIDs,source)
                    services = JSON.parse(JSON.stringify(services));
                    services.map(obj=>{
                        var newArr = data.services.filter(service => service.service_id == obj.service_id)
                        if(newArr && newArr.length > 0){
                            obj.insurance_price = newArr[0].insurance_price;
                            // obj.his_price = newArr[0].his_price;
                            obj.normal_price = newArr[0].normal_price;
                            obj.origin_price = obj.his_price;
                            obj.his_price = newArr[0].his_price;
                            console.log("newArr[0].type ",newArr[0].type);
                            obj.type = newArr[0].type || 'option'
                        }
                        return obj
                    })

                    newHealthService.services = services;
                    console.log(" newHealthService.services ",newHealthService.services)

                    if (newHealthService.his_service_pack && (!newHealthService.his_service_pack_code || newHealthService.his_service_pack_code.trim() == "")){
                        return Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data")); 
                    }

                    
                }

                if (data.diagnose)
                    newHealthService.diagnose = data.diagnose;
                
                HealthService.Create("health_service","DV",newHealthService,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,{ _id : result._id })
                    var urlService = "/web#!/healthService/" + result._id
                    HealthServiceModel.UpdateByOption({ _id : result._id},{url : urlService},function (err,result) {
                        if(err){
                            Helper.ConsoleLog("Update url fail");
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }

                        logger.error("Update url health service success",logObj);
                        Helper.ConsoleLog("Update url fail");
                    })
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    UpdateByID : async function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidHealthServiceUpdate(data);
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},  Error.GetError("001" , "Request invalid format"));
                return;
            }

            var updateInfo = {}
            if(data.status){
                updateInfo.status = parseInt(data.status);
            }

            if(data.price){
                updateInfo.price = parseInt(data.price);
            }
            if(data.title){
                updateInfo.title = data.title;
            }

            if(data.html){
                updateInfo.html = data.html;
            }

            if (data.payment_only)
                updateInfo.payment_only = data.payment_only
            if (data.only)
                updateInfo.only = data.only;

            if (data.show_type)
                updateInfo.show_type = data.show_type
            
            if (updateInfo.show_type && updateInfo.show_type == 'phone_list')
                updateInfo.phones = data.phones || []
            else 
                updateInfo.phones = [];

            if (data.diagnose)
                updateInfo.diagnose = data.diagnose;

            if (data.source){
                updateInfo.source = data.source || 'hong_duc'
            }

            if(data.content){
                updateInfo.content = '<html><head>'
                    +'<meta name="viewport" content="width=device-width, initial-scale=1">'
                    +'<meta http-equiv = "Content-Type" content = "text/html; charset = UTF-8" />'
                    +'<link rel="stylesheet" href="https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />'
                    +'<script src="https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js"></script>'
                    +'<script src="https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js"></script>'
                    +'<script src="https://mobile.onehealth.vn/bower_components/angular/angular.js"></script>'
                    +'</head><body class="container">'+data.content+'</body>'
                    +'<script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive";}}}</script> </html>'
            }

            if(data.group){
                updateInfo.group = data.group;
            }

            if (data.group_user)
                updateInfo.group_user = data.group_user

            if(data.type){
                updateInfo.type = parseInt(data.type);
            }

            if(data.provider){
                if(data.provider.name){
                    updateInfo["provider.name"] = data.provider.name;
                }

                if(data.provider.address){
                    updateInfo["provider.address"] = data.provider.address;
                }
            }

            if(data.area){
                updateInfo.area = data.area;
            }

            if(data.categoryType){
                updateInfo.categoryType = data.categoryType;
            }

            console.log(data.services)
                updateInfo.his_service_pack = data.his_service_pack ? true : false;
            if (data.his_service_pack_code)
                updateInfo.his_service_pack_code = data.his_service_pack_code;
            if(data.categoryType == "examination" || data.categoryType == "out_hospital"){
                var serviceIDs = [];
                data.services.forEach(service => serviceIDs.push(service.service_id) );
                var source = data.source || 'hong_duc'
                var services = await ServiceModel.FindByListServiceIDWithPromise(serviceIDs,source)
                services = JSON.parse(JSON.stringify(services));
                services.map(obj=>{
                    var newArr = data.services.filter(service => service.service_id == obj.service_id)
                    if(newArr && newArr.length > 0){
                        obj.insurance_price = newArr[0].insurance_price;
                        // obj.his_price = newArr[0].his_price;
                        console.log(" newArr[0].type ", newArr[0].type);
                        obj.normal_price = newArr[0].normal_price;
                        obj.his_price = newArr[0].his_price;
                        
                        obj.type = newArr[0].type
                    }
                    return obj
                })

               
                updateInfo.services = services;
            }

            if(data.originPrice ||  data.originPrice === 0)
                updateInfo.originPrice = data.originPrice;

            console.log("tets updateInfo" ,updateInfo);
            HealthServiceModel.UpdateByOption({_id : param.id},updateInfo,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,{ _id : param.id });
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetPageCount : function (req,res) {
        logController.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logController);
        logger.info("GetPageCount!!!",logObj);
        try{
            var options = {};
            var query = req.query;
            if(query){
                var query = req.query;
                var options = {}
                if(query){
                    if(query.status){
                        options.status = query.status;
                    }

                    if(query.group){
                        options.group = query.group;
                    }

                    if(query.from){
                        options.from = query.from;
                    }

                    if(options.to){
                        options.to = query.to;
                    }

                    if(query.search){
                        options.search = query.search;
                    }

                    if (query.warning){
                        options.warning = query.warning
                    }

                    if (query.source){
                        options.source = query.source
                    }
                }
            }
            HealthServiceModel.GetPageCount(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    OffWarning: async function(req,res){
        try{
            var params = req.params || {};
            if (!params.id)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat','vi'));

            var update = await HealthServiceModel.Model.update({_id : params.id },{ $set : { warning : false } })
            return Helper.successHandler(res,true,200,update)
        }catch(ex){
            console.error(ex)
        }
    },
    SearchText : async function (req,res) {
        logController.funcName = "SearchText";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call SearchText!!!",logObj);
        try {
            let query = req.query;

            if (!query.name) {
                return Helper.ResponseFormat(res,false,{},Error.GetError("001","Invalid format data"));
            }

            let list = await HealthServiceModel.Model.find({ title : { $regex : query.name, $options : "gi" } }).select('title');

            if (!list || !list.length) { return Helper.ResponseFormat(res, true, []); }

            return Helper.ResponseFormat(res,true,list);
        } catch (error) {
            Helper.ConsoleLog(error)
            logger.error(error,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

// Check and Warning
setInterval(async function(){
    if (global && global.isMaster){
        var result = await CheckExamService();
    }
   
},1000*60*15) // 15 min

async function CheckExamService(){
    try{
        console.log('DEBUG -- ')
        var condition = { categoryType : 'examination' , status : 1 ,  warning : { $ne : true }}
        var examServices = await HealthServiceModel.Model.find(condition,{ categoryType : 1 , services : 1 })
        if (examServices && examServices.length > 0){
            examServices - JSON.parse(JSON.stringify(examServices))
            for (let j =0; j <   examServices.length;j++){
                let exam = examServices[j];
                if (exam.services){
                    for (let i=0;i < exam.services.length;i++){
                        var service = await ServiceModel.FindOneByIDWithPromise(exam.services[i].service_id,true);
                        if (service && service.length > 0){
                            //console.log( JSON.stringify(service))
                            if(service[0].disabled == 1){
                                console.log('HAVE DISABLE')
                                examServices[j].warning  = true;
                                examServices[j].services[i] = JSON.parse(JSON.stringify(examServices[j].services[i]))
                                examServices[j].services[i].disabled = 1;
                                console.log('HAVE SER DISABLE',  examServices[j].services[i])
                            }
                        }
                    }

                    if (examServices[j].warning){
                        console.log('HAVE UPDATE')
                        var update = await HealthServiceModel.Model.update({ _id : examServices[j]._id  },
                        { 
                            $set : { 
                                warning : examServices[j].warning,
                                services :  examServices[j].services
                            } 
                        })

            
                    }
                }
            }
        }


       
    }catch(ex){
        console.error(ex);
    }
}

module.exports = HealthServiceController;