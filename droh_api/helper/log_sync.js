const Config = require('../config/config.json');
const moment = require('moment');
const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf, colorize, splat, prettyPrint } = format;

const myFormat = printf((info) => {
  return `${info.timestamp} ${info.level}: ${info.message}`;
});

function getDate() {
  return moment(new Date()).format("YYYY-MM-DD");
}

function getDatetime() {
  return moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
}

//const LOG_LEVEL = process.env.LOG_LEVEL || 'debug';
const userError = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "error",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "error",
        filename: `${appRoot}/logs/sync/sync_user_error.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const userResult = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "info",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "info",
        filename: `${appRoot}/logs/sync/sync_user_result.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const paracError = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "error",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "error",
        filename: `${appRoot}/logs/sync/sync_parac_error.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const paracResult = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "info",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "info",
        filename: `${appRoot}/logs/sync/sync_parac_result.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const prescError = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "error",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "error",
        filename: `${appRoot}/logs/sync/sync_presc_error.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const prescResult = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "info",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "info",
        filename: `${appRoot}/logs/sync/sync_presc_result.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const invoiceError = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "error",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "error",
        filename: `${appRoot}/logs/sync/sync_invoice_error.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});

const invoiceResult = createLogger({
  transports: [
    new (transports.Console)(
      {
        level: "info",
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
    new (transports.File)(
      {
        level: "info",
        filename: `${appRoot}/logs/sync/sync_invoice_result.${getDate()}.log`,
        format: combine(
          colorize(),
          timestamp(),
          splat(),
          prettyPrint()
        )
      }
    ),
  ]
});


let data = {
  userError: (msg) => {
    if (msg.stack) {
      return userError.error(msg.stack);
    }

    return userError.error(msg);
  },
  userResult: (msg) => {
    return userResult.info(msg);
  },
  paracError: (msg) => {
    if (msg.stack) {
      return paracError.error(msg.stack);
    }

    return paracError.error(msg);
  },
  paracResult: (msg) => {
    return paracResult.info(msg);
  },
  prescError: (msg) => {
    if (msg.stack) {
      return prescError.error(msg.stack);
    }

    return prescError.error(msg);
  },
  prescResult: (msg) => {
    return prescResult.info(msg);
  },
  invoiceError: (msg) => {
    if (msg.stack) {
      return invoiceError.error(msg.stack);
    }

    return invoiceError.error(msg);
  },
  invoiceResult: (msg) => {
    return invoiceResult.info(msg);
  },
};


module.exports = data;