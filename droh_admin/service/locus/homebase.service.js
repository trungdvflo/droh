const Helper      = require('../../helper/helper');
const LogDebug    = require('../../helper/log_debug');
const CustomError = require('../../helper/custom_error');
const LocusApi 	  = require('./locus.api');
const moment      = require('moment');
const Constant    = require("./../../constant");
const HomebaseService = {
	Create: async (homebase) => {
		try{
			// {
			//     "clientId": "onehealth",
			//     "id": "mobile",
			//     "address": {
			//         "id": "mobile",
			//         "lat": 10.83296,
			//         "lng": 106.66464,
			//         "latLngAccuracy": 0,
			//         "name": "Mobile Demo",
			//         "address": "32/2 Đường Thống Nhất, Phường 10, Gò Vấp, Hồ Chí Minh, Vietnam",
			//         "type": "PLACE",
			//         "userTat": null
			//     },
			//     "teams": [
			//         {
			//             "clientId": "onehealth",
			//             "teamId": "hcm",
			//             "status": null
			//         }
			//     ],
			//     "shouldGeofence": true,
			//     "pincodes": []
			// }

			let create = {
			  "address": {
			    "id": homebase._id,
			    "lat": homebase.lat, 
			    "lng": homebase.lng,
			    "name": homebase.name,
			    "address": homebase.address
			  },
			  "tat": 0,
			  "teams": [
			    {
			      "teamId": homebase.team
			    }
			  ]
			}

			let path = '/homebase/'+ homebase._id;
			console.log("================== Create LOCUS Homebase ==================");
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

module.exports = HomebaseService;