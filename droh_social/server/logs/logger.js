var winston = require('winston');
var path = require('path');

var path_file = path.join(__dirname, "../logs/access.log")

console.log('path', path_file)

var logger = new (winston.Logger)({
    transports: [
        new (winston.transports.File)({
            name: 'info-file',
            filename: path_file,
            level: 'info',
            json: true,
            maxsize: 5242880,
            maxFiles: 5
        }),
        new (winston.transports.File)({
            name: 'error-file',
            filename: path_file,
            handleExceptions: true,
            level: 'error',
            json: true,
            maxsize: 5242880,
            maxFiles: 5
        })
    ]
});
logger.stream = {
    write: function (message, encoding) {
        logger.info(message);
    }
};
logger.cli();
module.exports = logger;


