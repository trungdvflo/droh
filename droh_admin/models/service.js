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
    GetAll : function (callback,options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            options = options || {}
            var page = 1;
            var keyword = "";
            var limitRecord = Object.assign(limit);
            if(options.page) page = options.page;
            if(options.search){
                keyword = options.search;
            }
            if(options.limit){
                limitRecord = parseInt(options.limit);
            }
            if(options.showall){
                page = 1;
                limitRecord = 1000;
            }

            var sql = "select s.service_id, "
                + " s.code, "
                + " s.code_insurance, "
                + " s.payment_type, "
                + " s.item_type, "
                + " s.vi_name, "
                + " s.en_name, "
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                if(keyword == ""){
                    sql+= " where s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') and  s.disabled = 0"
                }else{
                    sql+= " where  (sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                    sql+= " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                    sql+= " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                    sql+= " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                    sql+= " OR s.code_insurance LIKE '%"+keyword+"') "
                    sql+= " and s.item_type in "
                    sql+= " ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') "
                    sql+= " and  s.disabled = 0 "
                }
                sql+= " order by  s.item_type,s.vi_name "
            if (page && Validator.isNumber(page) && page > 0){
                offset = limitRecord * (page - 1);
            }
            sql +=" limit "+ limitRecord + " offset "+ offset;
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
        logModel.funcName = "FindOneByID";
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
                + " s.disabled, "
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where s.service_id = ? and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') and  s.disabled = 0"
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
    FindOneByIDV2 : function (id,callback) {
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        try{
            var sql = "select *"
                + " from service"
                + " where service_id = ?";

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
    FindOneByIDWithPromise : function(id,notCheckDisable){
        return new Promise((resolve,reject)=>{
            try{
                var sql = "select s.service_id, "
                    + " s.code, "
                    + " s.code_insurance, "
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.disabled, "
                    + " s.normal_price as his_price,"
                    + " s.oh_price as normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    + " where s.service_id = ? and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') "
                    if (!notCheckDisable)
                        sql += " and  s.disabled = 0"
                mysqlConnection.Query(sql,[id],function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        Helper.ConsoleLog(err);
                        logger.error(err,logObj);
                        reject(err);
                        return;
                    }
    
                    resolve(result);
                })
            }catch (ex){
                reject(ex);
                console.error(ex);
            }
        })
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
                + " s.disbaled, "
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where sg.service_group_id = ? and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') and  s.disabled = 0"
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
    FindByListServiceID : function (listService,callback) {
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
                + " s.disabled, "
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where s.service_id in (" + strServiceID+ ") and  s.disabled = 0 ";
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
    FindByListServiceIDWithPromise : function (listService,source) {
        logModel.funcName = "FindByListServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListServiceID!!!",logObj);
        return new Promise(function(resolve,reject){
            try{
                var strServiceID = "";
                var separateChar = "";
                if(!listService) listService = []; 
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
                    + " s.normal_price as his_price,"
                    + " s.oh_price as normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    + " where s.service_id in (" + strServiceID+ ") and  s.disabled = 0 ";
                    if (source){
                        sql += ` and source ='${source}'`
                    }
                    Helper.ConsoleLog("sql ==",sql);
                    mysqlConnection.Query(sql,function (err,result) {
                        if(err){
                            reject(err);
                            Helper.ConsoleLog(err);
                            logger.error(err,logObj);
                            return;
                        }
                        
                        console.log("result ",result)
                        resolve(result);
                    })
            }catch (ex){
                console.log(ex);
                logger.error(ex,logObj);
                reject(ex);
            }
        })  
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
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                + " where  sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                + " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                + " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                + " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                + " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                + " or s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                + " OR s.code_insurance LIKE '%"+keyword+"' "
                + " and s.item_type in "
                + " ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') "
                + " and s.disabled = 0 "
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
                + " s.normal_price as his_price,"
                + " s.oh_price as normal_price, "
                + " s.insurance_price, "
                + " s.insurance_name, "
                + " sg.service_group_id, "
                + " sg.vi_name as 'vi_group_name', "
                + " sg.en_name as 'en_group_name' "
                + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id"
                + " where   s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                + " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' OR s.code_insurance LIKE '%"+keyword+"' "
                + " and s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') and  s.disabled = 0 "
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
    CountServices : async function(options){
        return new Promise(function(resolve,reject){
            try{
                options = options || {}
                var keyword = "";
                if(options.search){
                    keyword = options.search;
                }
                options.source = options.source ? options.source : "hong_duc";    
                var sql = "select COUNT(s.service_id) AS NumberOfServices from service s inner join service_group sg on s.service_group_id = sg.service_group_id ";
                if(keyword == ""){
                    sql+= " where s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation') and  s.disabled = 0"
                }else{
                    sql+= " where  (sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                    sql+= " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                    sql+= " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                    sql+= " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                    sql+= " OR s.code_insurance LIKE '%"+keyword+"') "
                    sql+= " and s.item_type in "
                    sql+= " ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','vaccine') "
                    sql+= " and  s.disabled = 0 "
                }
                sql+= " and source= '"+options.source + "'";
                sql+= " order by  s.item_type,s.vi_name "
                mysqlConnection.Query(sql,function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        throw err;
                        return;
                    }
    
                    resolve(result);
                })
            }catch(ex){
                console.log(ex);
                reject(ex);
            }
        }) 
    },
    GetAllWithPromise : function (options) {
        logModel.funcName = "GetAllWithPromise";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAllWithPromise!!!",logObj);
        return new Promise(function(resolve,reject){
            try{
                var offset = 0;
                options = options || {}
                var page = 1;
                var keyword = "";
                var limitRecord = Object.assign(limit);
                if(options.page) page = options.page;
                if(options.search){
                    keyword = options.search;
                }
                if(options.limit){
                    limitRecord = parseInt(options.limit);
                }
                if(options.showall){
                    page = 1;
                    limitRecord = 1000;
                }
                options.source = options.source ? options.source : "hong_duc";    
                var sql = "select s.service_id, "
                    + " s.code, "
                    + " s.code_insurance, "
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.normal_price as his_price,"
                    + " s.oh_price as normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    if(keyword == ""){
                        sql+= " where s.item_type in ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service') and  s.disabled = 0"
                    }else{
                        sql+= " where  (sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                        sql+= " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                        sql+= " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                        sql+= " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                        sql+= " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                        sql+= " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                        sql+= " OR s.code_insurance LIKE '%"+keyword+"') "
                        sql+= " and s.item_type in "
                        sql+= " ('laboratory','radiology','endoscopy','x_ray','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc','ct','mri','consultation','service','vaccine') "
                        sql+= " and  s.disabled = 0 "
                    }
                    sql+= " and source= '"+options.source + "'";
                    sql+= " order by  s.item_type,s.vi_name "
                if (page && Validator.isNumber(page) && page > 0){
                    offset = limitRecord * (page - 1);
                }
                sql +=" limit "+ limitRecord + " offset "+ offset;
                mysqlConnection.Query(sql,async function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        throw err;
                        return;
                    }

                    var count = await Service.CountServices(options)
                    resolve({ list :  result, count : count ? count[0].NumberOfServices : 0 });
                })
            }catch (ex){
                console.log(ex);
                reject(ex);
            }
        })
       
    },

    CountServicesV2 : async function(options){
        return new Promise(function(resolve,reject){
            try{
                options = options || {}
                var keyword = "";
                if(options.search){
                    keyword = options.search;
                }

                var sql = "select COUNT(s.service_id) AS NumberOfServices from service s inner join service_group sg on s.service_group_id = sg.service_group_id where 1=1";
                if(keyword != ""){
                    sql+= " AND (sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                    sql+= " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                    sql+= " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                    sql+= " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                    sql+= " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                    sql+= " OR s.code_insurance LIKE '%"+keyword+"') ";
                }

                if(options.is_disable != "" && options.hasOwnProperty('is_disable')){
                    sql+= " AND s.disabled = " + options.is_disable;
                }

                if(options.bhyt != "" && options.hasOwnProperty('bhyt')){
                    sql+= " AND s.is_bhyt_replacement = " + options.bhyt;
                }

                if(options.item_type){
                    sql+= " AND s.item_type = '" + options.item_type + "'";
                }

                if(options.service_group_id){
                    sql+= " AND s.service_group_id = " + options.service_group_id;
                }
                
                if(options.source){
                    sql+= " and source= '"+options.source + "'";
                }

                mysqlConnection.Query(sql,function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        throw err;
                        return;
                    }
    
                    resolve(result);
                })
            }catch(ex){
                console.log(ex);
                reject(ex);
            }
        }) 
    },
    GetAllWithPromiseV2: function (options) {
        logModel.funcName = "GetAllWithPromise";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAllWithPromise!!!",logObj);
        return new Promise(function(resolve,reject){
            try{
                var offset = 0;
                options = options || {}
                var page = 1;
                var keyword = "";
                var limitRecord = Object.assign(limit);
                if(options.page) page = options.page;
                if(options.search){
                    keyword = options.search;
                }
                if(options.limit){
                    limitRecord = parseInt(options.limit);
                }
                if(options.showall){
                    page = 1;
                    limitRecord = 1000;
                }
    
                var sql = "select s.service_id, "
                    + " s.code, "
                    + " s.code_insurance, "
                    + " s.payment_type, "
                    + " s.item_type, "
                    + " s.vi_name, "
                    + " s.en_name, "
                    + " s.normal_price as his_price,"
                    + " s.oh_price as normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " s.update_at, "
                    + " s.drkhoa_price, "
                    + " s.disabled, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id where 1=1"
                    if(keyword != ""){
                        sql+= " AND (sg.vi_name LIKE '" + keyword + "%' OR sg.vi_name LIKE '%" +keyword +"%' OR  sg.vi_name LIKE '%"+keyword+"' "
                        sql+= " or sg.en_name LIKE '" + keyword + "%' OR sg.en_name LIKE '%" +keyword +"%' OR  sg.en_name LIKE '%"+keyword+"' "
                        sql+= " or s.vi_name LIKE '" + keyword + "%' OR  s.vi_name LIKE '%" +keyword +"%' OR   s.vi_name LIKE '%"+keyword+"' "
                        sql+= " or s.en_name LIKE '" + keyword + "%' OR  s.en_name LIKE '%" +keyword +"%' OR   s.en_name LIKE '%"+keyword+"' "
                        sql+= " or s.code LIKE '" + keyword + "%' OR  s.code LIKE '%" +keyword +"%' OR   s.code LIKE '%"+keyword+"' "
                        sql+= " or  s.code_insurance LIKE '" + keyword + "%' OR   s.code_insurance LIKE '%" +keyword +"%' "
                        sql+= " OR s.code_insurance LIKE '%"+keyword+"') ";
                    }

                    if(options.is_disable != "" && options.hasOwnProperty('is_disable')){
                        sql+= " AND s.disabled = " + options.is_disable;
                    }

                    if(options.bhyt != "" && options.hasOwnProperty('bhyt')){
                        sql+= " AND s.is_bhyt_replacement = " + options.bhyt;
                    }

                    if(options.item_type){
                        sql+= " AND s.item_type = '" + options.item_type + "'";
                    }

                    if(options.source){
                        sql+= " and source= '"+options.source + "'";
                    }

                    if(options.service_group_id){
                        sql+= " AND s.service_group_id = " + options.service_group_id;
                    }
                        sql+= " order by s.disabled, s.vi_name "
                    if (page && Validator.isNumber(page) && page > 0){
                        offset = limitRecord * (page - 1);
                    }
                sql +=" limit "+ limitRecord + " offset "+ offset;
                mysqlConnection.Query(sql,async function (err,result) {
                    Helper.ConsoleLog("MySQL execute !!!")
                    Helper.ConsoleLog("sql: %s",sql);
                    if (err){
                        throw err;
                        return;
                    }

                    var count = await Service.CountServicesV2(options)
                    resolve({ list :  result, count : count ? count[0].NumberOfServices : 0 });
                })
            }catch (ex){
                console.log(ex);
                reject(ex);
            }
        })
       
    },
    FindByListID : function(listService,source){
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
                    + " s.normal_price as his_price,"
                    + " s.oh_price as normal_price, "
                    + " s.insurance_price, "
                    + " s.insurance_name, "
                    + " sg.service_group_id, "
                    + " sg.vi_name as 'vi_group_name', "
                    + " sg.en_name as 'en_group_name' "
                    + " from service s inner join service_group sg on s.service_group_id = sg.service_group_id "
                    + " where s.service_id in (" + strServiceID+ ") and  s.disabled = 0 ";
                    if (source)
                        sql += ` and source ='${source}'`
                    Helper.ConsoleLog(sql);
                    mysqlConnection.Query(sql,function (err,result) {
                        if(err){
                            throw err;
                            return;
                        }

                        resolve(result);
                      
                    })
            }catch (ex){
                console.error(ex);
                reject(ex);
            }
        })
       
    },
    UpdateById: function(queryParams, id){
        return new Promise((resolve,reject)=>{
            try{
                let sql = "UPDATE service SET ? WHERE service_id = ?";
                let bind = [queryParams, id];
                Helper.ConsoleLog(sql);
                return new Promise((resolve, reject) => {
                    mysqlConnection.Query(sql, bind, function(err, result){
                        if (err) {
                            console.log(err);
                            throw err;
                            return false;
                        }

                        console.log("Result update ====", result);

                        resolve( result);
                        return true;
                    });
                });
            }catch (ex){
                console.error(ex);
                reject(ex);
            }
        })
       
    }
}

module.exports = Service;