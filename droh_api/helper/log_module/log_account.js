let winston = require('winston');
let dailyRotateFile = require('winston-daily-rotate-file');
let moment = require('moment');
let fs = require('fs');
let path = './logs';
let folder = 'account';
let pathLog = path + '/' + folder;
if (fs.existsSync(pathLog) === false) {
  fs.mkdirSync(pathLog);
}

var logger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.label({ label: '[Account]' }),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.prettyPrint()
  ),
  transports: [
    //
    // - Write to all logs with level `info` and below to `combined.log`
    // - Write all logs error (and below) to `error.log`.
    //
    new winston.transports.DailyRotateFile({
      filename: `./${pathLog}/debug.log`,
      datePattern: 'YYYY-MM-DD',
      level: 'debug'
    }),
    new winston.transports.DailyRotateFile({
      filename: `./${pathLog}/error.log`,
      datePattern: 'YYYY-MM-DD',
      level: 'error'
    })
    //   new winston.transports.File({ filename: `./${pathLog}/${moment().format('DD_MM_YYYY_HH_mm')}.debug.log` , level : 'debug' })
  ]
});

module.exports = logger;
