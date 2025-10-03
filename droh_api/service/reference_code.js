/**
 * Created by Admin on 7/14/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger');
var crypto = require('crypto');
var logHelper = {
    funcName : "",
    fileName : "reference_code",
    type : "service"
}
var logObj = "";
// Model
var UserModel = require("../models/user");
var Error = require('../helper/error');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var request = require('request');
var querystring = require("querystring");
var drfitness_server = "http://192.168.1.238";
var drfitness_email = "lap@test.vn";
var drfitness_password = "admin123456"
var drfitnessToken = "a9d9afd36dcc218fd53e176e06181111"
var ReferenceCodeService = {
    GetTokenDrFitness : function (callback) {
        logHelper.funcName = "GetTokenDrFitness";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("GetTokenDrFitness!!!",logObj);
        try{

            // Not check
            callback(null, { data : {
                   token : "test"
                }
            })
            return;
            Helper.ConsoleLog(drfitness);
            if(drfitness && drfitness.url){
                drfitness_server =  drfitness.url
            }

            Helper.ConsoleLog(drfitness_server)
            var url = drfitness_server + "/api/Referral/createToken"

            var formData = {
                email : drfitness_email,
                password : drfitness_password
            }
            var header = {
                "Content-Type" : "application/x-www-form-urlencoded"
            }

            request({
                url:url,
                method : "POST",
                form : formData,
                headers : header,
            }, function (err, httpResponse, body) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return
                }

                callback(null,body)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetByRefCode : function (ref_code,callback) {
        logHelper.funcName = "GetByRefCode";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("GetByRefCode!!!",logObj);
        try{

            //Test not require
            callback(null, { data: {
                    telephone : "123"
                }
            })
            return;
            if(drfitness && drfitness.url){
                drfitness_server =  drfitness.url
            }

            Helper.ConsoleLog(drfitness_server)
            var url = drfitness_server +  "/api/Referral/getUserByReferalCode/" + ref_code


            ReferenceCodeService.GetTokenDrFitness(function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                var token = "";
                if(result && result.data && result.data.token){
                    token = result.data.token;
                }

                var header = {
                    Authorization: "Bearer " + token
                }

                Helper.ConsoleLog(url);
                request({
                    url:url,
                    method : "POST",
                    headers : header
                }, function (err, httpResponse, body) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return
                    }

                    callback(null,body)
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    PostToDrFitness : function (ref_code,userInfo,callback) {
        logHelper.funcName = "PostToDrFitness";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("PostToDrFitness!!!",logObj);
        try{
            if(drfitness && drfitness.url){
                drfitness_server =  drfitness.url
            }
            Helper.ConsoleLog(drfitness_server)
            var url =  drfitness_server + "/api/user";
            ReferenceCodeService.GetTokenDrFitness(function (err,result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                var token = "";
                if(result){
                    //result = JSON.parse(result)
                    if(result.data && result.data.token){
                        token = result.data.token;
                    }
                }

                var header = {
                    "x-api-key": drfitnessToken,
                    "Content-Type" : "application/json"
                }

                var formData = {
                    user : {
                        auth_referral_code: ref_code,
                        telephone : userInfo.username
                    }
                }

                if (userInfo.first_name && userInfo.last_name){
                    formData.user.fullname = userInfo.last_name + " " + userInfo.first_name;
                }

                if(userInfo.sex){
                    var sex = 1;
                    if(userInfo.sex == 1){
                        sex = 1
                    }

                    if(userInfo.sex == 2){
                        sex = 2
                    }

                    formData.user.sex = sex;
                }

                if (userInfo.email) {
                    formData.user.email = userInfo.email;
                }

                if (userInfo.avatar && userInfo.avatar.url){
                    formData.user.image = userInfo.avatar.url;
                }
            
                var address = "";
                if(userInfo.address){
                    address += userInfo.address;
                }

                if(userInfo.district && userInfo.district.vi_name){
                    if(address != ""){
                        address += ","
                    }

                    address += userInfo.district.vi_name
                }

                if(userInfo.ward && userInfo.ward.vi_name){
                    if(address != ""){
                        address += ","
                    }

                    address += userInfo.ward.vi_name
                }

                if(userInfo.province && userInfo.province.vi_name){
                    if(address != ""){
                        address += ","
                    }

                    address += userInfo.province.vi_name

                    formData.user.province = userInfo.province.code;
                }

                formData.user.address = address;

                Helper.ConsoleLog(formData)
                Helper.ConsoleLog(token)
                Helper.ConsoleLog(url);
                request({
                    url:url,
                    method : "POST",
                    headers : header,
                    form : formData
                }, function (err, httpResponse, body) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return
                    }

                    Helper.ConsoleLog(body);
                    callback(null,body)
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = ReferenceCodeService;