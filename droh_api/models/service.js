/**
 * Created by Admin on 4/24/2017.
 */
/**
 * Created by Admin on 4/24/2017.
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
var Service = {
    GetAll : function (callback,page) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var sql = "select s.service_id, "
                + " s.code, "
                + " s.code_insurance, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') and  s.disabled = 0 and source = 'hong_duc'"
                + " order by  s.item_type,s.vi_name "
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            sql +=" limit "+ limit + " offset "+ offset;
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
            logger.error(ex,logObj);
        }
    },
    FindOneByID : function (id,callback) {
        logModel.funcName = "FindOneByID: " + id;
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!",logObj);
        try{
            var sql = "select s.service_id, "
                + " s.code, "
                + " s.code_insurance, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where s.service_id = ? and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') and  s.disabled = 0"
            mysqlConnection.Query(sql,[id],function (err,result) {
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
            logger.error(ex,logObj);
        }
    },
    GetAllServiceGroup : function (callback,page) {
        logModel.funcName = "GetAllServiceGroup";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAllServiceGroup!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            var sql = "select * from service_group order by vi_name "
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            sql +=" limit "+ limit + " offset "+ offset;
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
            logger.error(ex,logObj);
        }
    },
    FindServiceByGroupID : function (groud_id,callback) {
        logModel.funcName = "GetServiceByGroup";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetServiceByGroup!!!",logObj);
        try{
            var sql = "select s.service_id, "
                + " s.code, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where sg.service_group_id = ? and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') and  s.disabled = 0"
                + " order by  s.item_type,s.vi_name "
            mysqlConnection.Query(sql,[groud_id],function (err,result) {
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
            logger.error(ex,logObj);
        }
    },
    FindByListServiceID : function (listService,callback,source) {
        logModel.funcName = "FindByListServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListServiceID!!!",logObj);
        try{
            var strServiceID = "";
            var separateChar = ""
            for (var i=0;i < listService.length;i++){
                strServiceID += separateChar + listService[i];
                separateChar = ","
            }
            var sql = "select s.service_id, "
                + " s.code,"
                + " s.code_insurance,"
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where s.service_id in (" + strServiceID+ ") and  s.disabled = 0 and source = 'hong_duc' ";
                Helper.ConsoleLog(sql);
                mysqlConnection.Query(sql,function (err,result) {
                    if(err){
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        return;
                    }
                    callback(null,result);
                })
        }catch (ex){
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    SearchByKeyWord : function (keyword,callback,options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!",logObj);
        try{
            var offset = 0;
            var page = 1;
            if (options){
                if(options.page && options.page > 1){
                    page = options.page
                }
            }
            var sql = "select s.service_id, "
                + " s.code, "
                + " s.code_insurance, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where ( sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                + " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                + " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                + " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                + " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                + " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                + " OR s.code_insurance LIKE '%"+keyword+"' ) "
                + " and s.item_type in "
                + " ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') "
                + " and  s.disabled = 0 and source = 'hong_duc'"
                + " order by  s.item_type,s.vi_name "
            var limit = 500;
            if (page && Validator.isNumber(page) && page > 1){
                offset = limit * page;
            }else {
                offset = limit * 0;
            }
            sql +=" limit "+ limit + " offset "+ offset;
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
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    SearchByCode : function (keyword,callback,options) {
        logModel.funcName = "SearchByCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call SearchByCode!!!",logObj);
        try{
            var offset = 0;
            var page = 1;
            if (options){
                if(options.page && options.page > 1){
                    page = options.page
                }
            }
            var sql = "select s.service_id, "
                + " s.code, "
                + " s.code_insurance, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id"
                + " where  ( s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                + " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' OR s.code_insurance LIKE '%"+keyword+"' )"
                + " and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') and  s.disabled = 0 "
                + " order by  s.code,s.code_insurance,s.item_type,s.vi_name "
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            /*sql +=" limit "+ limit + " offset "+ offset;*/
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
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    SearchByCodePromise : function (code,callback,) {
        return new Promise((resolve,reject)=>{
            try{
                var sql = "select s.service_id, "
                    + " s.code, "
                    + " s.code_insurance, "
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id"
                    + " where  s.code = '" + code +"' "

                /*sql +=" limit "+ limit + " offset "+ offset;*/
                console.log(sql)
                mysqlConnection.Query(sql,function (err,result) {
            
                    if (err){
                        reject(err);
                        return;
                    }
    
                    resolve(result)
                })
            }catch (ex){
                Helper.ConsoleLog(ex);
                callback(ex);
                logger.error(ex,logObj);
            }
        })
      
    },
    FindByListServiceIDPromise : function (listService,notCheckDisable,source) {
        logModel.funcName = "FindByListServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListServiceID!!!",logObj);
        return new Promise((resolve,reject)=>{
            try{
                var strServiceID = "";
                var separateChar = ""
                for (var i=0;i < listService.length;i++){
                    strServiceID += separateChar + listService[i];
                    separateChar = ","
                }
                var sql = "select s.service_id, "
                    + " s.code,"
                    + " s.code_insurance,"
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.disabled, "
                    + " s.normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    + " where s.service_id in (" + strServiceID+ ")  ";
                    if (!notCheckDisable)
                        sql += " and  s.disabled = 0"

                    let sourceQuery = source || 'hong_duc'
                    sql += ` and  source = '${sourceQuery}'`
                    Helper.ConsoleLog(sql);
                    mysqlConnection.Query(sql,function (err,result) {
                        if(err){
                            throw err;;
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }
                        resolve(result)
                    })
            }catch (ex){
                reject(ex);
                logger.error(ex,logObj);
            }   
        })
       
    },
    FindCheckServiceIDAndSourcePromise : function (listService) {
        logModel.funcName = "FindByListServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListServiceID!!!",logObj);
        return new Promise((resolve,reject)=>{
            try{
                var strServiceID = "";
                var separateChar = ""
                for (var i=0;i < listService.length;i++){
                    strServiceID += separateChar + listService[i];
                    separateChar = ","
                }
                var sql = "select s.service_id, "
                    + " s.code,"
                    + " s.code_insurance,"
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.disabled, "
                    + " s.source, "
                    + " s.normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    + " where s.service_id in (" + strServiceID+ ")  ";
                    Helper.ConsoleLog(sql);
                    mysqlConnection.Query(sql,function (err,result) {
                        if(err){
                            throw err;;
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }
                        resolve(result)
                    })
            }catch (ex){
                reject(ex);
                logger.error(ex,logObj);
            }   
        })
       
    },
    SyncConsultation : async function(date){
        try{
            // date format = MM/DD/YYYY HH:mm
            var dateSearch = "";
            var sql = "select s.service_id, "
            + " s.code, "
            + " s.code_insurance, "
            + " s.payment_type, "
            + " s.item_type, "
            + " s.vi_name, "
            + " s.en_name, "
            + " s.normal_price, "
            + " s.insurance_price, "
            + " s.insurance_name, "
            + " sg.service_group_id, "
            + " sg.vi_name as 'vi_group_name', "
            + " sg.en_name as 'en_group_name' "
            + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id"
            + " where  ( s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
            + " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' OR s.code_insurance LIKE '%"+keyword+"' )"
            + " and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','service') and  s.disabled = 0 "
            + " order by  s.code,s.code_insurance,s.item_type,s.vi_name "
        }catch(ex){
            console.error(ex);
        }
    }
}

module.exports = Service;