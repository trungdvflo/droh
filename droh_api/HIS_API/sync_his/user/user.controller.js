const Config                  = require("../../../config/config.json");
const LogDebug                = require('../../../helper/log_debug');
const CustomError             = require('../../../helper/custom_error');
const Helper                  = require("../../../helper/helper");
const moment                  = require("moment");
const UserService             = require('./user.service');
const InsuranceUtil           = require("../../../helper/bhyt");
const UserModel               = require('../../../models/user');
const ProfileModel            = require('../../../models/profile');
const ViewBAModel             = require('../../../models/view_benh_an_dt');
const RedisConnect            = require('../../../helper/redis_connect');
const Constant                = require("../../../contants");
const {ListSource, IgnoreNum} = require('./../sync_his.const');
const HisPacApi               = require('./../sync_his.api');
const listPhoneConvert        = require('../../../convert_phone_number');

module.exports = {
	ExaminationList: async (req, res, next) => {
		try{
			let user = req.user;
			let patient_code = req.query.patient_code;
			if(!user || !patient_code){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}
			
			let results = await UserService.GetListTicketByPatient(patient_code);
			return Helper.ResponseFormat(res, true, results);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	ExaminationListV2: async (req, res, next) => {
		try{
			let user = req.user;
			let {patient_code, from, to, is_debug, source} = req.query;
			// if(is_debug && is_debug == 1 && Constant.ENV != "prod") patient_code = 123456;
			if(!user || !patient_code){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}

			source = source ? source : 'hong_duc';
			
			let invoices = [];
			if(is_debug == 1 && Constant.ENV != "prod"){
			  	invoices = getListInvoiceByPatientMockup();
            }else{
            	invoices = await UserService.GetListInvoice(patient_code, source);
            }

			let list_ticket = [];
			for (var i = 0; i < invoices.length; i++) {
				let ticket = invoices[i];
				list_ticket.push({
				  "cashier_id": ticket.cashier_id,
				  "cashier_name": ticket.cashier_name,
				  "amount": ticket.amount,
				  "invoice_code": ticket.invoice_code,
				  "note": ticket.note,
				  "created": ticket.created_time,
				  "pay_receipt_id": ticket.pay_receipt_id,
				  "total_price": ticket.total_price,
				  "ticket_id": ticket.ticket_id,
				  "treatment_id": ticket.treatment_id,
				  "bhyt": 0
				});
			}
			
			//Sort by date
			list_ticket.sort((a, b) => {
			    var diff = new Date(b.created) - new Date(a.created);
			    return diff/(Math.abs(diff)||1);
			});

			//Sort by from->to
			if(from && to){
				from = moment(from).subtract(1, 'days').format("YYYY-MM-DD") + "T17:00:00.000Z";
				to = moment(to).format("YYYY-MM-DD") + "T17:00:00.000Z";

				list_ticket = list_ticket.filter((item) => {
					return (new Date(item.created) > new Date(from) && new Date(item.created) < new Date(to)) 
				});
			}else{
				if(list_ticket.length > 3){
					list_ticket = list_ticket.slice(0, 3)
				}
			}

			return Helper.ResponseFormat(res, true, list_ticket);
		}catch(ex){

            return Helper.exceptionHandler(res, ex);
		}
	},
	CreateUserFromHis: async (req, res, next) => {
		try{
			let {from, to} = req.body.one_health_msg;
			if(!from || !to){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}
			to  = moment(to).format("YYYY-MM-DD");
			//let from = moment(from).subtract(10, 'days').format("YYYY-MM-DD");
			from = moment(from).format("YYYY-MM-DD");

			console.log("From", from);
			console.log("To", to);

			let result = await UserService.CreateUserFromHis(from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	GetListProfile: async (req, res, next) => {
		try{
			let user = req.user;
			var options = req.query || {};
			if(!user || !options.source){
				throw new CustomError("ProblemData", "en", "Request invalid");
			}

			if(!ListSource.includes(options.source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}

			condition = { 
				user: user._id, 
				$and:[
				    {$and: [{deleted: {$ne: 1}}, {deleted: {$ne: true}}]},
				    {$and: [
					    	{ "his_profile.patient_code": {$ne: null}},
					    	{"his_profile.patient_code": {$ne: ''}}, 
					    	{"his_profile.patient_code": {$ne: false}}
				    	]
				    }
				],
				active: true
			};

			let feild = {
				_id:1, 
				code: 1, 
				sex:1, 
				his_profile:1, 
				phone: 1, 
				relationship:1, 
				birthday:1,
				name:1,
				first_name:1,
				last_name:1,
				view_benh_an_dt: "$view_benh_an_dt." + options.source
			};
			let list_profile = await ProfileModel.Model.aggregate([{ $match: condition },{$project: feild}]);
			let owner = await UserModel.Model.findById(user._id);
			let result = {
				user: {
					vi_fullname: owner.vi_fullname,
					last_name: owner.last_name,
					first_name: owner.first_name,
					username: owner.username
				},
				list_profile: list_profile
			}
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetProfile: async (req, res, next) => {
		try{
			let profile_id    = req.params.id;
			let year_birthday = req.query.birthday;
			let user          = req.user;
			let source        = req.query.source;

			if(!profile_id || !year_birthday){
				throw new CustomError("ProblemData", "en", "Invalid format");
			}

			if(!source || !ListSource.includes(source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}

			var condition = { _id: profile_id};
      		var profile = await ProfileModel.Model.findOne(condition);

			if(!profile){
				throw new CustomError("ProblemData", "vi", "KhÃ´ng tÃ¬m tháº¥y há»“ sÆ¡");
			}

			var owner = await UserModel.Model.findById(profile.user);

			//Check number view
			let ignore  = profile.view_benh_an_dt[source]["ignore_num"] != null ? profile.view_benh_an_dt[source] : {is_view: false, ignore_num: 0};
			//return Helper.ResponseFormat(res, true, ignore);

			if(parseInt(ignore.ignore_num) >= IgnoreNum && !ignore.is_view){
				throw new CustomError("ProblemData", "vi", "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin "+IgnoreNum+" láº§n");
			}

			//profile = JSON.parse(JSON.stringify(profile));
			// return Helper.ResponseFormat(res, true, update_key);
			if(moment(profile.birthday).format("YYYY") != year_birthday && !ignore.is_view){	
				ignore.ignore_num = parseInt(ignore.ignore_num) + 1;
				await ProfileModel.Model.updateOne({_id: profile._id}, {["view_benh_an_dt." + source]: ignore});

				//throw new CustomError("ProblemData", "vi", "NgÃ y sinh khÃ´ng há»£p lá»‡");
				if(ignore.ignore_num < 3){
					return Helper.ResponseFormat(res, false, {view_benh_an_dt: ignore}, {
						name: "ProblemData", 
						status: 500, 
						message: "NÄƒm sinh khÃ´ng há»£p lá»‡", 
						description: "NÄƒm sinh khÃ´ng há»£p lá»‡"
					});
				}else{
					return Helper.ResponseFormat(res, false, {view_benh_an_dt: ignore}, {
						name: "ProblemData", 
						status: 500, 
						message: "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin 3 láº§n", 
						description: "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin 3 láº§n"
					});
				}
			}

			await ProfileModel.Model.updateOne(
				{_id: profile._id}, 
				{["view_benh_an_dt." + source]: {is_view: true, ignore_num: ignore.ignore_num ? ignore.ignore_num : 0}}
			)

			LogDebug.debug("SAVE =======");
			LogDebug.debug({["view_benh_an_dt." + source]: {is_view: true, ignore_num: ignore.ignore_num ? ignore.ignore_num : 0}});

			// if(profile.num_insurance){				
			// 	// req_insurance = {
			// 	// 	"hoTen": "Nguyá»…n Thá»‹ Chung",
			// 	// 	"maThe": "HT3790296151544",
			// 	// 	"ngaySinh": "28/01/1953"
			// 	// }
			// 	req_insurance = {
			// 		"hoTen": profile.name,
			// 		"maThe": profile.num_insurance,
			// 		"ngaySinh": moment(profile.birthday).format("DD/MM/YYYY")
			// 	}
			// 	var insurance_result = await InsuranceUtil.GetInsuranceInfo(req_insurance);
			// 	if(insurance_result.result){
			// 		profile.insurance_info = {
			// 			ghiChu: insurance_result.data_response.ghiChu,
			// 			maThe: insurance_result.data_response.maThe,
			// 			hoTen: insurance_result.data_response.hoTen,
			// 			ngaySinh: insurance_result.data_response.ngaySinh,
			// 			gioiTinh: insurance_result.data_response.gioiTinh,
			// 			tenDKBDMoi: insurance_result.data_response.tenDKBDMoi,
			// 			gtTheTuMoi: insurance_result.data_response.gtTheTuMoi,
			// 			gtTheDenMoi: insurance_result.data_response.gtTheDenMoi,
			// 			cqBHXH: insurance_result.data_response.cqBHXH,
			// 		}
			// 	}
			// 	console.log("insurance_info ===============");
			// 	console.log(insurance_result);
			// }

			//let patient = await getHisPatient();

			let result = {
				patient: {
					"person_id": profile.his_profile.patient_code,
			        "patient_code": profile.his_profile.patient_code,
			        "phone_number": profile.phone,
			        "gender": profile.sex,
			        "name": profile.name,
			        "date_of_birth": profile.birthday,
			        "workingplace": "",
			        "ethnic_vi_name": "",
			        "full_address": profile.location.address,
			        "owner_phone": owner.username,
				},
				profile: {
					patient_code: profile.his_profile.patient_code,
			        sex: profile.sex,
			        name: profile.name,
			        birthday: profile.birthday
				},
				// countNgoaitru: patient.countNgoaitru,
				// countNoitru: patient.countNoitru,
				// outpatient_cost: patient.outpatient_cost,
				// inpatient_cost: patient.inpatient_cost,
				// bhyt_cost: patient.bhyt_cost,
				// countDY: patient.countDY,
				// countPrescription: patient.countPrescription
			}

			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetListProfileV2: async (req, res, next) => {
		try{
			let user = req.user;
			var options = req.query || {};
			if(!user || !options.source){
				throw new CustomError("ProblemData", "en", "Request invalid");
			}

			if(!ListSource.includes(options.source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}
			var results = [];
			switch(options.source){
				case "hong_duc":
					results = await HongDucListProfile(user);
					break;
				case "drkhoa":
				case "dr_khoa":
					results = await DrKhoaListProfile(user);
					break;
				default:
					throw new CustomError("ProblemData", "en", "ChÆ°a há»— trá»£ bá»‡nh viá»‡n nÃ y");
			}

			return Helper.ResponseFormat(res, true, results);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetProfileV2: async (req, res, next) => {
		try{
			let profile_id    = req.params.id;
			let year_birthday = req.query.birthday;
			let user          = req.user;
			let source        = req.query.source;

			if(!profile_id || !year_birthday || !user){
				throw new CustomError("ProblemData", "en", "Invalid format");
			}

			if(!source || !ListSource.includes(source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}

			var result = {};
			switch(source){
				case "hong_duc":
					result = await HongDucGetProfile(profile_id, year_birthday, user);
					break;
				case "drkhoa":
				case "dr_khoa":
					result = await DrKhoaGetProfile(profile_id, year_birthday, user);
					break;
				default:
					throw new CustomError("ProblemData", "en", "ChÆ°a há»— trá»£ bá»‡nh viá»‡n nÃ y");
			}

			if(result && !result.result){
				return Helper.ResponseFormat(res, false, result.data, {
					name: "ProblemData", 
					status: 500, 
					message: result.message, 
					description: result.message
				});
			}

			return Helper.ResponseFormat(res, true, result.data);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetProfileV3: async (req, res, next) => {
		try{
			let profile_id    = req.params.id;
			let year_birthday = req.query.birthday;
			let user          = req.user;
			let source        = req.query.source;

			if(!profile_id || !year_birthday || !user){
				throw new CustomError("ProblemData", "en", "Invalid format");
			}

			if(!source || !ListSource.includes(source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}

			var result = {};
			switch(source){
				case "hong_duc":
					result = await HongDucDrKhoaGetProfileV3(profile_id, user, 'hong_duc');
					break;
				case "drkhoa":
				case "dr_khoa":
					result = await HongDucDrKhoaGetProfileV3(profile_id, user, 'drkhoa');
					break;
				default:
					throw new CustomError("ProblemData", "en", "Chưa hỗ trợ bệnh viện này");
			}

			if(result && !result.result){
				return Helper.ResponseFormat(res, false, result.data, {
					name: "ProblemData", 
					status: 500, 
					message: result.message, 
					description: result.message
				});
			}

			return Helper.ResponseFormat(res, true, result.data);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	CheckViewBenhAn: async (req, res, next) => {
		try{
			let profile_id    = req.params.id;
			let user          = req.user;
			let source        = req.query.source;

			if(!profile_id || !user){
				throw new CustomError("ProblemData", "en", "Invalid format");
			}

			if(!source || !ListSource.includes(source)){
				throw new CustomError("ProblemData", "en", "Invalid source");
			}

			var result = {};
			switch(source){
				case "hong_duc":
					result = await HongDucDrKhoaCheckViewBA(profile_id, user, 'hong_duc');
					break;
				case "drkhoa":
				case "dr_khoa":
					result = await HongDucDrKhoaCheckViewBA(profile_id, user, 'drkhoa');
					break;
				default:
					throw new CustomError("ProblemData", "en", "Chưa hỗ trợ bệnh viện này");
			}

			if(result && !result.result){
				return Helper.ResponseFormat(res, false, result.data, {
					name: "ProblemData", 
					status: 500, 
					message: result.message, 
					description: result.message
				});
			}

			return Helper.ResponseFormat(res, true, result.data);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
}
async function HongDucGetProfile(patient_code, year_birthday, user){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y tÃ i khoáº£n nÃ y trong há»‡ thá»‘ng");
		}

		var condition = { "patient_code": patient_code, user: user, source: "hong_duc"};
  		var profile = await ViewBAModel.Model.findOne(condition);

		if(!profile){
			//Get Patient Info
			let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "patient_code": patient_code, user: user._id}, 'POST');

			if(!patient){
				throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u há»“ sÆ¡ nÃ y tá»« bá»‡nh viá»‡n");
			}

			if (!patient.success || patient.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lá»—i tá»« HIS: " + patient.error ? patient.error.message : "KhÃ´ng xÃ¡c Ä‘á»‹nh");
			}

			if(patient.data.length == 0){
				throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u há»“ sÆ¡ nÃ y tá»« bá»‡nh viá»‡n");
			}

			patient = patient.data[0];
			var date_of_birth_arr = patient.date_of_birth.split("-");
			if(date_of_birth_arr[0].length > 4 || date_of_birth_arr[0].length < 3){
				throw new CustomError("ProblemData", "vi", "Äá»‹nh dáº¡ng ngÃ y sinh tá»« bá»‡nh viá»‡n khÃ´ng Ä‘Ãºng");
			}
			if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
				patient.date_of_birth = date_of_birth_arr[0] + "-01-01";
			}

			profile = await ViewBAModel.Model.create({
				patient_code: patient.patient_code,
			    user : user._id,
			    ignore_num: 0,
			    is_view: false,
			    source: "hong_duc",
			    his_profile: patient,
			    phone: patient.phone_number,
			    name: patient.name,
			    birthday: new Date(patient.date_of_birth),
			    sex: patient.gender
			});
		}

		//Check number view
		let ignore  = {
			is_view: profile.is_view , 
			ignore_num: profile.ignore_num
		};
		//return Helper.ResponseFormat(res, true, ignore);

		if(parseInt(ignore.ignore_num) >= IgnoreNum && !ignore.is_view){
			throw new CustomError("ProblemData", "vi", "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin "+IgnoreNum+" láº§n");
		}

		if(profile.his_profile.date_of_birth == ""){
			throw new CustomError("ProblemData", "vi", "KhÃ´ng tÃ¬m tháº¥y nÄƒm sinh tá»« bá»‡nh viá»‡n");
		}

		if(moment(profile.his_profile.date_of_birth).format("YYYY") != year_birthday && !ignore.is_view){	
			ignore.ignore_num = parseInt(ignore.ignore_num) + 1;
			await ViewBAModel.Model.updateOne({_id: profile._id}, ignore);

			//throw new CustomError("ProblemData", "vi", "NgÃ y sinh khÃ´ng há»£p lá»‡");
			if(ignore.ignore_num < 3){
				return {
					result: false,
					message: "NÄƒm sinh khÃ´ng há»£p lá»‡",
					data: {view_benh_an_dt: ignore}
				}
			}else{
				return {
					result: false,
					message: "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin 3 láº§n",
					data: {view_benh_an_dt: ignore}
				}
			}
		}

		await ViewBAModel.Model.updateOne(
			{_id: profile._id}, 
			{
				is_view: true, 
				ignore_num: ignore.ignore_num ? ignore.ignore_num : 0
			}
		)

		LogDebug.debug("SAVE =======");
		LogDebug.debug({"view_benh_an_dt.hong_ducuc": {is_view: true, ignore_num: ignore.ignore_num ? ignore.ignore_num : 0}});

		let result = {
			patient: {
				"person_id": profile.his_profile.person_id,
		        "patient_code": profile.his_profile.patient_code,
		        "phone_number": profile.phone,
		        "gender": profile.his_profile.gender,
		        "name": profile.his_profile.name,
		        "date_of_birth": moment(new Date(profile.his_profile.date_of_birth)),
		        "workingplace": "",
		        "ethnic_vi_name": "",
		        "full_address": profile.his_profile.full_address,
		        "owner_phone": owner.username,
			},
			profile: {
				patient_code: profile.his_profile.patient_code,
		        sex: profile.his_profile.gender,
		        name: profile.his_profile.name,
		        birthday: moment(new Date(profile.his_profile.date_of_birth)),
			},
			// countNgoaitru: patient.countNgoaitru,
			// countNoitru: patient.countNoitru,
			// outpatient_cost: patient.outpatient_cost,
			// inpatient_cost: patient.inpatient_cost,
			// bhyt_cost: patient.bhyt_cost,
			// countDY: patient.countDY,
			// countPrescription: patient.countPrescription
		}
		return {
			result: true,
			data: result,
			message:""
		};
	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}

async function HongDucDrKhoaGetProfileV3(patient_code, user, source){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "Không tìm thấy tài khoản này trong hệ thống");
		}

		var condition = { "patient_code": patient_code, user: user, source: source};
  		var profile = await ViewBAModel.Model.findOne(condition);

  		//Get Patient Info
		let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "patient_code": patient_code, user: user._id}, 'POST', source);

		if(!patient){
			throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu hồ sơ này từ bệnh viện");
		}

		if (!patient.success || patient.success == "false"){
			throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error ? patient.error.message : "Không xác định");
		}

		if(patient.data.length == 0){
			throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu hồ sơ này từ bệnh viện");
		}

		patient = patient.data[0];
		var date_of_birth_arr = patient.date_of_birth.split("-");
		if(date_of_birth_arr[0].length > 4 || date_of_birth_arr[0].length < 3){
			throw new CustomError("ProblemData", "vi", "Định dạng ngày sinh từ bệnh viện không đúng");
		}
		if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
			patient.date_of_birth = date_of_birth_arr[0] + "-01-01";
		}

		if(!profile){
			profile = await ViewBAModel.Model.create({
				patient_code: patient.patient_code,
			    user : user._id,
			    ignore_num: 0,
			    is_view: false,
			    source: source,
			    his_profile: patient,
			    phone: patient.phone_number,
			    name: patient.name,
			    birthday: new Date(patient.date_of_birth),
			    sex: patient.gender,
			    is_approved: {
			    	status: "REQUEST"
			    }
			});
		}

		let is_approved = profile.is_approved ? profile.is_approved : false

		if(!profile.is_view && is_approved && is_approved.status == "REQUEST"){
	  		throw new CustomError("ProblemData", 'vi', "Yêu cầu xem bệnh án của bạn đang chờ bệnh viện xác nhận. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng");
		}

		if(!profile.is_view &&is_approved && is_approved.status == "REJECT"){
	  		throw new CustomError("ProblemData", 'vi', "Bệnh viện đã từ chối yêu cầu xem bệnh án của bạn. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng");
		}

		let result = {
			patient: {
				"person_id": patient.person_id,
		        "patient_code": patient.patient_code,
		        "phone_number": profile.phone,
		        "gender": patient.gender,
		        "name": patient.name,
		        "date_of_birth": moment(new Date(patient.date_of_birth)),
		        "workingplace": "",
		        "ethnic_vi_name": "",
		        "full_address": patient.full_address,
		        "owner_phone": owner.username,
			},
			profile: {
				patient_code: patient.patient_code,
		        sex: patient.gender,
		        name: patient.name,
		        birthday: moment(new Date(patient.date_of_birth)),
			},
			// countNgoaitru: patient.countNgoaitru,
			// countNoitru: patient.countNoitru,
			// outpatient_cost: patient.outpatient_cost,
			// inpatient_cost: patient.inpatient_cost,
			// bhyt_cost: patient.bhyt_cost,
			// countDY: patient.countDY,
			// countPrescription: patient.countPrescription
		}
		return {
			result: true,
			data: result,
			message:""
		};
	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}

async function HongDucDrKhoaCheckViewBA(patient_code, user, source){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "Không tìm thấy tài khoản này trong hệ thống");
		}

		var condition = { "patient_code": patient_code, user: user, source: source};
  		var profile = await ViewBAModel.Model.findOne(condition);
  		console.log("Profile ===", profile);
  		var response = {status: "REQUEST", message: null}

		if(!profile){
			//Get Patient Info
			createViewBA(patient_code, user, source).then();
			response = {
	  			status: "REQUEST",
	  			message: 'Yêu cầu xem bệnh án của bạn đã được gửi đến bệnh viện xác nhận. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng'
	  		};
	  		return { result: true, data: response, message:""};
		}

		var response = {
  			status: "APPROVED",
  			message: null,
  			extra:{
				patient: {
					"person_id": profile.his_profile.person_id,
			        "patient_code": profile.his_profile.patient_code,
			        "phone_number": profile.phone,
			        "gender": profile.his_profile.gender,
			        "name": profile.his_profile.name,
			        "date_of_birth": moment(new Date(profile.his_profile.date_of_birth)),
			        "workingplace": "",
			        "ethnic_vi_name": "",
			        "full_address": profile.his_profile.full_address,
			        "owner_phone": profile.phone,
				},
				profile: {
					patient_code: profile.his_profile.patient_code,
			        sex: profile.his_profile.gender,
			        name: profile.his_profile.name,
			        birthday: moment(new Date(profile.his_profile.date_of_birth)),
				}
  			}
  		};

	
		if(profile.is_view) return { result: true, data: response, message:""};
		profile = JSON.parse(JSON.stringify(profile));

		let is_approved = profile.is_approved ? profile.is_approved : false;

		if(!is_approved.status && profile.is_view == false){
			ViewBAModel.Model.updateOne({_id: profile._id}, {"is_approved": {status: "REQUEST", update: []}}).then();
			response = {
	  			status: "REQUEST",
	  			message: 'Yêu cầu xem bệnh án của bạn đã được gửi đến bệnh viện xác nhận. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng'
	  		};
		}

		if(is_approved.status && is_approved.status == "REQUEST"){
			response = {
	  			status: "REQUEST",
	  			message: 'Yêu cầu xem bệnh án của bạn đang chờ bệnh viện xác nhận. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng'
	  		};
		}

		if(is_approved.status && is_approved.status == "REJECT"){
			response = {
	  			status: "REJECT",
	  			message: 'Bệnh viện đã từ chối yêu cầu xem bệnh án của bạn. Mọi thắc mắc vui lòng liên hệ chăm sóc khách hàng'
	  		};
		}

		return { result: true, data: response, message:""};
	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}

async function DrKhoaGetProfile(patient_code, year_birthday, user){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y tÃ i khoáº£n nÃ y trong há»‡ thá»‘ng");
		}

		var condition = { "patient_code": patient_code, user: user, source: "drkhoa"};
  		var profile = await ViewBAModel.Model.findOne(condition);

		if(!profile){
			//Get Patient Info
			let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "patient_code": patient_code, user: user._id}, 'POST', false, 'drkhoa');

			if(!patient){
				throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u há»“ sÆ¡ nÃ y tá»« bá»‡nh viá»‡n");
			}

			if (!patient.success || patient.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lá»—i tá»« HIS: " + patient.error ? patient.error.message : "KhÃ´ng xÃ¡c Ä‘á»‹nh");
			}

			if(patient.data.length == 0){
				throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u há»“ sÆ¡ nÃ y tá»« bá»‡nh viá»‡n");
			}

			patient = patient.data[0];
			var date_of_birth_arr = patient.date_of_birth.split("-");
			if(date_of_birth_arr[0].length > 4 || date_of_birth_arr[0].length < 3){
				throw new CustomError("ProblemData", "vi", "Äá»‹nh dáº¡ng ngÃ y sinh tá»« bá»‡nh viá»‡n khÃ´ng Ä‘Ãºng");
			}
			if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
				patient.date_of_birth = date_of_birth_arr[0] + "-01-01";
			}

			profile = await ViewBAModel.Model.create({
				patient_code: patient.patient_code,
			    user : user._id,
			    ignore_num: 0,
			    is_view: false,
			    source: "drkhoa",
			    his_profile: patient,
			    phone: patient.phone_number,
			    name: patient.name,
			    birthday: new Date(patient.date_of_birth),
			    sex: patient.gender
			});
		}

		//Check number view
		let ignore  = {
			is_view: profile.is_view , 
			ignore_num: profile.ignore_num
		};
		//return Helper.ResponseFormat(res, true, ignore);

		if(parseInt(ignore.ignore_num) >= IgnoreNum && !ignore.is_view){
			throw new CustomError("ProblemData", "vi", "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin "+IgnoreNum+" láº§n");
		}

		if(profile.his_profile.date_of_birth == ""){
			throw new CustomError("ProblemData", "vi", "KhÃ´ng tÃ¬m tháº¥y nÄƒm sinh tá»« bá»‡nh viá»‡n");
		}

		if(moment(profile.his_profile.date_of_birth).format("YYYY") != year_birthday && !ignore.is_view){	
			ignore.ignore_num = parseInt(ignore.ignore_num) + 1;
			await ViewBAModel.Model.updateOne({_id: profile._id}, ignore);

			//throw new CustomError("ProblemData", "vi", "NgÃ y sinh khÃ´ng há»£p lá»‡");
			if(ignore.ignore_num < 3){
				return {
					result: false,
					message: "NÄƒm sinh khÃ´ng há»£p lá»‡",
					data: {view_benh_an_dt: ignore}
				}
			}else{
				return {
					result: false,
					message: "Báº¡n Ä‘Ã£ nháº­p sai thÃ´ng tin 3 láº§n",
					data: {view_benh_an_dt: ignore}
				}
			}
		}

		await ViewBAModel.Model.updateOne(
			{_id: profile._id}, 
			{
				is_view: true, 
				ignore_num: ignore.ignore_num ? ignore.ignore_num : 0
			}
		)

		LogDebug.debug("SAVE =======");
		LogDebug.debug({"view_benh_an_dt.drkhoa": {is_view: true, ignore_num: ignore.ignore_num ? ignore.ignore_num : 0}});

		let result = {
			patient: {
				"person_id": profile.his_profile.person_id,
		        "patient_code": profile.his_profile.patient_code,
		        "phone_number": profile.phone,
		        "gender": profile.his_profile.gender,
		        "name": profile.his_profile.name,
		        "date_of_birth": moment(new Date(profile.his_profile.date_of_birth)),
		        "workingplace": "",
		        "ethnic_vi_name": "",
		        "full_address": profile.his_profile.full_address,
		        "owner_phone": owner.username,
			},
			profile: {
				patient_code: profile.his_profile.patient_code,
		        sex: profile.his_profile.gender,
		        name: profile.his_profile.name,
		        birthday: moment(new Date(profile.his_profile.date_of_birth)),
			},
			// countNgoaitru: patient.countNgoaitru,
			// countNoitru: patient.countNoitru,
			// outpatient_cost: patient.outpatient_cost,
			// inpatient_cost: patient.inpatient_cost,
			// bhyt_cost: patient.bhyt_cost,
			// countDY: patient.countDY,
			// countPrescription: patient.countPrescription
		}
		return {
			result: true,
			data: result,
			message:""
		};
	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}

async function HongDucListProfile(user){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y tÃ i khoáº£n nÃ y trong há»‡ thá»‘ng");
		}

		let phone = owner.username;
		let phone2 = false;
		if(owner.username.length > 10){
			for(var i=0;i < listPhoneConvert.length;i++){
                if (phone.indexOf(listPhoneConvert[i].old) == 0){
                    phone2 = phone.replace(listPhoneConvert[i].old,listPhoneConvert[i].new_number);
                }
            }

		}else{
			for(var i=0;i < listPhoneConvert.length;i++){
                if (phone.indexOf(listPhoneConvert[i].new_number ) == 0){
                    phone2 = phone.replace(listPhoneConvert[i].new_number,listPhoneConvert[i].old);
                }
            }
		}

		//Get Patient Info
		let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "phone_number": phone}, 'POST');

		if(!patient){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u tá»« HIS");
		}

		if (!patient.success || patient.success == "false"){
			throw new CustomError("ProblemData", 'vi', "Lá»—i tá»« HIS: " + patient.error ? patient.error.message : "KhÃ´ng xÃ¡c Ä‘á»‹nh");
		}

		let his_profiles = [];
		if(patient.data.length > 0 && patient.data[0].phone_number == phone){
			his_profiles = patient.data;
		}

		if(phone2){
			LogDebug.debug("phone2=======");
			LogDebug.debug(phone2);
			let patient2 = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "phone_number": phone2}, 'POST');
			
			if(patient2 && patient2.data && patient2.data[0].phone_number == phone2){
				var ids = new Set(his_profiles.map(x => x.person_id));
				his_profiles = [...his_profiles, ...patient2.data.filter(d => !ids.has(d.person_id))];
			}
		}

		let list_profile = [];
		for (var i = 0; i < his_profiles.length; i++) {
			let date_of_birth_arr = his_profiles[i].date_of_birth.split("-");

			if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
				his_profiles[i].date_of_birth = date_of_birth_arr[0] + "-01-01";
			}

			let nameOpt = ConvertNameToLastFrist(his_profiles[i].name);
			let view_ba = await ViewBAModel.Model.findOne({user: user._id, patient_code: his_profiles[i].patient_code, source: "hong_duc"});

			let view_benh_an_dt = {ignore_num: 0, is_view: false};
			let is_approved = {status: "NONE"}

			if(view_ba){
				view_benh_an_dt = {ignore_num:  view_ba.ignore_num , is_view: view_ba.is_view};
				is_approved =  view_ba.is_approved ?  view_ba.is_approved: is_approved;
			}
			

			let feild = {
				_id: his_profiles[i].patient_code, 
				code: null, 
				sex: his_profiles[i].gender, 
				his_profile: {
                    "patient_code": his_profiles[i].patient_code, 
                    "modified_time": null,
                    "sex": his_profiles[i].gender,
                    "identity_num": "",
                    "birthday": his_profiles[i].date_of_birth,
                    "phone": his_profiles[i].phone_number,
                },
				phone: his_profiles[i].phone_number,
				relationship: null, 
				birthday: his_profiles[i].date_of_birth,
				name: his_profiles[i].name,
				first_name: nameOpt.first_name,
				last_name: nameOpt.last_name,
				view_benh_an_dt: {
					ignore_num: view_ba ? view_ba.ignore_num : 0,
					is_view: view_ba ? view_ba.is_view : false,
				},
				is_approved: is_approved
			};

			list_profile.push(feild);

		}

		let result = {
			user: {
				vi_fullname: owner.vi_fullname,
				last_name: owner.last_name,
				first_name: owner.first_name,
				username: owner.username
			},
			list_profile: list_profile
		}

		return result;

	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}

async function DrKhoaListProfile(user){
	try{
		let owner = await UserModel.Model.findById(user._id);
		if(!owner){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y tÃ i khoáº£n nÃ y trong há»‡ thá»‘ng");
		}

		let phone = owner.username;
		let phone2 = false;
		if(owner.username.length > 10){
			for(var i=0;i < listPhoneConvert.length;i++){
                if (phone.indexOf(listPhoneConvert[i].old) == 0){
                    phone2 = phone.replace(listPhoneConvert[i].old,listPhoneConvert[i].new_number);
                }
            }

		}else{
			for(var i=0;i < listPhoneConvert.length;i++){
                if (phone.indexOf(listPhoneConvert[i].new_number ) == 0){
                    phone2 = phone.replace(listPhoneConvert[i].new_number,listPhoneConvert[i].old);
                }
            }
		}

		//Get Patient Info
		let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "phone_number": phone}, 'POST', false, 'drkhoa');

		if(!patient){
			throw new CustomError("ProblemData", 'vi', "KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u tá»« HIS");
		}

		if (!patient.success || patient.success == "false"){
			throw new CustomError("ProblemData", 'vi', "Lá»—i tá»« HIS: " + patient.error ? patient.error.message : "KhÃ´ng xÃ¡c Ä‘á»‹nh");
		}

		let his_profiles = [];
		if(patient.data.length > 0 && patient.data[0].phone_number == phone){
			his_profiles = patient.data;
		}

		if(phone2){
			LogDebug.debug("phone2=======");
			LogDebug.debug(phone2);
			let patient2 = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "phone_number": phone2}, 'POST',false, 'drkhoa');
			
			if(patient2 && patient2.data && patient2.data[0].phone_number == phone2){
				var ids = new Set(his_profiles.map(x => x.person_id));
				his_profiles = [...his_profiles, ...patient2.data.filter(d => !ids.has(d.person_id))];
			}
		}

		let list_profile = [];
		for (var i = 0; i < his_profiles.length; i++) {
			let date_of_birth_arr = his_profiles[i].date_of_birth.split("-");

			if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
				his_profiles[i].date_of_birth = date_of_birth_arr[0] + "-01-01";
			}

			let nameOpt = ConvertNameToLastFrist(his_profiles[i].name);
			let view_ba = await ViewBAModel.Model.findOne({user: user._id, patient_code: his_profiles[i].patient_code, source: "drkhoa"});

			let view_benh_an_dt = {ignore_num: 0, is_view: false};
			let is_approved = {status: "NONE"}

			if(view_ba){
				view_benh_an_dt = {ignore_num:  view_ba.ignore_num , is_view: view_ba.is_view};
				is_approved =  view_ba.is_approved ?  view_ba.is_approved: is_approved;
			}

			let feild = {
				_id: his_profiles[i].patient_code, 
				code: null, 
				sex: his_profiles[i].gender, 
				his_profile: {
                    "patient_code": his_profiles[i].patient_code, 
                    "modified_time": null,
                    "sex": his_profiles[i].gender,
                    "identity_num": "",
                    "birthday": his_profiles[i].date_of_birth,
                    "phone": his_profiles[i].phone_number,
                },
				phone: his_profiles[i].phone_number,
				relationship: null, 
				birthday: his_profiles[i].date_of_birth,
				name: his_profiles[i].name,
				first_name: nameOpt.first_name,
				last_name: nameOpt.last_name,
				view_benh_an_dt: {
					ignore_num: view_ba ? view_ba.ignore_num : 0,
					is_view: view_ba ? view_ba.is_view : false,
				},
				is_approved: is_approved
			};

			list_profile.push(feild);

		}

		let result = {
			user: {
				vi_fullname: owner.vi_fullname,
				last_name: owner.last_name,
				first_name: owner.first_name,
				username: owner.username
			},
			list_profile: list_profile
		}

		return result;

	}catch(ex){
		console.log(ex);
		throw new CustomError(ex);
	}
}
async function getHisPatient(){
	try{
		let result = {
			"patient":{
		        "person_id": 123456,
		        "patient_code": "123456",
		        "phone_number": "0933493286",
		        "gender": "female",
		        "name": "Nguyá»…n Thá»‹ An",
		        "date_of_birth": "1987-08-15",
		        "age": 32,
		        "workingplace": "",
		        "ethnic_vi_name": "Kinh",
		        "full_address": "29 Thá»‘ng Nháº¥t, PhÆ°á»ng 12, Quáº­n GÃ² Váº¥p, ThÃ nh phá»‘ Há»“ ChÃ­ Minh",
		        "owner_phone": "",
		    },
			"countNgoaitru": 386,
			"countNoitru": 2,
			"outpatient_cost": 4782000,
			"inpatient_cost": 14390400,
			"bhyt_cost": 902791,
			"countDY": 2,
			"countPrescription": 16
		}

		return result;
	}catch(ex){
        return Helper.exceptionHandler(res, ex);
	}
}

function getListInvoiceByPatientMockup(){
  return  [
      {
        "cashier_id" : "",
            "cashier_name": "Administrator",
            "amount": 100000,
            "invoice_code": "2T806660",
            "created_time": "2019-09-16T01:35:24.000Z",
            "returned": 0,
            "note": "",
            "enum_patient_type": 2,
            "enum_payment_type": 1,
            "created": "2019-09-16T01:35:10.000Z",
            "pay_receipt_id": 45009919,
            "enum_invoice_type": 1,
            "pay_return": 0,
            "total_price": 100000,
            "ins_paid_price": 0,
            "ticket_id": 43925541,
            "treatment_id": 43925541,
            "so_luu_tru": "",
            "so_hd": "",
            "icd10": "",
            "patient_price": 100000,
            "new_invoice_code": "",
            "refund_invoice_code": "",
            "enum_examination_type": 1,
            "deleted": 0,
            "total_returned_amount": 0,
            "bhyt": 0,
            "pay_payment_account_id": 43913431,
            "pay_payment_account_document_id": 0
      },
      {
          "cashier_id" : "",
          "cashier_name": "Cashier 07",
          "amount": 100000,
          "invoice_code": "2T806589",
          "created_time": "2019-09-09T06:49:05.000Z",
          "returned": 0,
          "note": "",
          "enum_patient_type": 2,
          "enum_payment_type": 1,
          "created": "2019-09-09T06:45:45.000Z",
          "pay_receipt_id": 45009834,
          "enum_invoice_type": 1,
          "pay_return": 0,
          "total_price": 100000,
          "ins_paid_price": 0,
          "ticket_id": 43922559,
          "treatment_id": 43922559,
          "so_luu_tru": "",
          "so_hd": "",
          "icd10": "",
          "patient_price": 100000,
          "new_invoice_code": "",
          "refund_invoice_code": "",
          "enum_examination_type": 1,
          "deleted": 0,
          "total_returned_amount": 0,
          "bhyt": 0,
          "pay_payment_account_id": 43913377,
          "pay_payment_account_document_id": 0
      }]
}

function ConvertNameToLastFrist(name) {
    name = name.trim();
    var arrName = name.split(' ');
    var firstName = arrName[arrName.length - 1].trim();
    var lastName = "";
    var symbol = ''
    for (var i = 0; i < arrName.length - 1; i++) {
        lastName += symbol + arrName[i];
        symbol = ' '
    }

    return {
        last_name: lastName,
        first_name: firstName
    }


}

async function createViewBA(patient_code, user, source){
	try{
		let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "patient_code": patient_code, user: user._id}, 'POST', source);
		if(!patient) return false;

		if (!patient.success || patient.success == "false") return false;

		if(patient.data.length == 0) return false;

		patient = patient.data[0];
		var date_of_birth_arr = patient.date_of_birth.split("-");
		if(date_of_birth_arr[0].length > 4 || date_of_birth_arr[0].length < 3){
			return false;
		}
		if(date_of_birth_arr.length == 3 && (date_of_birth_arr[1] == "00" || date_of_birth_arr[2] == "00")){
			patient.date_of_birth = date_of_birth_arr[0] + "-01-01";
		}

		ViewBAModel.Model.create({
			patient_code: patient.patient_code,
		    user : user._id,
		    ignore_num: 0,
		    is_view: false,
		    source: source,
		    his_profile: patient,
		    phone: patient.phone_number,
		    name: patient.name,
		    birthday: new Date(patient.date_of_birth),
		    sex: patient.gender,
		    is_approved: {
		    	status: "REQUEST"
		    }
		}).then();
		return true;
	}catch(ex){
		console.log(ex);
	}
}
