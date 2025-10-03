/**
 * Created by Admin on 3/16/2017.
 */
var winston = require('winston');
var Helper = require('./helper');
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: 'config/config.json' })
var logPath = nconf.get('log')
var path = appRoot + "/logs/pharmacy";

function OtherLogger (type){
    var filename = "other"
    switch (type.toString().toLowerCase())
    {
        case "pharmacy_request" :
            filename = "pharmacy_request";
            break; 
    }

    var localpath = path + "/" + filename + ".log";
    this.logger = new (winston.Logger)({
        transports: [
            new (winston.transports.File)({
                name: 'pharmacy_log_info',
                filename: localpath,
                level: 'info',
                json : false,
                maxsize: 5242880,
                maxFiles: 10
            }),
            new (winston.transports.File)({
                name: 'pharmacy_log_error',
                filename: localpath,
                handleExceptions: true,
                level: 'error',
                json : false,
                maxsize: 5242880,
                maxFiles: 10
            })
        ]
    });
    this.logger.cli();
}

OtherLogger.prototype.logger = function(){
    return this.logger;
}

module.exports = OtherLogger;
