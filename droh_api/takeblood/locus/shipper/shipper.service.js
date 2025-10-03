const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomerError = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const LocusApi      = require("./../locus.api");
const LocusConstant = require('./../locus.const');
module.exports = {
	GetCurrentLocation: async (locus_user_id) => {
		try{
			// return {
			//     "lat": 10.832765588492851,
			//     "lng": 106.66438111584753,
			//     "name": null,
			//     "address": null,
			//     "accuracy": 41.5,
			//     "provider": "skyhook",
			//     "timestamp": 1573615433018,
			//     "speed": 0.075868025,
			//     "direction": 0,
			//     "distance": 0,
			//     "gpsEnabled": true,
			//     "type": null,
			//     "valid": true
			// }

			let path = `/user/${locus_user_id}/current-location`;
			let result = await LocusApi.requestPromise(path, {}, 'GET');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomerError(ex);
		}
	}
}