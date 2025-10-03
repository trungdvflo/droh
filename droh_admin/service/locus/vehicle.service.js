const Helper      = require('../../helper/helper');
const LogDebug    = require('../../helper/log_debug');
const CustomError = require('../../helper/custom_error');
const LocusApi 	  = require('./locus.api');
const moment      = require('moment');
const Constant    = require("./../../constant");
const VehicleService = {
	Create: async (vehicle) => {
		try{
			// return {
			//     "name": "Bike 001",
			//     "volumeLimit": {
			//         "unit": "ITEM_COUNT",
			//         "higherThresh": "100"
			//     },
			//     "resourceLimits": [],
			//     "travelParams": null,
			//     "vehicleType": "BIKE",
			//     "costModel": null,
			//     "additionalProperties": null,
			//     "loadingParams": null,
			//     "allowMultiTrip": true,
			//     "skills": null,
			//     "id": {
			//         "clientId": "onehealth",
			//         "modelId": "VH001"
			//     }
			// }

			let create = {
			    "name": vehicle.vehicle_name,
			    "volumeLimit": {
			        "unit": "ITEM_COUNT",
			        "higherThresh": vehicle.high_thresh
			    },
			    "vehicleType": vehicle.vehicle_type
			}

			let path = '/vehicleModel/'+ vehicle._id;
			console.log("================== Create LOCUS Vehicle ==================");
			let result = await LocusApi.requestPromise(path, create, 'PUT');
			if(result.errorCode){
				throw new CustomError("ProlemData", "vi", result.message);
			}
			return result;
		}catch(ex){
			LogDebug.error(ex);
            throw new CustomError(ex);
		}
	}
}

module.exports = VehicleService;