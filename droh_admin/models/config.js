/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var request = require('request');
// Model 
var UserModel = require('./user');
var logModel = {
    funcName: "",
    fileName: "config",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var configSchema = new Schema({
    notification_message: {
    },
    cash_info: {},
    pac_server: {},
    his_server: {},
    created_time: Date,
    modified_time: Date,
    versions: []
})

var db = require("./db")

configSchema.pre('save', function (next) {
    console.log("pre save ");
    var sef = this;
    if (!sef.isNew) {
        sef.modified_time = new Date();
    } else {
        sef.wasNew = sel.isNew;
    }

    next()
})

configSchema.post('save', function (doc) {
    console.log("post save ")
    if (doc.wasNew) {
        Helper.RequestInternalToken(function (err, token) {
            if (err) {
                console.log(err);
                return;
            }

            if (token) {
                var droh_api = Config.droh_api;
                var route = "/config/reload";
                var url = droh_api + route;
                var header = {
                    internal_token: token
                }
                request({
                    url: url,
                    headers: header,
                }, function (err, res, body) {
                    if (err) {
                        console.log(err);
                        return;
                    }

                    console.log("body ", body);
                })
            }
        })
    }
})


configSchema.post('update', function (doc) {
    console.log("post update ");
    Helper.RequestInternalToken(function (err, token) {
        if (err) {
            console.log(err);
            return;
        }

        if (token) {
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token: token
            }
            request({
                url: url,
                headers: header,
            }, function (err, res, body) {
                if (err) {
                    console.log(err);
                    return;
                }

                console.log("body ", body);
            })
        }
    })
});

configSchema.post('findOneAndUpdate', function (doc) {
    console.log("findOneAndUpdate ");
    Helper.RequestInternalToken(function (err, token) {
        if (err) {
            console.log(err);
            return;
        }

        if (token) {
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token: token
            }
            request({
                url: url,
                headers: header,
            }, function (err, res, body) {
                if (err) {
                    console.log(err);
                    return;
                }

                console.log("body ", body);
            })
        }
    })
});

//var configModel = mongoose.model('Config', configSchema, 'config');
try{
    var configModel = require('../schema')['config']
}catch(ex){
    console.log(ex);
}

var Config = {
    Model: configModel,
    FindOne: function (callback) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!", logObj);
        try {
            var query = configModel.find({}).limit(1).sort({created_time: -1});
            query.exec(function (err, result) {
                if (err) {
                    callback(err, null);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateByID: function (id, config, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            if (config.status) {
                delete config.status;
            }

            config.modified_time = Helper.GetCurrentDate();
            configModel.update({_id: id}, {$set: config}, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    callback(err);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    FindUpdateByID: function (id, config, callback) {
        logModel.funcName = "FindUpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindUpdateByID!!!", logObj);
        try {
            if (config.status) {
                delete config.status;
            }

            config.modified_time = Helper.GetCurrentDate();
            configModel.findOneAndUpdate({_id: id}, {$set: config}, {new : true}, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    callback(err);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    UpdateConfig: function (config, callback) {
        try {
            Config.FindOne(function (err, result) {
                if (err) {
                    callback(err);
                    return
                }

                if (result.length == 0) {
                    Helper.ConsoleLog("Not found config");
                    callback('Not found config');
                    return;
                }

                Config.UpdateByID(result[0]._id, config, function (err, result) {
                    if (err) {
                        callback(err);
                        return
                    }

                    callback(null, result);
                })
            })
        } catch (ex) {
            callback(ex);
            logger.error(ex, logObj);
        }
    },
    Model: configModel,
}

module.exports = Config;