const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomerError = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const LocusApi      = require('./../locus.api');

const BatchApi = {
	Test : async (test) => {
		try{
			let path = '/create';
			let data = {};
			return await LocusApi.requestPromise(path, data, 'POST');
		}catch(ex){
			throw new CustomerError(ex);
		}
	}
}

module.exports = BatchApi;
