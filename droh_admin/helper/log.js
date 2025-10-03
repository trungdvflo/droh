'use strict';

var fs = require('fs');
var path = require('path');
var moment = require('moment');
var config = require('../config/config.json');

// function getDate() {
// 	return moment(new Date()).format("YYYY-MM-DD");
// }

// function getDatetime() {
// 	return moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
// }

// function getLog(type) {
// 	type = type || 'info'
// 	var dir = config.log.log_dir;
// 	if (!dir) {
// 		dir = path.join(appRoot, 'logs');
// 	}
// 	if (!fs.existsSync(dir)) {
// 		fs.mkdirSync(dir, '0744');
// 	}
// 	var returnPath = 'oh.' + getDate() + '.log';
// 	if (type == 'error')
// 		returnPath = 'oh_error.' + getDate() + '.log';
// 	return path.join(dir, returnPath)
// }

// var ln = getLog();
// var lf = fs.createWriteStream(ln, {
// 	flags: 'a'
// });

// console.log = function (d, ...optionalParams) {
// 	var msg = d;
// 	var ll = config.log.log_level;
// 	var show_console = config.log.show_console;
// 	var level = 'info';
// 	var wr = true;
// 	if (msg instanceof Error) {
// 		msg = msg.stack;
// 		level = 'error';
// 	} else if (ll == 'error') {
// 		return;
// 	} else if (ll == 'warning') {
// 		wr = true;
// 	}

// 	if (typeof msg === 'object')
// 		try {
// 			msg = JSON.stringify(msg);
// 		} catch (ex) {
// 			msg = msg;
// 		}


// 	msg = getDatetime() + "[" + level.toUpperCase() + "] " + msg;
// 	optionalParams.forEach(param => {
// 		if (typeof param === 'object')
// 			try {
// 				param = JSON.stringify(param);
// 			} catch (ex) {
// 				param = param;
// 			}

// 		msg += " " + param;
// 	})
// 	msg += '\n';
// 	if (wr) {
// 		var ln2 = getLog();
// 		if (ln2 != ln) {
// 			lf.end();
// 			ln = ln2;
// 			lf = fs.createWriteStream(ln, {
// 				flags: 'a'
// 			});
// 		}
// 		lf.write(msg);
// 	}

// 	if (show_console)
// 		process.stdout.write(msg);
// }

// console.error = function (d,...optionalParams) {
// 	var msg = d;
// 	var ll = config.log.log_level;
// 	var level = 'info';
// 	var wr = true;
// 	if (msg instanceof Error) {
// 		msg = msg.stack;
// 		level = 'error';
// 	} 

// 	if(typeof msg instanceof Object)
// 		try { 
// 			msg = JSON.stringify(msg);
// 		}catch(ex){
// 			msg = msg;
// 		}

// 	msg = getDatetime() + "[" + level.toUpperCase() + "] " + msg; 
// 	optionalParams.forEach(param =>{
// 		if(typeof param === 'object')
// 			try{
// 				param = JSON.stringify(param);
// 			}catch(ex){
// 				param = param;
// 			}

// 		msg += " "+ param;
// 	})
// 	msg += '\n';
// 	if (wr) {
// 		var ln2 = getLog('error');
// 		if (ln2 != ln) {
// 			lf.end();
// 			ln = ln2;
// 			lf = fs.createWriteStream(ln, {
// 				flags: 'a'
// 			});
// 		}
// 		lf.write(msg);
// 	}
// 	process.stdout.write(msg);
// }

// var stream = {
// 	write: function (msg, encoding) {
// 		var ln = getLog();
// 		var lf = fs.createWriteStream(ln, {
// 			flags: 'a'
// 		});
// 		lf.write(msg);
// 	}
// }

// Log TEST
var log = require('./log_debug');

console.log = function (d, ...optionalParams) {
	var msg = d;
	var level = 'info';
	if (msg instanceof Error) {
		msg = msg.stack;
		level = 'error';
	}

	if (typeof msg instanceof Object)
		try {
			msg = JSON.stringify(msg);
		} catch (ex) {
			msg = msg;
		}

	optionalParams.forEach(param => {
		if (typeof param === 'object')
			try {
				param = JSON.stringify(param);
			} catch (ex) {
				param = param;
			}

		msg += " " + param;
	})

	if (level == 'error')
		log.error(msg, { meta: { service: 'error' } })
	else
		log.info(msg, { meta: { service: 'console' } })

	// process.stdout.write(msg);
}

console.error = function (d, ...optionalParams) {
	var msg = d;
	if (msg instanceof Error) {
		msg = msg.stack;
	}

	if (typeof msg instanceof Object)
		try {
			msg = JSON.stringify(msg);
		} catch (ex) {
			msg = msg;
		}

	optionalParams.forEach(param => {
		if (typeof param === 'object')
			try {
				param = JSON.stringify(param);
			} catch (ex) {
				param = param;
			}

		msg += " " + param;
	})

	log.error(msg, { meta: { service: 'error' } })
	//process.stdout.write(msg);
}

var stream = {
	write: function (msg, encoding) {
		log.info(msg, { meta: { service: 'console' } });
	}
}
module.exports = stream 