/**
 * Created by Admin on 7/7/2017.
 */
var provinceModel  = require("../models/province");
var districtModel  = require("../models/district");
var wardModel  = require("../models/ward");
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "province",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var ProvinceController = {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        try{
            var options = req.query || {}
            provinceModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                Helper.ResponseFormat(res,true,result);
                /*if(typeof callback == 'function')
                    callback(result);*/
            },options)
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    getProvinceDistrict: function(request, response) {
        var current_province_id = request.param("province_id") || null
        var do_get_province = request.param("do_get_province") || false
        if(do_get_province)
            return provinceModel.GetAll(function (err,provinces) {
                if(err)
                    return Helper.ResponseFormat(response, false, {}, Error.GetError("002"))
                if(current_province_id==null)
                    return Helper.ResponseFormat(response, true, {provinces:provinces})
                districtModel.FindByProvince(current_province_id, function(err, districts) {
                    var data = {
                        provinces : provinces,
                        districts : districts
                    }
                    Helper.ResponseFormat(response, true, data)
                })
            },{})
        return districtModel.FindByProvince(current_province_id, function(err, districts) {
            var data = {
                districts : districts
            }
            Helper.ResponseFormat(response, true, data)
        })
    },
    getProvinceDistrictWard: function(request, response) {
        var current_province_id = request.param("province_id") || null
        var current_district_id = request.param("district_id") || null
        var do_get_province = request.param("do_get_province") || false
        var data = {};
        
        function getDistrictWard() {
            if(current_province_id==null)
                return Helper.ResponseFormat(response, true, data)
            // districts
            districtModel.FindByProvince(current_province_id, function(err, districts) {
                data.districts = districts;
                if(current_district_id == null)
                    return Helper.ResponseFormat(response, true, data)
                // wards
                wardModel.FindByDistrict(current_district_id,function (err, wards) {
                    data.wards = wards;
                    Helper.ResponseFormat(response,true,data);
                })
            })
        }
        
        if(!do_get_province)
            return getDistrictWard()
        provinceModel.GetAll(function (err,provinces) {
            data.provinces = provinces;
            if(current_province_id==null)
                return Helper.ResponseFormat(response, true, data)
            getDistrictWard()
        },{})
    }
}
module.exports = ProvinceController