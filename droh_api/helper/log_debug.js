const Config = require('../config/config.json');
const Constant = require("../contants");
const moment = require('moment');
const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf, colorize, splat } = format;

const myFormat = printf((info) => {
  return `${info.timestamp} ${info.level}: ${info.message}`;
});

const myFormat2 = printf((info) => {
  //return `${info.timestamp} ${info.level}: ${info.message}`;
  var string = {
    timestamp : info.timestamp,
    level: info.level,
    message: info.message
  }
  return JSON.stringify(string);
});

function getDate() {
  return moment(new Date()).format("YYYY-MM-DD");
}

function getDatetime() {
  return moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
}

//const LOG_LEVEL = process.env.LOG_LEVEL || 'debug';
const loggerError = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "error",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          myFormat
        )
      }
    ),
    new (transports.File)(
      {
        level: "error",
        filename: `${appRoot}/logs/oh_error.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          myFormat
        )
      }
    ),
  ]
});

const loggerInfo = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "info",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          myFormat
        )
      }
    ),
  ]
});

const loggerDebug = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "debug",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          myFormat
        )
      }
    ),
    new (transports.File)(
      {
        level: "debug",
        filename: `${appRoot}/logs/oh_debug.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          myFormat
        )
      }
    ),
  ]
});

const list_monitor = [
  //format type : {num}_[{Controller}.{Function}]_{name}
  //Api begin with 100
  {
    type: "100_[HIS_API.CTRL.FIND_ORDER_WITH_CODE]_HIS_GET_ORDER",
    desc:"Ghi nhận lúc HIS gọi qua để lấy đơn hàng"
  }
];

const list_monitor_log = {};

for (var i = 0; i < list_monitor.length; i++) {
   list_monitor_log[`${list_monitor[i].type}`] = createLogger({
    transports: [
      new (transports.File)(
        {
          level: "debug",
          filename: `${appRoot}/logs/monitor/${list_monitor[i].type}.log`,
          format: combine(
            colorize(),
            timestamp(),
            splat(),
            myFormat2
          )
        }
      ),
    ]
  });
}

let data = {
  error: (msg) => {
    if (msg.stack) {
      return loggerError.error(msg.stack);
    }

    return loggerError.error(msg);
  },
  info: (msg) => {
    return loggerInfo.info(JSON.stringify(msg));
  },
  debug: (msg) => {
    return loggerDebug.debug(JSON.stringify(msg));
  },
  monitor: (data) => {
    if(!data.type || !list_monitor_log[data.type]) return;
    return list_monitor_log[data.type].debug(data.data);
  },
};

if(Constant.ENV == "prod"){
  data.debug = (msg) => {console.log(msg)};
  data.info = (msg) => {console.log(msg)};
}

module.exports = data;