const Config          = require("../../../config/config.json");
const LogDebug        = require('../../../helper/log_debug');
const CustomError     = require('../../../helper/custom_error');
const Helper          = require("../../../helper/helper");
const moment          = require("moment");
const HomebaseService = require("./homebase.service");
const HomebaseModel   = require("./homebase.model");
const TeamModel       = require("./../team/team.model");
const LocusConstant   = require('./../locus.const');
module.exports = {
	Create: async (req, res, next) => {
		try{
			let data = req.body.one_health_msg;
			if(!data.lat || !data.lng || !data.name || !data.address){
				throw new CustomError('InvalidFormat', 'vi');
			}

			let team = await TeamModel.Model.findOne({status: "ACTIVE", "locus_meta.teamId": {$ne: null}}).sort({create_time: -1});
			if(!team){
				throw new CustomError("ProblemData", "vi", "Chưa cài đặt team");
			}

			let createData = {
				name: data.name,
				lat: data.lat,
				lng: data.lng,
				address: data.address,
				team: team._id,
				status:"DISABLE"
			}

			let homebase = await HomebaseModel.Model.create(createData);
			if(!homebase){
				throw new CustomError('ProblemData', 'vi', "Không tạo được homebase");
			}

			let sendData = {
				"address":{
					"id": homebase._id,
					"lat": data.lat,
					"lng": data.lng,
					"name": data.name,
					"address": data.address
				},
				"tat":0,
				"teams": [{
					"teamId": team._id,
					"status": "ENABLED"
				}]
			}

			let result = await HomebaseService.CreateHomeBase(sendData);

			await HomebaseModel.Model.updateOne({_id: homebase._id}, {status:"ENABLE", locus_meta: result});
			return Helper.ResponseFormat(res, true, homebase);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
}