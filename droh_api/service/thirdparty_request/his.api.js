const request = require('request');
const LogDebug = require('../../helper/log_debug');
const Constant = require("../../contants");
const CollectPayService = require("../../THU_HO_APIs/HIS/service");
const TokenSecure = require('../../schedule_appointment/security/token');
const LogV3 = require('../../helper/log_v3')

const HisPacApi = {
	requestPacPromise: async (path, data, method = 'GET', timeout = false) => {
		try {
			// version 2
			var url = Constant.PAC_API['hong_duc'].url + path;  //"http://192.168.1.233:8580"
			var key = Constant.PAC_API['hong_duc'].key;
			var secret = Constant.PAC_API['hong_duc'].secret;
			var token = await TokenSecure.GeneratePacToken(secret);

			var headers = {
				'x-api-key': key,
				'x-api-token': token,
				'Content-Type': 'application/json'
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

			if (timeout) {
				options.timeout = timeout;
			}

			LogDebug.info("========= Hong Duc  PAC REQ ==========");
			LogDebug.info(options);
			LogV3.debug("========= Hong Duc  PAC REQ ==========")
			LogV3.debug(options)
			// Start the request
			return new Promise(function (resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
						LogV3.debug("========= Hong Duc PAC Response Error==========")
						LogV3.error(error)
						return reject(new Error(error));
					}
					if (Constant.ENV != "prod") {
						LogDebug.info(body);
					}
					LogDebug.info("========= Hong Duc PAC Response ==========");
					LogV3.debug("========= Hong Duc PAC Response ==========")
					LogV3.debug(body)
					return resolve(body);
				});
			});
		} catch (ex) {
			LogDebug.error(ex);
			throw new Error(ex);
		}

		//Susscess: {"status":"OK","data":[]}
		//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
	},
	requestPacPipe: (res, path, timeout = false) => {
		try {
			var url = Constant.PAC_API['hong_duc'].url + path;  //"http://cls.onehealth.vn:8380"
			var key = Constant.PAC_API['hong_duc'].key;
			var secret = Constant.PAC_API['hong_duc'].secret;
			var token = TokenSecure.GeneratePacToken(secret);

			var headers = {
				'x-api-key': key,
				'x-api-token': token
			}

			// Configure the request
			var options = {
				url: url,
				headers: headers,
			}

			if (timeout) {
				options.timeout = timeout;
			}

			// Start the request
			request.get(options).on('error', function (err) {
				console.error(err)
			}).pipe(res);
		} catch (ex) {
			LogDebug.error(ex);
			throw new Error(ex);
		}

		//Susscess: {"status":"OK","data":[]}
		//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
	},
	requestHisPromise: async (path, data, method = 'GET', timeout = false) => {
		try {
			let USER_KEY = await CollectPayService.GetUserKey();
			console.log("USER_KEY =============");
			LogDebug.info(USER_KEY);
			var headers = {
				'Authorization': `Basic ${Constant.HIS_AUTH}`,
				'Content-Type': 'application/json',
				'appKey': Constant.HIS_TOKEN,
				'userKey': USER_KEY
			}

			var HIS_URL = Constant.ENV != "prod" ? Constant.HIS_DEV : Constant.HIS_LIVE;

			// Configure the request
			var options = {
				url: HIS_URL + path,
				headers: headers,
				method: method,
				//form: data,
				body: data,
				json: true
			}

			if (timeout) {
				options.timeout = timeout;
			}


			LogDebug.info("========= Hong Duc REQ ==========");
			LogDebug.info(options);
			LogV3.debug("========= Hong Duc REQ ==========")
			LogV3.debug(options)

			// Start the request
			return new Promise(function (resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
						return reject(new Error(error));
					}
					LogDebug.info("========= Hong Duc Response ==========");
					if (Constant.ENV != "prod") {
						LogDebug.debug(body);
					}
					return resolve(body);
				});
			});

			//Susscess: {"status":"OK","data":[]}
			//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
		} catch (ex) {
			LogDebug.error(ex);
			throw new Error(ex);
		}
	},
	requestHisPromiseNoLogin: async (path, data, method = 'GET', timeout = false) => {
		try {
			var headers = {
				'Authorization': `Basic ${Constant.HIS_AUTH}`,
				'Content-Type': 'application/json',
				'appKey': Constant.HIS_TOKEN,
			}

			var HIS_URL = Constant.ENV != "prod" ? Constant.HIS_DEV : Constant.HIS_LIVE;

			// Configure the request
			var options = {
				url: HIS_URL + path,
				headers: headers,
				method: method,
				//form: data,
				body: data,
				json: true
			}

			if (timeout) {
				options.timeout = timeout;
			}


			LogDebug.info("========= Hong Duc REQ ==========");

			LogDebug.info(options);
			LogV3.debug("========= Hong Duc REQ ==========")
			LogV3.debug(options)

			// Start the request
			return new Promise(function (resolve, reject) {
				request(options, function (error, response, body) {
					if (error) {
						LogV3.debug("========= Hong Duc Response Error ==========")
						LogV3.error(error)
						return reject(new Error(error));
					}
					LogDebug.info("========= Hong Duc Response ==========");
					if (Constant.ENV != "prod") {
						LogDebug.info(body);
					}

					LogV3.debug("========= Hong Duc Response ==========")
					LogV3.debug(body)
					return resolve(body);
				});
			});

			//Susscess: {"status":"OK","data":[]}
			//Error: {"status":"FAIL","message":"Invalid number id 453881?key=UVv82EnMP008LB7h"}
		} catch (ex) {
			LogDebug.error(ex);
			LogV3.error(ex)
			throw new Error(ex);
		}
	}

}
module.exports = HisPacApi;