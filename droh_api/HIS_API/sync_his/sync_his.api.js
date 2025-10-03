const request                   = require('request');
const {ConfigNewPac, ConfigHis} = require('./sync_his.const');
const LogDebug                  = require('../../helper/log_debug');
const Constant                  = require("../../contants");
const CollectPayService         = require("../collect_pay/collect_pay.service");
const ThirdPartyApi             = require('../../service/thirdparty_request');

const HisPacApi = {
	requestPacPromise: async (path, data, method = 'GET', timeout = false, source = 'hong_duc') => {
        try{
        	return await ThirdPartyApi[source].requestPacPromise(path, data, method, timeout);
        }catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}
	},
	requestHisPromise: async (path, data, method = 'GET', timeout = false, source = 'hong_duc') => {
		try{
        	return await ThirdPartyApi[source].requestHisPromise(path, data, method , timeout );
        }catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}
	},
	requestHisPromiseNoLogin: async (path, data, method = 'GET', timeout = false, source = 'hong_duc') => {
		try{
        	return await ThirdPartyApi[source].requestHisPromiseNoLogin(path, data, method , timeout);
        }catch(ex){
			LogDebug.error(ex);
			throw new Error(ex);
		}
	}

}
module.exports = HisPacApi;