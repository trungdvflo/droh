/**
 * Created by Admin on 7/7/2017.
 */
var mysqlConnection = require('../helper/mysql_connection');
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
var Ward = {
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
            var where = false;
            var sql = "select * from ward ";
            if(options.district_id){
                where = true;
                sql += " where district_id=" + options.district_id 
            }
            if (options.search){
                if (where)
                    sql += ` and (vi_name like '%${options.search}%' or en_name like '%${options.search}%') `
                else{
                    sql += ` where (vi_name like '%${options.search}%' or en_name like '%${options.search}%') `
                }
                where = true;
            }
            sql += " order by vi_name "
            sql += " limit " + limit + " offset " + offset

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
    FindByDistrict : function (district_id,callback) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var sql = "select * from ward "
                + " where district_id = ? "
                + " order by vi_name,en_name "
            mysqlConnection.Query(sql,[district_id],function (err,result) {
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
            var sql = "select * from ward "
                + " where ward_id = ? "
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
                var sql = "select * from ward "
                + " where ward_id = ? "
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
    SearchByPromise: (options) => {
        return new Promise((resolve,reject)=>{
            var offset = 0;
            var page = 0;
            if(options && options.page && options.page > 1){
                offset = (options.page -1 )*limit;
            }

            try{
                var sql = "SELECT *"
                        + " FROM  ward"
                        +` WHERE (vi_name like '%${options.search}%' OR en_name like '%${options.search}%') `;
                if(options.district_id){
                    sql += " AND district_id = "+ options.district_id;
                }

                    sql += " ORDER BY vi_name"
                    sql += " LIMIT " +limit+ " OFFSET " + offset;


            mysqlConnection.Query(sql,[],function (err,result) {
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
    }
}

module.exports = Ward;