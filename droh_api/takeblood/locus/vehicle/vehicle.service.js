const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomError = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const LocusApi      = require("./../locus.api");
const LocusConstant = require('./../locus.const');
module.exports = {
	CreateVehicle: async (data) => {
		try{
			// return {
			// 	"clientId": "onehealth",
			// 	"name":"Bike",
			// 	"volumeLimit":{
			// 		"unit":"ITEM_COUNT",
			// 		"higherThresh":"100"
			// 	},
			// 	"vehicleType": "BIKE",
			// 	"resourceLimits": [],
			// 	"travelParams": null,
			// 	"costModel": null,
			// 	"additionalProperties": null,
			// 	"loadingParams": null,
			// 	"allowMultiTrip": true,
			// 	"skill": null,
			// 	"id": {
			// 		"clientId": "onehealth",
			// 		"modelId": "bike"
			// 	}
			// }

			let path = "/vehicleModel/" + data.modelId;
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

