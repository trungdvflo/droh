var winston = require('winston');
var moment = require('moment');
var config = require('../config/config.json')
var fs = require('fs');
require('winston-daily-rotate-file');
require('winston-mongodb');
//var path = config.log_path;
var path = `${appRoot}/log_v3`;
var dbConfig = config.log_db;
var defaultType = "DROH-API"
// if (!fs.existsSync(path)) {
//     fs.mkdirSync(path)
// }

const { createLogger, format, transports } = winston;
const { combine, timestamp, label, printf, metadata } = format;
var defaultType = "DROH-API"

const myFormat = printf(({ level, message, label, timestamp, meta }) => {
    return `[${moment(timestamp).format('YYYY-MM-DD HH:mm:ss.SSS')}] [${label}] ${level}: ${message} } \n meta : [${typeof (meta) == 'object' ? JSON.stringify(meta) : ''}]`;
});


var logger = winston.createLogger({
    level: 'info',
    format: combine(
        label({ label: defaultType }),
        winston.format.colorize(),
        // timestamp(),
        myFormat
    ),
    timestamp: true,
    transports: [
        // new (winston.transports.DailyRotateFile)({
        //     filename: path + '/droh-%DATE%.log',
        //     datePattern: 'YYYY-MM-DD-HH',
        //     zippedArchive: true,
        //     maxSize: '500m',
        //     maxFiles: '1d'
        // }),
        new winston.transports.Console()
    ]
});
logger.stream = {
    write: function (message, encoding) {
        logger.info(message);
    }
};

if (dbConfig)
    logger.add(new winston.transports.MongoDB({
        db: dbConfig,
        collection: 'log',
        handleExceptions: true,
        format: winston.format.json(),
        level: 'debug',
        metaKey: 'meta',
        capped: false
    }))

function traceCaller(n) {
    if (isNaN(n) || n < 0) n = 1;
    n += 1;
    var s = (new Error()).stack
        , a = s.indexOf('\n', 5);
    while (n--) {
        a = s.indexOf('\n', a + 1);
        if (a < 0) { a = s.lastIndexOf('\n', s.length); break; }
    }
    b = s.indexOf('\n', a + 1); if (b < 0) b = s.length;
    a = Math.max(s.lastIndexOf(' ', b), s.lastIndexOf('/', b));
    b = s.lastIndexOf(':', b);
    s = s.substring(a + 1, b);
    return s;
}

module.exports = {
    stream: logger.stream,
    info: function (msg, meta) {
        try {
            var fileAndLine = traceCaller(1);
            let funcName = 'no_function'
            if (arguments &&  arguments.callee && arguments.callee.caller && arguments.callee.caller.name)
                funcName = arguments.callee.caller.name
            let metaLog = {
                meta: {}
            }
            if (typeof msg == 'object') {
                if (msg != null && msg != undefined) {
                    metaLog.meta.data = msg;
                    msg = JSON.stringify(msg)
                }

            }

            if (msg.length > 5000) {
                msg = msg.substring(0, 5000);
                msg += "... more text.";
                metaLog.meta.data = { text : "Can not view because more large data..." };
            }

            let format = `[function: ${funcName}] [file: ${fileAndLine}] ${msg}`

            meta = meta || {}
            metaLog = { meta }
            metaLog.meta.function = funcName.toUpperCase();
            metaLog.meta.file = fileAndLine.toUpperCase();
            metaLog.meta.type = defaultType.toUpperCase();
            metaLog.meta.id = meta.id || null
            logger.info(format, metaLog)
        } catch (ex) {
            console.error(ex)
            logger.error(ex);
        }
    },
    error: function (msg, meta) {
        try {
            var fileAndLine = traceCaller(1);

            let funcName = 'no_function'
            if (arguments &&  arguments.callee && arguments.callee.caller && arguments.callee.caller.name)
                funcName = arguments.callee.caller.name

            let metaLog = {
                meta: {}
            }

            if (msg instanceof Error) {
                msg = msg.stack;
            } else
                if (typeof msg == 'object' && !(msg instanceof Error)) {
                    if (msg != null && msg != undefined) {
                        metaLog.meta.data = msg;
                        msg = JSON.stringify(msg)
                    }
                }


            let format = `[function: ${funcName}] [file: ${fileAndLine}] ${msg}`

            meta = meta || {}
            metaLog = { meta }
            metaLog.meta.function = funcName.toUpperCase();
            metaLog.meta.file = fileAndLine.toUpperCase();
            metaLog.meta.type = defaultType.toUpperCase();
            metaLog.meta.id = meta.id || null
            logger.error(format, metaLog)
        } catch (ex) {
            logger.error(ex);
        }
    },
    debug: function (msg, meta) {
        try {
            var fileAndLine = traceCaller(1);
            
            let funcName = 'no_function'
            if (arguments &&  arguments.callee && arguments.callee.caller && arguments.callee.caller.name)
                funcName = arguments.callee.caller.name

            let metaLog = {
                meta: {}
            }
            if (typeof msg == 'object') {
                if (msg != null && msg != undefined) {
                    metaLog.meta.data = msg;
                    msg = JSON.stringify(msg)
                }

            }
            let format = `[function: ${funcName}] [file: ${fileAndLine}] ${msg}`

            meta = meta || {}
            metaLog = { meta }
            metaLog.meta.function = funcName.toUpperCase();
            metaLog.meta.file = fileAndLine.toUpperCase();
            metaLog.meta.type = defaultType.toUpperCase();
            metaLog.meta.id = meta.id || null

            logger.debug(format, metaLog)
        } catch (ex) {
            logger.error(ex);
        }
    },
}
