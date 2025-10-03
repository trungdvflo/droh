/**
 * Created by Admin on 6/27/2017.
 */
var UserModel = require('../models/user');
var RateModel = require('../models/rate');
var QuestionAnswerModel = require('../models/question_answer')
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "rate",
    type : "service"
}
var logObj = "";
var mongoose = require("mongoose");
var RateService = {
    RateToUser : function (rateUser,userRate,rate,comment,type,id,callback) {
        logModel.funcName = "RateToUser";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call RateToUser!!!",logObj);
        try{

            // Check exist
            var condition = {
                status : -99
            }
            if (type ){
               if(type == 1){
                    condition = {
                        rate_info : {
                            $elemMatch : {
                                question :  mongoose.Types.ObjectId(id),
                                "user._id" : mongoose.Types.ObjectId(userRate)
                            }
                        }
                    }
                }
            }

            Helper.ConsoleLog(JSON.stringify(condition))
            RateModel.FindByOption(condition,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length > 0){
                    callback("Can not rate id not allow");
                    return
                }

                Helper.ConsoleLog("Result:")
                Helper.ConsoleLog(result)

                var func = "CalculateRate('"+rateUser+"','"+ userRate +"',"+ rate +",'"+comment+"',"+type+",'"+id+"')";
                Helper.ConsoleLog(func);
                mongoose.connection.db.eval(func, function(err, result) {
                    if (err){
                        logger.error(err);
                        callback(err);
                        return;
                    }

                    Helper.ConsoleLog(result);
                    if(result){
                        if(type && type == 1 && id){
                            QuestionAnswerModel.PushDataByCondition({ _id : id },{ people_rate : userRate  },function (err,result) {
                                if(err){
                                    logger.error(err);
                                    Helper.ConsoleLog(err);
                                    return;
                                }

                                Helper.ConsoleLog(result);
                            })
                        }
                    }

                    callback(null,result);
                });
            })

        }catch (ex){
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = RateService;