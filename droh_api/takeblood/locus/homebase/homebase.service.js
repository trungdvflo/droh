const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomerError = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const LocusApi      = require("./../locus.api");
const LocusConstant = require('./../locus.const');
module.exports = {
	CreateHomeBase: async (data) => {
		try{
			// return {
			// 	clientId: "onehealth",
			// 	id: "homebase1",
			// 	address: {
			// 		"id":"homebase1",
			// 		"lat": 10.83296,
			// 		"lng": 106.66464,
			// 		"name": "OneHealth Homebase1",
			// 		"address": "32/2 Đường thống nhất, Phường 10, Gò Vấp, Hồ Chí Minh, Việt Nam"
			// 	},
			// 	teams: [{
			// 		clientId: "onehealth",
			// 		teamId: "hcm",
			// 		status: null
			// 	}],
			// 	shouldGeofence: true,
			// 	pincodes: []
			// };

			let id = data.address.id;
			let path = "/homebase/" + id;
			let result = await LocusApi.requestPromise(path, data, 'PUT');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomerError(ex);
		}
	}
}