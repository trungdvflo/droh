const Config             = require("../../config/config.json");
const LogDebug           = require('../../helper/log_debug');
const CustomError        = require('../../helper/custom_error');
const Helper             = require("../../helper/helper");
const moment             = require("moment");
const TakebloodConst     = require("./../takeblood.const");
const HealthServiceModel = require("../../models/health_service");

module.exports = {
	List: async (req, res, next) => {
		try{
			// let services = await HealthServiceModel.Model
			// 					.find({'categoryType': 'take_blood', status: 1})
			// 					.select({_id: 1, title: 1, price: 1, code: 1, })
			// 					.sort({created_time: -1});

			let aggregate = [
				{$match: {'categoryType': 'take_blood', status: 1}},
				{$lookup: { from: 'images', localField: 'banner', foreignField: '_id', as: 'banner'}},
				{$unwind: { path: '$banner', preserveNullAndEmptyArrays: true }},
				{
					$project: {
						_id: 1,
						title: 1,
						price :1, 
						code: 1,
						description: 1,
						"banner._id": "$banner._id",
						"banner.url": { $concat: [Config.image.url, "", "$banner.url" ] },
					}
				},
				{$sort: {created_time: -1}}
			]

			let services = await HealthServiceModel.Model.aggregate(aggregate);


			let results = [];
			for (var i = 0; i < services.length; i++) {
				let service = JSON.parse(JSON.stringify(services[i]));
				service.originCredit   = service.price;
				service.discountCredit = 0;
				service.totalCredit    = service.originCredit - service.discountCredit;
				results.push(service);
			}

			return Helper.ResponseFormat(res, true, results);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	Create: (req, res, next) => {
		try{
			return Helper.ResponseFormat(res, true, "Create");
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	GetOne: async (req, res, next) => {
		try{
			let service = await HealthServiceModel.Model.findOne({'categoryType': 'take_blood'}).sort({created_time: -1});
			if(service){
				service = JSON.parse(JSON.stringify(service));
				service.originCredit   = service.price;
				service.discountCredit = 0;
				service.totalCredit    = service.originCredit - service.discountCredit;
			}
			return Helper.ResponseFormat(res, true, service);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	FindById: async (req, res, next) => {
		try{
			let {id} = req.params;
			if(!id){
				throw new CustomError('ProblemData', 'vi', 'Invalid Format');
			}

			HealthServiceModel.FindOneByID(id, (err, service) =>{
				if(err){
					return Helper.exceptionHandler(res, err);
				}
				
				if(service && service.length > 0){
					service = JSON.parse(JSON.stringify(service[0]));
					service.originCredit   = service.price;
					service.discountCredit = 0;
					service.totalCredit    = service.originCredit - service.discountCredit;
					return Helper.ResponseFormat(res, true, service);
				}

				return Helper.ResponseFormat(res, true, {});
			}, {showContent: 1, html: 1});

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}

}