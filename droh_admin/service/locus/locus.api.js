const request     = require('request');
const Constant    = require("./../../constant");
const LogDebug    = require('../../helper/log_debug');
const CustomError = require('../../helper/custom_error');

// var LocusServer = {
// 	domain: 'https://locus-api.com/v1/client/onehealth-devo',
// 	username: 'onehealth-devo',
// 	password: '1dd62f56-d5d5-4313-9381-7d6632282a71'
// }

// if(Constant.ENV == "Pro"){
// 	LocusServer = {
// 		domain: 'https://locus-api.com/v1/client/onehealth',
// 		username: 'onehealth',
// 		password: '239e937a-dbad-4bd8-8e57-ed888d5f7baa'
// 	}
// }
var LocusServer = Constant.LOCUS_CONSTANT.server;

const LocusApi = {
	requestPromise: async (path, data, method = 'GET') => {

		let url = LocusServer.domain +  path;
		let auth = 'Basic ' + Buffer.from(LocusServer.username + ':' + LocusServer.password).toString('base64');
		// Set the headers
		let headers = {
		    'Content-Type':'application/json',
		    'Authorization': auth
		}

		console.log(data);
		// Configure the request
		var options = {
		    url: url,
		    method: method,
		    headers: headers,
		    //form: data,
		    body: data,
		    json: true
		}
		LogDebug.info("========= Locus REQ ==========");
		LogDebug.info(options);
		
		// Start the request
		return new Promise(function(resolve, reject) {
			request(options, function (error, response, body) {
				if (error) {
		          return reject(new Error(error));
		        }
		        LogDebug.info("========= Locus Response ==========");
		        LogDebug.info(body);
		        return resolve(body);
			});
		});
	}

}
module.exports = LocusApi;