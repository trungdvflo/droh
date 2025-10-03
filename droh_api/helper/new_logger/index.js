const winston = require('winston');
const { Papertrail } = require('winston-papertrail');

const winstonPapertrail = new Papertrail({
  hostname: 'OH-API',
  host: 'logs5.papertrailapp.com',
  port: 49139,
  handleExceptions: true
});
const logger = winston.createLogger();
logger.add(winstonPapertrail);
module.exports = logger;
