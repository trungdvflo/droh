/**
 * Created by Admin on 7/7/2017.
 */
var mysqlConnection = require('../helper/addess_database');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
var logModel = {
    funcName : "",
    fileName : "district",
    type : "model"
}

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

var logObj = "";
var District = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var page = 0;
            if(options){
                if(options.page && options.page > 1){
                    offset = (options.page -1 )*limit;
                }
            }
            var sql = "select * from district where disabled = 0 "
                + " order by vi_name "
                + " limit " + limit + " offset " + offset

            mysqlConnection.Query(sql,function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    FindByProvince : function (province_id,callback) {
        logModel.funcName = "FindByProvince";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProvince!!!",logObj);
        try{
            var sql = "select * from district "
                + " where province_id = ? "
                + " order by vi_name,en_name"

            mysqlConnection.Query(sql,[province_id],function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByID!!!",logObj);
        try{
            if (id && id.toString().indexOf('.') != -1){
                id = parseInt(id)
            }
            var sql = "select * from district "
                + " where district_id = ? "
            mysqlConnection.Query(sql,[id],function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByListCode : function (listCode,callback) {
        logModel.funcName = "FindByListCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListCode!!!",logObj);
        try{
            var sql = "select * from district "
                + " where disabled = 0 and district_id in ("
            var synal = ""
            for (var i =0; i < listCode.length;i++){
                sql += synal + listCode[i]
                synal = ","
            }
            sql += ")"
            mysqlConnection.Query(sql,function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindByName : function (name,callback) {
        logModel.funcName = "FindByListCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListCode!!!",logObj);
        try{
            var sql = "select * from district "
                + " where disabled = 0 and vi_name like '"+ name+"' "
                + " or vi_name like '%"+ name+"' "
                + " or vi_name like '%"+ name+"%' "
                + " or vi_name like '"+ name+"%' "
                + " or en_name like '%"+ name+"' "
                + " or en_name like '%"+ name+"%' "
                + " or en_name like '"+ name+"%' "
                + " or en_name like '"+ name+"' "

            mysqlConnection.Query(sql,function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    FindOneByIdWithPromise : function(id){
        return new Promise((resolve,reject)=>{
            try{
                var sql = "select * from district "
                + " where district_id = ? "
            mysqlConnection.Query(sql,[id],function (err,result) {
                console.log("MySQL execute !!!")
                console.log("sql: %s",sql);
                if (err){
                    reject(err);
                    console.error(err);
                    return;
                }

               resolve(result);
            })
            }catch(ex){
                console.error(ex);
                reject(ex);
            }
        })
    },
    FindByProvince : function (province_id,callback) {
        logModel.funcName = "FindByProvince";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProvince!!!",logObj);
        try{
            var sql = "select * from district "
                + " where province_id = ? and disabled = 0"
                + " order by vi_name,en_name"

            mysqlConnection.Query(sql,[province_id],function (err,result) {
                Helper.ConsoleLog("MySQL execute !!!")
                Helper.ConsoleLog("sql: %s",sql);
                if (err){
                    Helper.ConsoleLog(err);
                    logger.error(err,logObj);
                    callback(err);
                    return;
                }

                callback(null,result);
            })
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    FindDistrictWithUBId : async function(UBId){
        return new Promise((resolve,reject)=>{
            try{
                let id = UBId;
                var sql = "select * from district "
                    + " where ub_id = ? "
                mysqlConnection.Query(sql,[id],function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        console.error(err);
                        return reject(err);
                    }
    
                    resolve(id);
                })
            }catch(ex){
                console.error(ex);
                reject(ex);
            }
        })
    },
    FindDistrictWithHDId : async function(UBId){
        return new Promise((resolve,reject)=>{
            try{
                let id = UBId;
                var sql = "select * from district "
                    + " where bvhd_id = ? "
                mysqlConnection.Query(sql,[id],function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        console.error(err);
                        return reject(err);
                    }
    
                    resolve(result);
                })
            }catch(ex){
                console.error(ex);
                reject(ex);
            }
        })
    }
}

module.exports = District;