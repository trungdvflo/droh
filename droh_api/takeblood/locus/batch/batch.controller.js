const Config             = require("../../../config/config.json");
const LogDebug           = require('../../../helper/log_debug');
const CustomerError      = require('../../../helper/custom_error');
const Helper             = require("../../../helper/helper");
const moment             = require("moment");

//Model
const UserModel          = require("../../../models/user");
const ProfileModel       = require("../../../models/profile");
const HealthServiceModel = require("../../../models/health_service");
const OrderModel         = require("../../../models/order");
const AccountModel       = require("../../../models/account");
const LocusBatchModel	 = require("./batch.model.js");

//Api
const BatchApi			 = require('./batch.api');

module.exports = {
	Test: async (req, res, next) => {
		try{
			let result = await BatchApi.Test("Demo batch Api");
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	CreateBatchMPMD: async (req, res, next) => {
		try{
			let id = req.params.id;
			if(!id) throw new CustomError('InvalidFormat', 'vi');

			let batch = await LocusBatchModel.Model.findById(id);
			if(!batch) throw new CustomError('ProblemData', 'vi');
			
			let list_order = await OrderModel
									.Model
									.find({categoryType: 'take_blood', "takeblood_info.batch": batch._id})

			let data = {};
				data['teamId']     = "HCM";
				data['tasksDate']  = batch.batch_date;
				data['inputTasks'] = [];

			for (let i = 0; i < list_order.length; i++) {
				let order = list_order[i];
				let task = {};
					task['taskId']                         = order._id;
					task['sourceOrderId']                  = order._id;
					task['lineItems']                      = {};
					task['lineItems']['id']                = "5d2556ffc3668d55fbc5a4d5";
					task['lineItems']['name']              = "Lấy máu tại nhà";
					task['lineItems']['quantity']          = "1";
					task['lineItems']['price']             = {};
					task['lineItems']['price']['amount']   = "500,000";
					task['lineItems']['price']['currency'] = "vnđ";
					task['lineItems']['price']['symbol']   = "đ";
					//Name of a resource. This should be a unique value within a task. Example values are - CASH
					task['resources']                      = {};
					task['resources']['name']              = "Thanh toán trả trước";
					task['resources']['value']			   = "500,000đ";
					//pickup
					task['pickupVisitName']                = order.takeblood_info.address;
					task['pickupLatLng']                   = {};
					task['pickupLatLng']['lat']            = order.takeblood_info.lat;
					task['pickupLatLng']['lng']            = order.takeblood_info.lng;
					task['pickupContactPoint']             = {};
					task['pickupContactPoint']['name']     = "Tran Van Nam";
					task['pickupContactPoint']['number']   = "0349672178";
					task['pickupSlot']                     = {};
					task['pickupSlot']['start']            = "07/20/2019T07:00:00.000Z";
					task['pickupSlot']['end']              = "07/20/2019T11:00:00.000Z";
					task['pickupTransactionDuration']      = "15000";
					//drop
					task['dropContactPoint']               = {};
					task['dropContactPoint']['name']       = "Hong Duc Hospital";
					task['dropContactPoint']['number']     = "028 3996 9999";
					task['dropLatLng']                     = {};
					task['dropLatLng']['lat']              = "10.833737";
					task['dropLatLng']['lng']              = "106.664616";
					task['dropSlot']                       = {};
					task['dropSlot']['start']              = "07/20/2019T15:00:00.000Z";
					task['dropSlot']['end']                = "07/20/2019T17:00:00.000Z";
					task['dropTransactionDuration']        = "15000";
					//Volume of an item
					task['volume']                         = {};
					task['volume']['value']                = "";
					task['volume']['unit']                 = "";

				data['inputTasks'].push(task);

			}

			return Helper.ResponseFormat(res, true, data);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	CreateBatchSPMD: async (req, res, next) => {
		try{
			let id = req.params.id;
			if(!id) throw new CustomError('InvalidFormat', 'vi');

			let batch = await LocusBatchModel.Model.findById(id);
			if(!batch) throw new CustomError('ProblemData', 'vi');
			
			let list_order = await OrderModel
									.Model
									.find({categoryType: 'take_blood', "takeblood_info.batch": batch._id})

			let data = {};
				data['homebaseId'] = "HongDucHosPital";
				data['teamId']     = "HCM";
				data['tasksDate']  = batch.batch_date;
				data['inputTasks'] = [];

			for (let i = 0; i < list_order.length; i++) {
				let order = list_order[i];
				let task = {};
					task['taskId']                         = order._id;
					task['taskType']                       = "PICKUP"; //PICKUP, DROP
					task['sourceOrderId']                  = order._id;
					task['lineItems']                      = {};
					task['lineItems']['id']                = "5d2556ffc3668d55fbc5a4d5";
					task['lineItems']['name']              = "Lấy máu tại nhà";
					task['lineItems']['quantity']          = "1";
					task['lineItems']['price']             = {};
					task['lineItems']['price']['amount']   = "500,000";
					task['lineItems']['price']['currency'] = "vnđ";
					task['lineItems']['price']['symbol']   = "đ";
					//Name of a resource. This should be a unique value within a task. Example values are - CASH
					task['resources']                      = {};
					task['resources']['name']              = "Thanh toán trả trước";
					task['resources']['value']			   = "500,000đ";
					
					//pickup
					task['visitName']                      = order.takeblood_info.address;
					task['latLng']                         = {};
					task['latLng']['lat']                  = order.takeblood_info.lat;
					task['latLng']['lng']                  = order.takeblood_info.lng;
					task['contactPoint']                   = {};
					task['contactPoint']['name']           = "Tran Van Nam";
					task['contactPoint']['number']         = "0349672178";
					task['slot']                           = {};
					task['slot']['start']                  = "07/20/2019T07:00:00.000Z";
					task['slot']['end']                    = "07/20/2019T11:00:00.000Z";
					task['transactionDuration']            = "15000";
					
					//Volume of an item
					task['volume']                         = "";
					task['volume']['value']                = "";
					task['volume']['unit']                 = "";

				data['inputTasks'].push(task);
			}

			return Helper.ResponseFormat(res, true, data);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	GetBatch: async (req, res, next) => {
		try{
			let id = req.params.id;
			if(!id) throw new CustomError('InvalidFormat', 'vi');

			let batch = await LocusBatchModel.Model.findById(id);
			if(!batch) throw new CustomError('ProblemData', 'vi');
			
			let list_order = await OrderModel
									.Model
									.find({categoryType: 'take_blood', "takeblood_info.batch": batch._id})

			let result = {
				'batch': batch,
				'list_order': list_order
			}
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	ListBatch: async (req, res, next) => {
		try{
			let {status, skip, limit} = req.query;
			if(!status) status = "new";

			if(!skip || !limit){
				skip = 0;
				limit  = 20;
			}

			let list_batch = await LocusBatchModel.Model
									.find({status})
									.skip(skip)
									.limit(limit);
			return Helper.ResponseFormat(res, true, list_batch);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}
