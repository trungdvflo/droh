/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var DeliveryModel = require('../models/delivery_info');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var UserModel = require('../models/user');
var PrescriptionModel = require('../models/prescription')
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "delivery_info",
    type : "Controller"
}

var Validator = require('../helper/validator');
var logObj = "";
var DeliveryInfoController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            DeliveryModel.GetAll(function (err,result) {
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
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidCreateDeliveryInfo(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // Check exist
            PrescriptionModel.FindOneByID(data.prescription.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("P001", "Prescription is not existed." ));
                    return;

                }

                if(result[0].status != 3 && result[0].status != 4){
                    Helper.ResponseFormat(res,false,{},Error.GetError("P004", "Prescription is not accept type." ));
                    return;
                }

                var prescription = result[0];

                // Province
                ProvinceModel.FindOneByID(data.province.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("PRO001","province is not existed"));
                        return;
                    }

                    var province = result[0];
                    DistrictModel.FindOneByID(data.district.id,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if(result.length ==0){
                            Helper.ResponseFormat(res,false,{},Error.GetError("D001","district is not existed"));
                            return;
                        }

                        var district = result[0];

                        WardModel.FindOneByID(data.ward.id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if(result.length ==0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("W001","ward is not existed"));
                                return;
                            }

                            var ward = result[0];
                            // Create
                            var delivery_info = {
                                mobile : data.mobile,
                                prescription : prescription._id,
                                province : province,
                                district : district,
                                ward : ward
                            }

                            DeliveryModel.Create(delivery_info,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res,true,result);
                            })
                        })
                    })
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindByPrescription : function (req,res) {
        logController.funcName = "FindByPrescription";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByPrescription!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;

            if(!data || !data.prescription || !data.prescription.id){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            DeliveryModel.FindByPrescription(data.prescription.id,function (err,result) {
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
    GetByPrescription : function (req,res) {
        logController.funcName = "GetByPrescription";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetByPrescription!!!",logObj);
        try{
            var param = req.params;
            if (!param || !param.prescription){
                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                return;
            }

            DeliveryModel.FindByPrescription(param.prescription,function (err,result) {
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
    }
}

module.exports = DeliveryInfoController;