/**
 * Created by Admin on 7/7/2017.
 */
var mysqlConnection = require('../helper/addess_database');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
var logModel = {
    funcName : "",
    fileName : "service",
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
var Province = {
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var sql = "select * from province where disabled = 0 "
            + " order by vi_name "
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
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByID!!!",logObj);
        try{
            if (id && id.toString().indexOf('.') != -1){
                id = parseInt(id)
            }
            var sql = "select * from province "
                + " where province_id = ? "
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
    FindOneByIdWithPromise : function(id){
        return new Promise((resolve,reject)=>{
            try{
                var sql = "select * from province "
                    + " where province_id = ? "
                mysqlConnection.Query(sql,[id],function (err,result) {
                    console.log("MySQL execute !!!")
                    console.log("sql: %s",sql);
                    if (err){
                        console.error(err);
                        reject(err);
                        return;
                    }


                    resolve(result);
                })
            }catch(ex){
                console.error(err);
                reject(ex);
            }
        })
    },
    FindByListCode : function (listCode,callback) {
        logModel.funcName = "FindByListCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListCode!!!",logObj);
        try{
            var sql = "select * from province "
                + " where province_id in ("
                var synal = ""
                for (var i =0; i < listCode.length;i++){
                    sql +=synal+ listCode[i]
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
    FindProvinceWithUBId : async function(porvinceId){
        return new Promise((resolve,reject)=>{
            try{
                let id = porvinceId;
                var sql = "select * from province "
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
    FindProvinceWithHDId : async function(proId){
        return new Promise((resolve,reject)=>{
            try{
         
                var sql = ` select * from province  where bvhd_id = ${proId} `
                console.log(sql)
                mysqlConnection.Query(sql,function (err,result) {
                    //Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        console.error(err);
                        return reject(err);
                    }
    
                    console.log("FindProvinceWithHDId ",result)
                    resolve(result);
                })
            }catch(ex){
                console.error(ex);
                reject(ex);
            }
        })
    },
}

module.exports = Province;