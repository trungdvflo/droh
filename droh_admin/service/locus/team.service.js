const Helper      = require('../../helper/helper');
const LogDebug    = require('../../helper/log_debug');
const CustomError = require('../../helper/custom_error');
const LocusApi 	  = require('./locus.api');
const moment      = require('moment');
const Constant    = require("./../../constant");
const TeamService = {
	Create: async (team) => {
		try{
			// return {
			//     "clientId": "onehealth-devo",
			//     "teamId": "5d674a0367b41c0f89548a7c",
			//     "name": "OneHealth",
			//     "description": null,
			//     "status": "ACTIVE",
			//     "cityId": null,
			//     "businessUnitId": null,
			//     "distributor": null
			// }

			let create = {
				"name": team.name
			}

			let path = '/team/'+ team._id;
			console.log("================== Create LOCUS Team ==================");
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

module.exports = TeamService;