const request           = require('request');
const LogDebug          = require('../../helper/log_debug');
const ConstApp          = require("../../constant");
const jwt = require("jsonwebtoken");
const HisPacApi = {
	requestPacPromise: async (path, data, method = 'GET', timeout = false) => {
		try{
	        // version 2
			var url      = ConstApp.PAC_API['drkhoa'].url + path;  //"http://192.168.1.233:8580"
			var key      = ConstApp.PAC_API['drkhoa'].key;
			var secret   = ConstApp.PAC_API['drkhoa'].secret;
			var token  =  GeneratePacToken(secret);

			var headers = {
				'x-api-key': key,
				'x-api-token': token,
				'Content-Type':'application/json'
			}

			// Configure the request
			var options = {
			    url: url,
			    method: method,
			    headers: headers,
			    //form: data,
			    body: data,
			    json: true
			}

			if(timeout){
				options.timeout = timeout;
			}

			LogDebug.info("========= DR KHOA  PAC REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			return new Promise(function(resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
			          return reject(new Error(error));
			        }
			        if (ConstApp.ENV != "prod") {
				        LogDebug.info(body);
				    }
				    LogDebug.info("========= DR KHOA PAC Response ==========");
			        return resolve(body);
				});
			});
		}catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}

		//Susscess: {"status":"OK","data":[]}
		//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
	},
	requestPacPipe: (res, path,timeout = false) => {
		try{
			var url      = ConstApp.PAC_API['drkhoa'].url + path;  //"http://cls.onehealth.vn:8380"
			var key      = ConstApp.PAC_API['drkhoa'].key;
			var secret   = ConstApp.PAC_API['drkhoa'].secret;
			var token  	 = GeneratePacToken(secret);

			var headers = {
				'x-api-key': key,
				'x-api-token': token
			}

			// Configure the request
			var options = {
			    url: url,
			    headers: headers,
			}

			if(timeout){
				options.timeout = timeout;
			}

			LogDebug.info("========= DR KHOA  PAC PIPE REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			request.get(options).on('error', function(err) {
				console.error(err)
			}).pipe(res);
		}catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}

		//Susscess: {"status":"OK","data":[]}
		//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
	},
	requestHisPromiseNoLogin: async (path, data, method = 'GET', timeout = false) => {
		try{
			var headers={
				'Authorization': `Basic ${ConstApp.DRKHOA_AUTH}`,
				'Content-Type': 'application/json',
				'appKey': ConstApp.DRKHOA_TOKEN,
			}

			var DRKHOA_URL = ConstApp.ENV != "prod" ? ConstApp.DRKHOA_DEV : ConstApp.DRKHOA_LIVE;
			
			// Configure the request
			var options = {
			    url: DRKHOA_URL + path,
			    headers: headers,
			    method: method,
			    //form: data,
			    body: data,
			    json: true
			}

			if(timeout){
				options.timeout = timeout;
			}


			LogDebug.info("========= DR KHOA REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			return new Promise(function(resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
			          return reject(new Error(error));
			        }
			        LogDebug.info("========= DR KHOA Response ==========");
			        if (ConstApp.ENV != "prod") {
				        LogDebug.info(body);
				    }
			        return resolve(body);
				});
			});

			//Susscess: {"status":"OK","data":[]}
			//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
		}catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}
	}

}

function GeneratePacToken(secret) {
	var payload = {iat: Date.now()};
	return jwt.sign(payload, secret, {algorithm:  "HS256"});
}
module.exports = HisPacApi;