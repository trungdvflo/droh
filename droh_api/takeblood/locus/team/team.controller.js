const Config        = require("../../../config/config.json");
const LogDebug      = require('../../../helper/log_debug');
const CustomError   = require('../../../helper/custom_error');
const Helper        = require("../../../helper/helper");
const moment        = require("moment");
const TeamService   = require("./team.service");
const TeamModel     = require("./team.model");
const LocusConstant = require('./../locus.const');

module.exports = {
	Create: async (req, res, next) => {
		try{
			let data = req.body.one_health_msg;
			if(!data.name){
				throw new CustomerError('InvalidFormat', 'vi');
			}

			let team = await TeamModel.Model.create({name: data.name, status: "DEACTIVE"});
			if(!team){
				throw new CustomError("ProlemData", 'vi', 'Không tạo được team trên hệ thống');
			}
			LogDebug.info(team);
			let result = await TeamService.CreateTeam(team);
			//Update status
			await TeamModel.Model.updateOne({_id: team._id}, {status: "ACTIVE", locus_meta: result});
			return Helper.ResponseFormat(res, true, team);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}