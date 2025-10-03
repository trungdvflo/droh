var path                  = require("path");
var  request              = require("request");
var  {Types}              = require("mongoose");
var config				  = require("../../../config/config.json");
var formatCurrency        = require("format-currency");
var moment                = require("moment");
var Helper                = require("../../../helper/helper");
var logger                = require("../../../helper/logger");
var Validator             = require("../../../helper/validator");
var OrderModel            = require("../../../models/order");
var UserModel             = require("../../../models/user");
var HealthServiceModel    = require("../../../models/health_service");
var AccountModel          = require("../../../models/account");
var ServiceModel          = require("../../../models/service");
var ParaclinicalModel     = require("../../../models/paraclinical");
var ProfileModel          = require("../../../models/profile");
var InvoiceModel          = require("../../../models/invoice");
var ImageModel            = require("../../../models/image");
// Promotion Module
var PromotionModel        = require("./../promotionModel");
var ExchangeController    = require("./../../exchange/exchangeController");
var ServiceDiscountPolicy = require("./../../service_discount_policy");
var ExchangeModel         = require("./../../exchange/exchangeVoucher");
const DoctorScheduleModel = require('../../../video_call_schedule/models/doctor_schedule')
// Helper
var CustomError           = require('../../../helper/custom_error');
var Service               = require('./service');
var LogDebug              = require('../../../helper/log_debug');

const TYPES = {
	ORDER: 'ORDER',
	TAKE_BLOOD: 'TAKE_BLOOD',
	APPOINTMENT: 'APPOINTMENT',
	CHAT: 'CHAT',
	EXAM: 'EXAM',
	SALE_PRESCRIPTION: 'SALE_PRESCRIPTION',
	COLLECT_PAY: 'COLLECT_PAY',
	VIDEO_CALL_SCHEDULE: 'VIDEO_CALL_SCHEDULE'
}

module.exports = {
	/*
	* Get Price by orderType
	*@orderType
	*@code
	*/
	GetPrice: async function(req, res) {
		try{
			let {orderType, exchangeId} = req.query;
			let user = req.user;

			if(!orderType || !user || !exchangeId){
				throw new CustomError('ProblemData', 'vi', 'Request invalid format');
			}

			var exchange  = await ExchangeModel.Model.findById(exchangeId).lean();
			if(!exchange || !exchange.promotion)
				throw new CustomError('ProblemData', 'vi', 'Giảm giá không tồn tại hoặc không hợp lệ');

			var promotion = await PromotionModel.Model.findById(exchange.promotion).lean();
			if(!promotion){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không tồn tại');
			}

			switch(orderType.toUpperCase()){
				case TYPES.ORDER:
				case TYPES.TAKE_BLOOD:
					if(promotion.serviceType == "promo_exam"){
						return PriceControllerFunc.getExamPrice(req, res, promotion); 
					}
					return PriceControllerFunc.getServicesPrice(req, res, promotion);
				case TYPES.APPOINTMENT:
					return PriceControllerFunc.getAppointmentPrice(req, res, promotion); 
				case TYPES.CHAT:
					throw new CustomError('ProblemData', 'vi', 'Chưa hỗ trợ loại đơn hàng chat/video');
					return false;
					break;
				case TYPES.EXAM:
					return PriceControllerFunc.getExamPrice(req, res, promotion); 
					break;
				case TYPES.SALE_PRESCRIPTION:
					break;
				case TYPES.COLLECT_PAY:
					throw new CustomError('ProblemData', 'vi', 'Chưa hỗ trợ loại đơn hàng collect_pay');
					break;
				case TYPES.VIDEO_CALL_SCHEDULE:
					return await PriceControllerFunc.getVideoCallSchedulePrice(req, res, promotion)
					break;
				default: 
					throw new CustomError('ProblemData', 'vi', 'Request invalid format');
					break;
			}

			return Helper.ResponseFormat(res, true, true);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	/*
	* Search promotion code
	*@orderType
	*@code
	*/
	SearchCode: async function(req, res) {
		try{
			let {code, orderType} = req.query;
			let user = req.user;

			if(!code || code == "" || !orderType || !user){
				throw new CustomError('ProblemData', 'vi', 'Request invalid format');
			}
			return PromotionModel.CheckUseCode(req.user, code, true, async function(error, promotion) {
				if(error) return Helper.exceptionHandler(res, error);
				if (!promotion) {
					return Helper.ResponseFormat(res, true, {promotion: [], discount: 0});
				} 
				let banner = await ImageModel.Model.findById(promotion.banner);
				promotion = {
					_id: promotion._id,
					title: promotion.title,
					created_time: promotion.created_time,
					targetType: promotion.targetType,
					start: promotion.start,
					end: promotion.end,
					serviceType: promotion.serviceType,
					serviceId: promotion.serviceId,
					discountType: promotion.discountType,
					discount: promotion.discount,
					payment:promotion.payment,
					used: promotion.used,
					options: promotion.options,
					promotionCode: code,
					type: promotion.type,
					source: promotion.source
				}
				if (banner) {
					promotion.image = { url : config.image.url + banner.url}
				}

				switch(orderType.toUpperCase()){
					case TYPES.ORDER:
					case TYPES.TAKE_BLOOD:
						if(promotion.serviceType == "promo_exam"){
							return CheckControllerFunc.checkExamPromo(req, res, promotion); 
						}
						return CheckControllerFunc.checkServicePromo(req, res, promotion);
					case TYPES.APPOINTMENT:
						return CheckControllerFunc.checkAppointmentPromo(req, res, promotion);
					case TYPES.CHAT:
						break;
					case TYPES.EXAM:
						return CheckControllerFunc.checkExamPromo(req, res, promotion); 
					case TYPES.SALE_PRESCRIPTION:
						break;
					case TYPES.COLLECT_PAY:
						break;
					case TYPES.VIDEO_CALL_SCHEDULE:
							return await CheckControllerFunc.checkVideoCallSchedulePromo(req, res, promotion);
					default: 
						throw new CustomError('ProblemData', 'vi', 'Request invalid format');
				}
			});
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
	/*
	* List Promotion by Service and User
	*@app_service_id
	*@services_reg
	*/
	ListPromotionExchange: async function(req, res) {
		try{
			let {app_service_id, services_reg, orderType, source} = req.query;
			let user = req.user;

			if(!orderType || !user){
				throw new CustomError('ProblemData', 'vi', 'Request invalid format');
			}
			var healthService = false;
			if(app_service_id){
				healthService = await HealthServiceModel.Model.findById(app_service_id);
				LogDebug.info(healthService);
			}

			var today = moment(new Date())
				.hours(0)
				.minutes(0)
				.second(1);

			var filter = {
				expire: {
				  $gte: new Date(today)
				},
				status: 'new',
				buyer: user._id,
				delete: false
			};
			LogDebug.info(filter);

			switch(orderType.toUpperCase()){
				case TYPES.ORDER:
				case TYPES.TAKE_BLOOD:
					return ListControllerFunc.listGiftByService(req, res, user, healthService, filter)
					break;
				case TYPES.APPOINTMENT:
					if(!source){
						throw new CustomError('ProblemData', 'vi', 'Request invalid format');
					}
					return ListControllerFunc.listGiftByAppointment(req, res, user, source, filter)
					break;
				case TYPES.CHAT:
					throw new CustomError('ProblemData', 'vi', 'Tính năng chưa phát triển cho chat/video');
					return false;
					break;
				case TYPES.EXAM:
					return ListControllerFunc.listGiftByService(req, res, user, healthService, filter)
					break;
				case TYPES.SALE_PRESCRIPTION:
					throw new CustomError('ProblemData', 'vi', 'Tính năng chưa phát triển cho toa thuốc');
					break;
				case TYPES.COLLECT_PAY:
					throw new CustomError('ProblemData', 'vi', 'Tính năng chưa phát triển cho thu hộ');
					break;
				case TYPES.VIDEO_CALL_SCHEDULE:
					return ListControllerFunc.listGiftByVideoCallSchedule(req, res, user, filter)
					break;
				default: 
					throw new CustomError('ProblemData', 'vi', 'Request invalid format');
					break;
			}

		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	}
}

// {
//     "message": "Đặt khám ở bệnh viện sẽ thanh toán trả trước trên ứng dụng.",
//     "price": 153000,
//     "discount": 0,
//     "payment": 153000
// }
var PriceControllerFunc = {
	/*
	*Check Promotion & get price service
	*/
	getServicesPrice: async (req, res, promotion) => {
		try{
			console.log("/****** getServicesPrice ******/");
			let {app_service_id, services_reg} = req.query;
				services_reg = services_reg ? services_reg : [];
			let user = req.user;
			if(!app_service_id)  
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu yêu cầu không hợp lệ');

			if(promotion.serviceType !== 'service' && promotion.serviceType !== 'allServices'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho dịch vụ');
			}

			console.log("/** app_service_id ===",app_service_id);
			var healthService = await HealthServiceModel.Model.findById(app_service_id);
			console.log("/** healthService ===", healthService);
			console.log("/** promotion ===", promotion);
			if(!healthService){
				throw new CustomError('ProblemData', 'vi', 'Không tồn tại dịch vụ này');
			}

			if(promotion.serviceId != healthService._id.toString()){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho dịch vụ này');
			}

			var services = JSON.parse(JSON.stringify(healthService.services));
			var discount    	= 0,
				totalAmount		= 0;
			//Nếu chỉ giảm giá trên 1 dịch vụ duy nhất 
			if (healthService.categoryType !== "examination") {
				totalAmount = healthService.price;
			}else{// Nếu giảm giá gói khám
				for (var i = 0; i < services.length; i++) {
					var item = services[i];
					if (services_reg.indexOf(item.service_id) == -1) {
						services.splice(i, 1);
						i--;
					}
			    }
				services.forEach(item => {
					totalAmount += item.normal_price;
				});
			}

			var discount = promotion.discountType == "amount" 
						? promotion.discount 
						: Math.floor((totalAmount * promotion.discount) / 100);
			console.log("/****** End getServicesPrice ******/");
			var result = {
			    "message": "Áp dụng mà khuyến mãi thành công.",
			    "price": totalAmount,
			    "discount": discount,
			    "payment": totalAmount - discount > 0 ? totalAmount - discount : 0 
			}
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	/*
	*Check Promotion & get price examination service
	*/
	getExamPrice: async (req, res, promotion) => {
		try{
			console.log("/****** getExamPrice ******/");
			let {app_service_id, services_reg} = req.query;
				services_reg = services_reg ? services_reg : [];
			let user = req.user;
			if(!app_service_id)  
				throw new CustomError('ProblemData', 'vi', 'app_service_id là yêu cầu bắt buộc');

			if(promotion.serviceType !== 'promo_exam'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho gói khám');
			}

			var exam = await HealthServiceModel.Model.findById(app_service_id);
			if (!exam) throw new CustomError('ProblemData', 'vi', 'Gói khám không tồn tại');
			var services = JSON.parse(JSON.stringify(exam.services));
			console.log("/** exam ===",exam);
			console.log("/** promotion ===",promotion);

			for (let i = services.length - 1; i >= 0; i--) {
				let service = services[i];
				if (services_reg.indexOf(service.service_id) == -1) services.splice(i, 1);
			}

			var rules = await ServiceDiscountPolicy.model.find({
				service_examination: app_service_id,
				promotion: promotion._id,
				delete: { $ne: true },
				active: true,
				$and: [
					{
						start_time: {
							$lte: new Date()
						}
					},
					{
						expire_time: {
							$gte: new Date()
						}
					}
				]
			});

			console.log("/** rules ===",rules);
			if(!rules || rules.length == 0){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi chưa cài đặt chính sách');
			}

			services = await CheckDiscount(
				services,
				rules,
				user._id,
				app_service_id
			);

			var discount = 0;
			var totalAmount = 0;
			var payment = 0;
			services.forEach(service => {
				discount += service.discount || 0;
				totalAmount += service.normal_price;
				payment += service.payment_price
			});
			console.log("/****** End getExamPrice ******/");

			var result = {
			    "message": "Áp dụng mà khuyến mãi thành công.",
			    "price": totalAmount,
			    "discount": discount,
			    "payment": payment
			}
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	/*
	*Get Appointment price
	*/
	getAppointmentPrice: async (req, res, promotion) => {
		try{
			console.log("/****** getAppointmentPrice ******/");
			let {source, profile, exam_area, appoint_date, exam_type, time, payment, num_insurrance} = req.query;
			let user = req.user;
			if(!source || !user)  
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu yêu cầu không hợp lệ');

			if(promotion.serviceType !== 'schedule_appointment'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho đặt khám');
			}

			if(promotion.source !== source){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho bệnh viện này');
			}

			var price = await RequestPromise({
				url: config.url_server + '/other_hos/schedule_appointments/check-register',
				method: "GET",
				qs: {
					source, 
					profile, 
					exam_area, 
					appoint_date, 
					exam_type, 
					time, 
					payment, 
					num_insurrance,
					promotion_id: promotion._id.toString()
				},
				json: true,
				headers: {
				  oh_token: user.token
				}
			});

			console.log("/** getPrice Result =====", price);
			console.log("/****** End getAppointmentPrice ******/");
			if(price.result != "true"){
				throw new Error('Xảy ra lỗi, vui lòng thử lại !')
			}
			return Helper.ResponseFormat(res, true, price.one_health_msg);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	getVideoCallSchedulePrice: async (req, res, promotion) => {
		try {
			const {doctor_schedule_id} = req.query;
			if(!doctor_schedule_id || Types.ObjectId.isValid(doctor_schedule_id) === false){
				throw new Error(`Invalid doctor_schedule_id !`)
			}
			const docScheduleInfo = await DoctorScheduleModel.findById(doctor_schedule_id).lean();
			if(!docScheduleInfo || !docScheduleInfo.price || docScheduleInfo.price <= 0){
				throw new Error('Không tìm thấy lịch khám trên hệ thống !')
			}
			let {price} = docScheduleInfo;
			let discount = 0;
			let payment;
			if(promotion.discountType === 'percent'){
				discount = price * promotion.discount / 100
			}else{
				discount = promotion.discount
			}
			payment = price - discount;
			const resp = {
				"message": "Áp dụng mà khuyến mãi thành công.",
				price,
				discount,
				payment
			}
			return Helper.ResponseFormat(res, true, resp);
		} catch (error) {
			return Helper.exceptionHandler(res, error);
		}
	}
}

var CheckControllerFunc = {
	/*
	*Check Promotion & get price service
	*/
	checkServicePromo: async (req, res, promotion) => {
		try{
			console.log("/****** checkServicePromo ******/");
			let {app_service_id, services_reg} = req.query;
			let user = req.user;
			if(!app_service_id || !services_reg)  
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu yêu cầu không hợp lệ');

			if(promotion.serviceType !== 'service' && promotion.serviceType !== 'allServices'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho dịch vụ');
			}

			console.log("/** app_service_id ===",app_service_id);
			var healthService = await HealthServiceModel.Model.findById(app_service_id);
			console.log("/** healthService ===", healthService);
			console.log("/** promotion ===", promotion);
			if(!healthService){
				throw new CustomError('ProblemData', 'vi', 'Không tồn tại dịch vụ này');
			}

			if(promotion.serviceId != healthService._id.toString()){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho dịch vụ này');
			}

			var services = JSON.parse(JSON.stringify(healthService.services));
			var discount    	= 0,
				totalAmount		= 0;
			//Nếu chỉ giảm giá trên 1 dịch vụ duy nhất 
			if (healthService.categoryType !== "examination") {
				totalAmount = healthService.price;
			}else{// Nếu giảm giá gói khám
				for (var i = 0; i < services.length; i++) {
					var item = services[i];
					if (services_reg.indexOf(item.service_id) == -1) {
						services.splice(i, 1);
						i--;
					}
			    }
				services.forEach(item => {
					totalAmount += item.normal_price;
				});
			}

			var discount = promotion.discountType == "amount" 
						? promotion.discount 
						: Math.floor((totalAmount * promotion.discount) / 100);
			console.log("/****** End checkServicePromo ******/");
			return Helper.ResponseFormat(res, true, [promotion]);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},

	/*
	*Check Promotion & get price examination service
	*/
	checkExamPromo: async (req, res, promotion) => {
		try{
			console.log("/****** checkExamPromo ******/");
			let {code, app_service_id, services_reg} = req.query;
			let user = req.user;
			if(!app_service_id)  
				throw new CustomError('ProblemData', 'vi', 'app_service_id là yêu cầu bắt buộc');

			if(!services_reg)  
				throw new CustomError('ProblemData', 'vi', 'services_reg là yêu cầu bắt buộc');

			if(promotion.serviceType !== 'promo_exam'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho gói khám');
			}

			var exam = await HealthServiceModel.Model.findById(app_service_id);
			if (!exam) throw new CustomError('ProblemData', 'vi', 'Gói khám không tồn tại');
			var services = JSON.parse(JSON.stringify(exam.services));
			console.log("/** exam ===",exam);
			console.log("/** promotion ===",promotion);

			for (let i = services.length - 1; i >= 0; i--) {
				let service = services[i];
				if (services_reg.indexOf(service.service_id) == -1) services.splice(i, 1);
			}

			var rules = await ServiceDiscountPolicy.model.find({
				service_examination: app_service_id,
				promotion: promotion._id,
				delete: { $ne: true },
				active: true,
				$and: [
					{
						start_time: {
							$lte: new Date()
						}
					},
					{
						expire_time: {
							$gte: new Date()
						}
					}
				]
			});

			console.log("/** rules ===",rules);
			if(!rules || rules.length == 0){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi chưa cài đặt chính sách');
			}

			services = await CheckDiscount(
				services,
				rules,
				user._id,
				app_service_id
			);

			var discount = 0;
			services.forEach(service => {discount += service.discount || 0;});
			console.log("/****** End checkExamPromo ******/");
			return Helper.ResponseFormat(res, true, [promotion]);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
	checkAppointmentPromo: async (req, res, promotion) => {
		try{
			console.log("/****** checkAppointmentPromo ******/");
			let {source, profile, exam_area, appoint_date, exam_type, time, payment} = req.query;
			let user = req.user;
			if(!source || !user)  
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu yêu cầu không hợp lệ');

			if(promotion.serviceType !== 'schedule_appointment'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho đặt khám');
			}

			if(promotion.source !== source){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho bệnh viện này');
			}
			console.log("/****** End checkAppointmentPromo ******/");
			return Helper.ResponseFormat(res, true, [promotion]);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
	checkVideoCallSchedulePromo: async (req, res, promotion) => {
		try{
			console.log("/****** checkVideoCallSchedulePromo ******/");
			let {profile, exam_area, appoint_date, exam_type, time, payment} = req.query;
			let user = req.user;
			if(!user)  
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu yêu cầu không hợp lệ');

			if(promotion.serviceType !== 'video_call_schedule'){
				throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không áp dụng cho gọi đặt khám');
			}
			console.log("/****** End checkVideoCallSchedulePromo ******/");
			return Helper.ResponseFormat(res, true, [promotion]);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	}
}

var ListControllerFunc = {
	/*
	*list promotion exchange by service
	*/
	listGiftByService: async (req, res, user, healthService, filter) => {
		try{
			if(!healthService){
				throw new CustomError('ProblemData', 'vi', 'Dịch vụ không tồn tại');
			}

			let promoFilter =  {
				$or: [
				  { "promotion.serviceType": "promo_exam" },
				  { "promotion.serviceType": "service" },
				  { "promotion.serviceType": "allService" }
				],
				"promotion.serviceId": healthService._id
			}
			LogDebug.info(promoFilter);
			let listGift = await Service.listGift(user, req.query, filter, promoFilter);
			return Helper.ResponseFormat(res, true, listGift);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
	/*
	*list promotion exchange by appointment
	*/
	listGiftByAppointment: async (req, res, user, source, filter) => {
		try{
			let promoFilter =  {
				"promotion.serviceType": "schedule_appointment",
				"promotion.source": source
			}
			LogDebug.info(promoFilter);
			let listGift = await Service.listGift(user, req.query, filter, promoFilter);
			return Helper.ResponseFormat(res, true, listGift);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
	listGiftByVideoCallSchedule: async (req, res, user, filter) => {
		try{
			let promoFilter =  {
				"promotion.serviceType": "video_call_schedule"
			}
			LogDebug.info(promoFilter);
			let listGift = await Service.listGift(user, req.query, filter, promoFilter);
			return Helper.ResponseFormat(res, true, listGift);
		}catch(ex){
			return Helper.exceptionHandler(res, ex);
		}
	},
}

var RequestPromise = function(opt) {
//   console.log("request API ", opt);
	return new Promise(function(resolve, reject) {
		try {
			request(opt, function(err, res, body) {
				if (err) {
					return reject(err)
					throw err;
				}
				resolve(body)
			})
		} catch (ex) {
		  	reject(ex)
		}
	})
}

async function CheckDiscount(services, discountPolicies, user, examId) {
	try {
		console.log("/** discountPolicies before ===", JSON.stringify(discountPolicies.length));
		for (var index = discountPolicies.length - 1; index >= 0; index--) {
		  	var rule = discountPolicies[index];
			if (rule && rule.promo_category == "phone_list") {
				if (
					!rule.phones 
					|| rule.phones.length == 0
					|| rule.phones.indexOf(user.username) == -1
				){
				  discountPolicies.splice(index, 1);
				}
			}
		}
		console.log("/** discountPolicies after ===", JSON.stringify(discountPolicies.length));
		if(discountPolicies.length == 0) return services;
		return await ServiceDiscountPolicy.controller.CheckService(
			services,
			discountPolicies,
			examId
		);
	} catch (ex) {
		throw new CustomError(ex);
	}
}









