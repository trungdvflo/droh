const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomError = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const LocusApi      = require("./../locus.api");
module.exports = {
	CreateTeam: async (team) => {
		try{
			// return {
			// 	clientId: "onehealth",
			// 	teamId: "hcm",//demo_team
			// 	name: "Ho Chi Minh",//Locus Demo Team
			// 	description:null,
			// 	status:"ACTIVE",
			// 	cityId:null,
			// 	businessUnitId: null,
			// 	distributor:null
			// };

			let path = "/team/" + team._id;
			let result = await LocusApi.requestPromise(path, {name: team.name}, 'PUT');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomError(ex);
		}
	}
}