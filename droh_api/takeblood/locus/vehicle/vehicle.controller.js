const Config             = require("../../../config/config.json");
const LogDebug           = require('../../../helper/log_debug');
const CustomerError      = require('../../../helper/custom_error');
const Helper             = require("../../../helper/helper");
const moment             = require("moment");
const VehicleService	 = require("./vehicle.service");
const VehicleModel 		 = require("./vehicle.model");

module.exports = {
	Create: async (req, res, next) => {
		try{
			let data = req.body.one_health_msg;
			if(!data.volumeLimit || !data.name || !data.vehicleType || !data.modelId){
				throw new CustomerError('InvalidFormat', 'vi');
			}

			// {
			// 	"name":"Bike",
			// 	"volumeLimit":{
			// 		"unit":"ITEM_COUNT",
			// 		"higherThresh":"100"
			// 	},
			// 	"vehicleType": "BIKE" //TRUCK”, “BUS”, “BIKE”, “CAR”, “PERSON”
			// }

			let result = await VehicleService.CreateVehicle(data);

			let createData = {
				vehicle_name: result.name,
			    high_thresh: result.volumeLimit.higherThresh,
			    vehicle_type: result.vehicleType,
			    locus_meta: result
			}

			let vehicle = await VehicleModel.Model.create(createData);
			
			return Helper.ResponseFormat(res, true, vehicle);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
}