/**
 * Created by Admin on 4/24/2017.
 */
/**
 * Created by Admin on 4/22/2017.
 */
var mysqlConnection = require('../helper/mysql_connection');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require("../helper/validator");
var logModel = {
    funcName : "",
    fileName : "unit",
    type : "model"
}
var logObj = "";
var Unit = {
    GetAll : function (callback,page) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            var sql = " select ev.vi_title, "
                + " ev.en_title, "
                + " ed.name, "
                + " ed.title, "
                + " ed.enumeration_id "
                + " from enumeration_definition ed"
                + " inner join enumeration_value ev on ed.enumeration_id = ev.enumeration_id"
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
    FindByID : function (id,callback) {
        logModel.funcName = "FindByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByID!!!",logObj);
        try{
            var sql = "select"
                +  " `key`, "
                + " `value`, "
                + " `vi_title`, "
                + " `en_title`, "
                + " `status`, "
                + " `enumeration_id` "
                + " from enumeration_value "
                + " where enumeration_id = ?"
                mysqlConnection.Query(sql,id,function (err,result) {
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
    FindByDrugID : function (id,callback,page){
        logModel.funcName = "FindByDrugID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByDrugID!!!",logObj);
        try{
            var offset = 0;
            var limit = 100;
            if (page && Validator.isNumber(page) && page > 0){
                offset = limit * page;
            }
            var sql = " select dm.drug_material_id, "
                + " ev.vi_title, "
                + " ev.en_title, "
                + " ed.name, "
                + " ed.title, "
                + " ed.enumeration_id "
                + " from enumeration_definition ed"
                + " inner join enumeration_value ev on ed.enumeration_id = ev.enumeration_id "
                + " inner join drug_material dm on dm.enum_unit_import_sell = ev.key "
                + " where dm.drug_material_id = ?"
            Helper.ConsoleLog(sql);
            mysqlConnection.Query(sql,[id],function (err,result) {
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
    }
}

module.exports = Unit;