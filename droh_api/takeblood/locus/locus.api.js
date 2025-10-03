const request = require('request');
const {LocusServer} = require('./locus.const');
const LogDebug      = require('../../helper/log_debug');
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