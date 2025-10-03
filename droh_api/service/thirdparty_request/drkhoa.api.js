const request           = require('request');
const LogDebug          = require('../../helper/log_debug');
const Constant          = require("../../contants");
const DrKhoaCollectPayService = require("../../THU_HO_APIs/DR_KHOA/service");
const TokenSecure       = require('../../schedule_appointment/security/token');

const HisPacApi = {
	requestPacPromise: async (path, data, method = 'GET', timeout = false) => {
		try{
	        // version 2
			var url      = Constant.PAC_API['drkhoa'].url + path;  //"http://192.168.1.233:8580"
			var key      = Constant.PAC_API['drkhoa'].key;
			var secret   = Constant.PAC_API['drkhoa'].secret;
			var token  = await TokenSecure.GeneratePacToken(secret);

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

			LogDebug.info("========= Dr Khoa  PAC REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			return new Promise(function(resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
			          return reject(new Error(error));
			        }
			        if (Constant.ENV != "prod") {
				        LogDebug.info(body);
				    }
				    LogDebug.info("========= Dr Khoa PAC Response ==========");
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
	requestPacPipe: (res, path, timeout = false) => {
		try{
			var url      = Constant.PAC_API['drkhoa'].url + path;  //"http://192.168.1.233:8580"
			var key      = Constant.PAC_API['drkhoa'].key;
			var secret   = Constant.PAC_API['drkhoa'].secret;
			var token  	 = TokenSecure.GeneratePacToken(secret);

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

			LogDebug.info("========= Dr Khoa  PAC PIPE REQ ==========");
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
	requestHisPromise: async (path, data, method = 'GET', timeout = false) => {
		try{
			let USER_KEY = await DrKhoaCollectPayService.GetUserKey();
			console.log("USER_KEY =============");
			LogDebug.info(USER_KEY);
			var headers={
				'Authorization': `Basic ${Constant.DRKHOA_AUTH}`,
				'Content-Type': 'application/json',
				'appKey': Constant.DRKHOA_TOKEN,
				'userKey': USER_KEY
			}
			var DRKHOA_URL = Constant.ENV != "prod" ? Constant.DRKHOA_DEV : Constant.DRKHOA_LIVE;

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


			LogDebug.info("========= Dr Khoa REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			return new Promise(function(resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
			          return reject(new Error(error));
			        }
			        LogDebug.info("========= Dr Khoa Response ==========");
			        if (Constant.ENV != "prod") {
				        LogDebug.debug(body);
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
	},
	requestHisPromiseNoLogin: async (path, data, method = 'GET', timeout = false) => {
		try{
			var headers={
				'Authorization': `Basic ${Constant.DRKHOA_AUTH}`,
				'Content-Type': 'application/json',
				'appKey': Constant.DRKHOA_TOKEN,
			}
			var DRKHOA_URL = Constant.ENV != "prod" ? Constant.DRKHOA_DEV : Constant.DRKHOA_LIVE;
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


			LogDebug.info("========= Dr Khoa REQ ==========");
			LogDebug.info(options);
			
			// Start the request
			return new Promise(function(resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
			          return reject(new Error(error));
			        }
			        LogDebug.info("========= Dr Khoa Response ==========");
			        if (Constant.ENV != "prod") {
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
module.exports = HisPacApi;