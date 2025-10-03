// /**
//  * Created by Admin on 3/16/2017.
//  */
// var winston = require('winston');
// var Helper = require('./helper');
// var nconf = require('nconf');
// nconf.argv()
//     .env()
//     .file({ file: 'config/config.json' })
// var logPath = nconf.get('log')
// var path = appRoot + "/logs/doctor-oneHealth.log";
// if (logPath && logPath.path){
//     path =appRoot + logPath.path
// }
// var logger = new (winston.Logger)({
//     transports: [
//         new winston.transports.Console(),
//         /*new (winston.transports.File)({
//             name: 'info-file',
//             filename: path,
//             level: 'info',
//             json : false,
//             maxsize: 5242880,
//             maxFiles: 5
//         }),
//         new (winston.transports.File)({
//             name: 'error-file',
//             filename: path,
//             handleExceptions: true,
//             level: 'error',
//             json : false,
//             maxsize: 5242880,
//             maxFiles: 5
//         })*/
//     ]
// });

// logger.stream = {
//     write: function(message, encoding){
//         logger.info(message);
//     }
// };

// logger.cli();
// module.exports = logger;
module.exports = require('./log_winston')
