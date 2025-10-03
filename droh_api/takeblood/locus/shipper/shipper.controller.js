const Config         = require("../../../config/config.json");
const LogDebug       = require('../../../helper/log_debug');
const CustomerError  = require('../../../helper/custom_error');
const Helper         = require("../../../helper/helper");
const moment         = require("moment");
const TakebloodConst = require("./../../takeblood.const");
const UserModel      = require("../../../models/user");
const OrderModel     = require("../../../models/order");
const ShipperService = require("./shipper.service");
module.exports = {
	GetLocation: async (req, res, next) => {
		try{
			let data = req.params;
			let {seq}  = req.query;

			if(!data.id){
				throw new CustomError('InvalidFormat', 'vi');
			}

			let user = await UserModel.Model.findById(data.id);
			if(!user){
				throw new CustomError('InvalidFormat', 'vi' , 'Không tồn tại nhân viên này');
			}

			// let list_location = [
			// 	{lat:10.833299, lng: 106.664448},
			// 	{lat:10.832595, lng: 106.667154}, 
			// 	{lat:10.828815, lng: 106.673175}, 
			// 	{lat:10.826563, lng: 106.679639}, 
			// 	{lat:10.831485, lng: 106.677313},
			// 	{lat:10.837508, lng: 106.675516},
			// 	{lat:10.841888, lng: 106.676570},
			// 	{lat:10.846086, lng: 106.670747},
			// 	{lat:10.849127, lng: 106.665916},
			// 	{lat:10.851987, lng: 106.661456},
			// 	{lat:10.851439, lng: 106.656748},
			// 	{lat:10.849796, lng: 106.651235},
			// 	{lat:10.846328, lng: 106.644050},
			// 	{lat:10.842009, lng: 106.643431},
			// 	{lat:10.838663, lng: 106.649316}
			// ];

			// if(!seq) seq = Math.floor(Math.random() * 14);

			let location = await ShipperService.GetCurrentLocation(user.shipper_info.locus_user_id);
			return Helper.ResponseFormat(res, true, location);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	ListSkill: (req, res, next) => {
		try{
			var list_skill = TakebloodConst.DISTRICT;
			return Helper.ResponseFormat(res, true, list_skill);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	ListFeedback: async (req, res, next) => {
		try{
			let params 	= req.params;
			let query	= req.query;
				query	= Helper.DefaultListOption(query);
			if(!params.id){
				throw new CustomError('InvalidFormat', 'vi');
			}
			let shipper = await UserModel.Model.findById(params.id);
			if(!shipper){
				throw new CustomError('InvalidFormat', 'vi' , 'Không tồn tại nhân viên này');
			}

			let list = await OrderModel.ListFeedbackByShipperId(shipper._id, query);
			return Helper.ResponseFormat(res, true, {
				list,
				count:shipper.shipper_info.rating.count,
				rate: shipper.shipper_info.rating.rate,
			});
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
}