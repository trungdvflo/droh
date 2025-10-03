const Helper      = require('../../helper/helper');
const LogDebug    = require('../../helper/log_debug');
const CustomError = require('../../helper/custom_error');
const LocusApi 	  = require('./locus.api');
const moment      = require('moment');
const Constant    = require("./../../constant");
const LocusShipperService = {
	Create : async (shipper, teamId) => {
		try{
			// return { 
			// 		"userId":{
			// 			"clientId": 'onehealth',
			// 			"userId":'locustest',
			// 		},
			// 		"authToken": {
			// 			"token": "906462",
			// 			"userId": "onehealth/locustest",
			// 			"authProvider": "TAXY_CLIENT"
			// 		}
			// 	};
			
			let phone = shipper.username;
			if(phone[0] != "0" && phone[0] != "+"){
				throw new CustomError('ProblemData', 'vi', 'Số điện thoại gửi qua locus không hợp lệ');
			}


			if(phone[0] == "0"){
				phone = "+84" + phone.substring(1);
			}

			//phone = "+84794562909";
			let data = 	{};
				data['name'] = shipper.last_name + " " + shipper.first_name;
				data['phone'] = phone;
				data['teams'] = [{
					'clientId': Constant.LOCUS_CONSTANT.clientId,
					'teamId': teamId,
				}];

				data['userId'] = shipper.username;

			if(shipper.shipper_info.skills && shipper.shipper_info.skills.length > 0){
				data['skills'] = {tags: shipper.shipper_info.skills}
			}

			let path = '/user';
			console.log("================== Create LOCUS Driver ==================");
			let result = await LocusApi.requestPromise(path, {users:[data]}, 'POST');

			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result.responses[0];

			// let error = {
			// 	errorCode: -1,
			// 	message: "A Server Error msg"
			// }

			//return success;
		}catch(ex){
			LogDebug.error(ex);
            throw new CustomError(ex);
		}
	},

	Edit : async (shipper, teamId) => {
		try{
			// return { 
			// 		"userId":{
			// 			"clientId": 'onehealth',
			// 			"userId":'locustest',
			// 		},
			// 		"authToken": {
			// 			"token": "906462",
			// 			"userId": "onehealth/locustest",
			// 			"authProvider": "TAXY_CLIENT"
			// 		}
			// 	};
			
			let phone = shipper.username;
			if(phone[0] != "0" && phone[0] != "+"){
				throw new CustomError('ProblemData', 'vi', 'Số điện thoại gửi qua locus không hợp lệ');
			}


			if(phone[0] == "0"){
				phone = "+84" + phone.substring(1);
			}

			let data = 	{};
				data['name'] = shipper.last_name + " " + shipper.first_name;
				data['phone'] = phone;
				data['teams'] = [{
					'clientId': Constant.LOCUS_CONSTANT.clientId,
					'teamId': teamId,
				}];

				data['userId'] = shipper.username;
				data['retainAuth'] = true;
				
			if(shipper.shipper_info.skills && shipper.shipper_info.skills.length > 0){
				data['skills'] = {tags: shipper.shipper_info.skills}
			}

			let path = '/user/'+shipper.shipper_info.locus_user_id;
			console.log("================== Create LOCUS Driver ==================");
			let result = await LocusApi.requestPromise(path, data, 'PUT');

			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
			LogDebug.error(ex);
            throw new CustomError(ex);
		}
	},


	ChangeStatus : async (shipper) => {
		try{
			// return {
			//     "clientId": "onehealth-devo",
			//     "userId": "0349681387",
			//     "name": "Trần Hoài Nam1",
			//     "email": "hoainamuit2@gmail",
			//     "phone": "+84349672178",
			//     "photoUrl": null,
			//     "status": {
			//         "status": "DISABLED"
			//     },
			//     "resourceLimits": [],
			//     "volumeLimit": null,
			//     "teams": [
			//         {
			//             "clientId": "onehealth-devo",
			//             "teamId": "hcm",
			//             "status": null
			//         }
			//     ],
			//     "skills": {
			//         "tags": []
			//     },
			//     "rating": 0,
			//     "effectiveStatus": null
			// }
						
			let status = shipper.status == 2 ? 'AVAILABLE': 'DISABLED';
			let data = 	{"status": status};

			let path = '/user/'+shipper.username+'/status';
			console.log("================== Change Status LOCUS Rider ==================");
			let result = await LocusApi.requestPromise(path, data, 'POST');

			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;

			// let error = {
			// 	errorCode: -1,
			// 	message: "A Server Error msg"
			// }

			//return success;
		}catch(ex){
			LogDebug.error(ex);
            throw new CustomError(ex);
		}
	},

	CreateVehicle: async (vehicle) => {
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

			let {vehicle_name, vehicle_type, high_thresh, owner} = vehicle;
			let data = {
			    "name": vehicle_name + " (" +owner.fullname+"-"+owner.phone+")",
			    "volumeLimit": {
			        "unit": "ITEM_COUNT",
			        "higherThresh": 10	
			    },
			    "vehicleType": vehicle_type
			}

			let path = '/vehicleModel/'+ vehicle._id;
			console.log("================== Create LOCUS Vehicle ==================");
			let result = await LocusApi.requestPromise(path, data, 'PUT');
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

module.exports = LocusShipperService;