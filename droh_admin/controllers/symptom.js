var Helper = require('../helper/helper')
var Error = require('../helper/error')
var SymptomModel = require('../models/symptom')
var logger = require('../helper/logger')
var logController = {
    funcName : "",
    fileName : "symptom",
    type : "Controller"
}
var Validator = require('../helper/validator')
var logObj = ""

var SymptomController = {
    GetListAndCount(req,res) {
        var params = SymptomController._getOptions(req)
        return SymptomModel.GetListAndCount((err,result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, params.options)
    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Symptom Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var symptom = body.one_health_msg.symptom;
            //valid
            var valid = Validator.ValidSymptom(symptom);

            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return
            }

            symptom.status = 1
            SymptomModel.Create(symptom,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Symptom Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("004" , "ID invalid"));
                return;
            }

            SymptomModel.FindOneByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    _getOptions(request) {
        var queryInfo = request.body
        var searchvalue = queryInfo.search_value || ''
        var options = {}
        options.condition = {}
        options.limit = queryInfo.limit || 25
        options.page = queryInfo.page ? parseInt(queryInfo.page) : 1
        if (options.page > 1) 
            options.offset = (options.page-1) + options.limit
        if(queryInfo.search_value) {
            options.search = searchvalue
            options.condition = {
                $or : [
                    { name: new RegExp(searchvalue, 'i') },
                    { description: new RegExp(searchvalue, 'i') }
                ],
                deleted : { $ne: 1 }
            }
        }
        options.sort = { group : 1 }
        return { options }
    }
}

module.exports = SymptomController