/**
 * Created by Admin on 4/22/2017.
 */
var mysqlConnection = require('../helper/mysql_connection');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
var logModel = {
    funcName : "",
    fileName : "drug",
    type : "model"
}
var logObj = "";
var nconf = require("nconf");
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var database_drug = {
    prefix : "oh_"
}

if(nconf.get("database_drug")){
    database_drug = nconf.get("database_drug")
}else{
    var fs = require("fs");
    nconf.set("database_drug",database_drug)
}

var prefix = "";
if (database_drug && database_drug.prefix){
    prefix = database_drug.prefix;
}
/*
var Drug = {
    GetAll : function (callback,page) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            var sql = "select dm.drug_material_id,"
                + " dm.proprietary_name,"
                + " dm.insurance_name,"
                + " dm.code,"
                + " dm.code_insurance,"
                + " don.name as 'original_name',"
                + " du.*, "
                + " dm.price "
                + " from drug_material dm "
                + " inner join drug_material_drug_original_name dmdon on dm.drug_material_id = dmdon.drug_material_id "
                + " inner join drug_original_name don  on don.drug_original_name_id = dmdon.drug_original_name_id  "
                + " inner join default_usage du on dm.default_usage_id = du.default_usage_id "
                + " where dm.disable = 0 "
                + " order by  dm.proprietary_name,dm.insurance_name "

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
    FindByOriginalName : function (original_name,callback,page){
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            var sql = "SELECT dm.drug_material_id,"
                + " dm.proprietary_name,"
                + " dm.insurance_name,"
                + " dm.code,"
                + " dm.code_insurance,"
                + " don.name as 'original_name',"
                + " du.*, "
                + " dm.price "
                + " from drug_material dm "
                + " inner join drug_material_drug_original_name dmdon on dm.drug_material_id = dmdon.drug_material_id "
                + " inner join drug_original_name don  on don.drug_original_name_id = dmdon.drug_original_name_id  "
                + " inner join default_usage du on dm.default_usage_id = du.default_usage_id "
                + " WHERE (don.name LIKE '" + original_name + "%' OR don.name LIKE '%" +original_name +"%' OR  don.name LIKE '%"+original_name+"')"
                + " and  TRIM(don.name) > '' and dm.disable = 0  ORDER BY don.name"
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
    FindByListDrug : function (listDrug,callback) {
        logModel.funcName = "FindByListDrug";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListDrug!!!",logObj);
        try{
            var strDrugID = "";
            var separateChar = ""
            for (var i=0;i < listDrug.length;i++){
                strDrugID += separateChar + listDrug[i];
                separateChar = ","
            }
            
            console.log('listDrug - strDrugID-----------------', listDrug, strDrugID);
            var sql = "select dm.drug_material_id,"
                + " dm.proprietary_name,"
                + " dm.insurance_name,"
                + " dm.code,"
                + " dm.code_insurance,"
                + " don.name as 'original_name',"
                + " du.*, "
                + " dm.price,"
                + " (select sum(price) from drug_material where drug_material_id in (" + strDrugID+ ")) as 'total_price'  "
                + " from drug_material dm "
                + " inner join drug_material_drug_original_name dmdon on dm.drug_material_id = dmdon.drug_material_id "
                + " inner join drug_original_name don  on don.drug_original_name_id = dmdon.drug_original_name_id  "
                + " inner join default_usage du on dm.default_usage_id = du.default_usage_id "
                + " where  dm.drug_material_id in (" + strDrugID+ ")  and dm.disable = 0 ";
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
    FindByProName : function (keyword,callback,page){
        logModel.funcName = "FindByProName";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProName!!!",logObj);
        try{
            var offset = 0;
            var limit = 500;
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            var sql = "SELECT dm.drug_material_id,"
                + " dm.proprietary_name,"
                + " dm.insurance_name,"
                + " dm.code,"
                + " dm.code_insurance,"
                + " don.name as 'original_name',"
                + " du.*, "
                + " dm.price "
                + " from drug_material dm "
                + " inner join drug_material_drug_original_name dmdon on dm.drug_material_id = dmdon.drug_material_id "
                + " inner join drug_original_name don  on don.drug_original_name_id = dmdon.drug_original_name_id  "
                + " inner join default_usage du on dm.default_usage_id = du.default_usage_id "
                + " WHERE (dm.proprietary_name LIKE '" + keyword + "%' OR dm.proprietary_name LIKE '%" +keyword +"%' OR  dm.proprietary_name LIKE '%"+keyword+"'"
                + " or dm.code LIKE '" + keyword + "%' OR dm.code LIKE '%" +keyword +"%' OR  dm.code LIKE '%"+keyword+"'"
                + " or dm.code_insurance LIKE '" + keyword + "%' OR dm.code_insurance LIKE '%" +keyword +"%' OR  dm.code_insurance LIKE '%"+keyword+"')"
                + " and  TRIM(don.name) > '' and dm.disable = 0   ORDER BY dm.proprietary_name"
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
    FindByCode : function (keyword,callback,options) {
        logModel.funcName = "FindByProName";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProName!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            if (options){
                if(options.page && options.page > 1){
                    offset = limit * (options.page -1);
                }
            }
            var sql = "SELECT dm.drug_material_id,"
                + " dm.proprietary_name,"
                + " dm.insurance_name,"
                + " dm.code,"
                + " dm.code_insurance,"
                + " don.name as 'original_name',"
                + " du.*, "
                + " dm.price "
                + " from drug_material dm "
                + " inner join drug_material_drug_original_name dmdon on dm.drug_material_id = dmdon.drug_material_id "
                + " inner join drug_original_name don  on don.drug_original_name_id = dmdon.drug_original_name_id  "
                + " inner join default_usage du on dm.default_usage_id = du.default_usage_id "
                + " WHERE (dm.code LIKE '" + keyword + "%' OR dm.code LIKE '%" +keyword +"%' OR  dm.code LIKE '%"+keyword+"'"
                + " or dm.code_insurance LIKE '" + keyword + "%' OR dm.code_insurance LIKE '%" +keyword +"%' OR  dm.code_insurance LIKE '%"+keyword+"')"
                + " and  TRIM(don.name) > '' and dm.disable = 0 "
                + " ORDER BY dm.code,dm.code_insurance"
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}
*/
var DrugV2 = {
    GetAll : function (callback,page) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            var sql = "select dm.id as drug_material_id, "
            + " dm.proprietary_name, "
            + " dm.code, "
            + " dm.price, "
            + " orin.name as 'original_name', "
            + " du.vi_name as 'default_usage',"
            + " iu.name as 'unit' "
            + " from "+prefix+"drug_materials dm  "
            + " inner join "+prefix+"drug_materials_original_names dmon on dm.id = dmon.drug_material_id "
            + " inner join "+prefix+"original_names orin on dmon.original_name_id = orin.id "
            + " inner join "+prefix+"default_usages du on du.id = dm.default_usage_id "
            + " inner join "+prefix+"item_units iu on iu.id = dm.item_unit_id "
            + " where dm.disable = 0 and dm.price  > 0 "
            + " order by  dm.proprietary_name "

            Helper.ConsoleLog(sql);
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
    FindByOriginalName : function (original_name,callback,page){
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            var sql =  " select dm.id as drug_material_id, "
                + " dm.proprietary_name, "
                + " dm.code, "
                + " dm.price, "
                + " orin.name as 'original_name', "
                + " ifnull(du.vi_name, '') as 'default_usage', "
                + " iu.name as 'unit' "
                + " from "+prefix+"drug_materials_original_names dmon "
                + " inner join "+prefix+"original_names orin on dmon.original_name_id = orin.id "
                + " inner join "+prefix+"drug_materials dm on dm.id  = dmon.drug_material_id "
                + " inner join "+prefix+"default_usages du on du.id = dm.default_usage_id "
                + " inner join "+prefix+"item_units iu on iu.id = dm.item_unit_id "
                + " where dm.disable = 0 "
                + " and (orin.name LIKE '" + original_name + "%' "
                + " OR orin.name LIKE '%" + original_name + "%'  "
                + " OR  orin.name LIKE '%" + original_name + "') and dm.price  > 0"
                + " order by orin.name "
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
    FindByListDrug : function (listDrug,callback) {
        logModel.funcName = "FindByListDrug";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByListDrug!!!",logObj);
        try{
            var strDrugID = "";
            var separateChar = ""
            for (var i=0;i < listDrug.length;i++){
                strDrugID += separateChar + listDrug[i].drug_material_id;
                separateChar = ","
            }
            console.log('strDrugID------------------------------------', listDrug, strDrugID);
            var sql = "select dm.id as drug_material_id, "
                + " dm.proprietary_name, "
                + " dm.code, "
                + " dm.price, "
                + " orin.name as 'original_name', "
                + " du.vi_name as 'default_usage',"
                + " iu.name as 'unit' "
                + " from "+prefix+"drug_materials dm  "
                + " inner join "+prefix+"drug_materials_original_names dmon on dm.id = dmon.drug_material_id "
                + " inner join "+prefix+"original_names orin on dmon.original_name_id = orin.id "
                + " inner join "+prefix+"default_usages du on du.id = dm.default_usage_id "
                + " inner join "+prefix+"item_units iu on iu.id = dm.item_unit_id "
                + " where dm.disable = 0  and dm.price  > 0 "
                + " and dm.id in (" + strDrugID+ ") "
                + " order by  dm.proprietary_name "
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
    FindByProName : function (keyword,callback,page){
        logModel.funcName = "FindByProName";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProName!!!",logObj);
        try{
            var offset = 0;
            var limit = 500;
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            var sql = "select dm.id as drug_material_id, "
                + " dm.proprietary_name, "
                + " dm.code, "
                + " dm.price, "
                + " orin.name as 'original_name', "
                + " du.vi_name as 'default_usage',"
                + " iu.name as 'unit' "
                + " from "+prefix+"drug_materials dm  "
                + " inner join "+prefix+"drug_materials_original_names dmon on dm.id = dmon.drug_material_id "
                + " inner join "+prefix+"original_names orin on dmon.original_name_id = orin.id "
                + " inner join "+prefix+"default_usages du on du.id = dm.default_usage_id "
                + " inner join "+prefix+"item_units iu on iu.id = dm.item_unit_id "
                + " where dm.disable = 0  "
                + " and (dm.proprietary_name LIKE '" + keyword + "%' "
                + " or dm.proprietary_name LIKE '%" +keyword +"%' "
                + " or  dm.proprietary_name LIKE '%"+keyword+"'"
                + " or dm.code LIKE '" + keyword + "%' "
                + " or dm.code LIKE '%" +keyword +"%' "
                + " or  dm.code LIKE '%"+keyword+"') and dm.price  > 0"
                + " order by  dm.proprietary_name "
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
    FindByCode : function (keyword,callback,options) {
        logModel.funcName = "FindByProName";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByProName!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            if (options){
                if(options.page && options.page > 1){
                    offset = limit * (options.page -1);
                }
            }
            var sql = "select dm.id as drug_material_id, "
                + " dm.proprietary_name, "
                + " dm.code, "
                + " dm.price, "
                + " orin.name as 'original_name', "
                + " du.vi_name as 'default_usage',"
                + " iu.name as 'unit' "
                + " from "+prefix+"drug_materials dm  "
                + " inner join "+prefix+"drug_materials_original_names dmon on dm.id = dmon.drug_material_id "
                + " inner join "+prefix+"original_names orin on dmon.original_name_id = orin.id "
                + " inner join "+prefix+"default_usages du on du.id = dm.default_usage_id "
                + " inner join "+prefix+"item_units iu on iu.id = dm.item_unit_id "
                + " where dm.disable = 0  "
                + " and ( dm.code LIKE '" + keyword + "%' "
                + " or dm.code LIKE '%" +keyword +"%' "
                + " or  dm.code LIKE '%"+keyword+"') and dm.price  > 0"
                + " order by dm.code "
            sql +=" LIMIT "+ limit + " OFFSET "+ offset;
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
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    }
}

//module.exports.Drug = Drug;
module.exports.Drug = DrugV2;