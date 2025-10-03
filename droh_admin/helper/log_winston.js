var winston = require('winston');
var moment = require('moment');
var cron = require('node-cron');
require('winston-mongodb');
let logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.simple()
        // winston.format.json()
    ),
    timestamp: true,
    defaultMeta: {
        meta: {
            service: 'console'
        }
    },
    transports: [
        //
        // - Write to all logs with level `info` and below to `combined.log` 
        // - Write all logs error (and below) to `error.log`.
        //
        // new winston.transports.File({ filename: `${moment().format('DD-MM-YYYY')}_error.log`, level: 'error' }),
        // new winston.transports.File({ filename: `${moment().format('DD-MM-YYYY_HH_mm')}_info.log`, level: 'info' }),
        new winston.transports.Console(),
    //     new winston.transports.MongoDB({
    //         db: 'mongodb://localhost:27018/droh_dev_log',
    //         collection: 'web_logs_error',
    //         handleExceptions: true,
    //         format : winston.format.json(),
    //         level: 'error',
    //         metaKey: 'meta',
    //         capped: false
    //     }),
    //     new winston.transports.MongoDB({
    //         db: 'mongodb://localhost:27018/droh_dev_log',
    //         format : winston.format.json(),
    //         collection: 'web_logs',
    //         level: 'info',
    //         metaKey: 'meta',
    //         capped: false
    //     })
        ]
});

// cron.schedule('* * * * *', () => {
//     logger = winston.createLogger({
//         level: 'info',
//         format: winston.format.json(),
//         defaultMeta: { service: 'user-service' },
//         transports: [
//             //
//             // - Write to all logs with level `info` and below to `combined.log` 
//             // - Write all logs error (and below) to `error.log`.
//             //
//             new winston.transports.File({ filename: `${moment().format('DD-MM-YYYY')}_error.log`, level: 'error' }),
//             new winston.transports.File({ filename: `${moment().format('DD-MM-YYYY_HH_mm')}_info.log`, level: 'info' })
//         ]
//     });
// });

logger.stream = {
    write: function (message, encoding) {
        logger.info(message);
    }
};


module.exports = logger;