'use strict';

var fs = require('fs');
var path = require('path');
var moment = require('moment');
var config = require('../config/config.json');
var logger = require('./log_v3')

function getDate() {
	return moment(new Date()).format("YYYY-MM-DD");
}

function getDatetime() {
	return moment(new Date()).format("YYYY-MM-DD hh:mm:ss");
}


// console.log = function (d, ...optionalParams) {
// 	var msg = d;
// 	var ll = config.log.log_level;
// 	// var show_console = config.log.show_console;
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

// 	logger.info(msg);
// 	// if (wr) {
// 	// 	var ln2 = getLog();
// 	// 	if (ln2 != ln) {
// 	// 		lf.end();
// 	// 		ln = ln2;
// 	// 		lf = fs.createWriteStream(ln, {
// 	// 			flags: 'a'
// 	// 		});
// 	// 	}
// 	// 	lf.write(msg);
// 	// }
	// if (show_console)
		//process.stdout.write(msg);
	// }
// }

console.error = function (d,...optionalParams) {
	var msg = d;
	var ll = config.log.log_level;
	var level = 'info';
	var wr = true;
	if (msg instanceof Error) {
		msg = msg.stack;
		level = 'error';
	} 

	if(typeof msg instanceof Object)
		try { 
			msg = JSON.stringify(msg);
		}catch(ex){
			msg = msg;
		}
		
	msg = getDatetime() + "[" + level.toUpperCase() + "] " + msg; 
	optionalParams.forEach(param =>{
		if(typeof param === 'object')
			try{
				param = JSON.stringify(param);
			}catch(ex){
				param = param;
			}
			
		msg += " "+ param;
	})
	msg += '\n';
	logger.error(msg);
	// if (wr) {
	// 	var ln2 = getLog('error');
	// 	if (ln2 != ln) {
	// 		lf.end();
	// 		ln = ln2;
	// 		lf = fs.createWriteStream(ln, {
	// 			flags: 'a'
	// 		});
	// 	}
	// 	lf.write(msg);
	// }

	process.stdout.write(msg);
}

var stream = {
	write: function (msg, encoding) {
		// var ln = getLog();
		// var lf = fs.createWriteStream(ln, {
		// 	flags: 'a'
		// });
		// lf.write(msg);
		logger.info(msg);
	}
}
module.exports = stream 