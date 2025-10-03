const Config              = require("../../../config/config.json");
const LogDebug            = require('../../../helper/log_debug');
const LogSync             = require('../../../helper/log_sync');
const CustomError         = require('../../../helper/custom_error');
const Helper              = require("../../../helper/helper");
const moment              = require("moment");
const HisPacApi           = require('./../sync_his.api');
const ProfileModel        = require('./../../../models/profile');
const PrescriptionModel   = require('./prescription.model');
const MysqlConnect        = require('./../../../helper/mysql_connection');
const RedisConnect        = require('../../../helper/redis_connect');
const FIND_LAST_EXAM_USER = '/api/patient_info/find4sync';

var LIST_ENUM_USAGE = [];
var LIST_UNIT = [];
module.exports = {
	/**
	  * Test with one patient : 3808466
	  * Pls remove and instead user.patient_code
	  **/
	SyncPrescriptionsFromHis: async function (last_exam_start, last_exam_end) {
		try{
			var dataUsers = await HisPacApi.requestHisPromise(FIND_LAST_EXAM_USER, {last_exam_start, last_exam_end}, "POST");
			if(!dataUsers.success){
			  throw new CustomError("ProblemData", "vi", dataUsers.error.message);
			}

			let listUsers = dataUsers.data;
			if(listUsers.length == 0){
				console.log("Danh sách tài khoản khám rỗng");
				return false;
			}

			//Load default 
			LIST_ENUM_USAGE = await GetDrugEnumUsage();
			LIST_UNIT = await GetDrugUnit();
			console.log("LIST_ENUM_USAGE", LIST_ENUM_USAGE);
			console.log("LIST_UNIT", LIST_UNIT);

			let report = [];
			for (var i = 0; i < listUsers.length; i++) {
				let user = listUsers[i];
				console.log("---------- User: "+user.name+ " - Phone:" +user.phone_number+ " -PatientCode: "+user.patient_code);
				//let result = await UpdateResultPrescriptionsByPatient(3808466);
				let result = await UpdateResultPrescriptionsByPatient(user.patient_code);
				// return result;
				console.log("//-------- END -------");

				report.push({
				  result: result,
				  name: user.name,
				  phone: user.phone_number,
				  patient_code: user.patient_code
				});
				//console.log(report);
				LogSync.prescResult(report);
				return report;
			}      
			//console.log(report);
			LogSync.prescResult(report);
			return report;
		} catch (ex) {
			LogSync.prescError(ex);
			return {result: false, message: ex.message}
		}
	},
	PrescriptionDrugs: async function (prescription_id, ticket_id, source = 'hong_duc') {
		try{
			//Load default 
			LIST_ENUM_USAGE = await GetDrugEnumUsage();
			LIST_UNIT = await GetDrugUnit();
			console.log("LIST_ENUM_USAGE", LIST_ENUM_USAGE);
			console.log("LIST_UNIT", LIST_UNIT);

			let body_req = {
				"prescription_id": prescription_id,
				"ticket_id": ticket_id
			}
			let results = await HisPacApi.requestHisPromise('/api/patients/getPrecriptionDetail', body_req, 'POST', false, source);

			if(!results){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
			}

			if (!results.success){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + results.error.message);
			}
			let drugs = results.data.drugs;
			let list_drug = [];
			for (var i = 0; i < drugs.length; i++) {
				let detail = drugs[i];
				let enum_usage = LIST_ENUM_USAGE.find(function(e) {return e.id == detail.enum_usage;});
				let enum_unit_import_sell = LIST_UNIT.find(function(e) {return e.id == detail.enum_unit_import_sell;});
				//---------- Pre data Drud Item -------
				let tmp_drug_data = {
					total_quantity: detail.quantity_num,
					unit: enum_unit_import_sell ? enum_unit_import_sell.name : "",
					usage: enum_usage ? enum_usage.vi_name : "",
					note: detail.note,
					other_use : null,
					"how_use" : {
						"night": {quantity: 0},
						"evening": {quantity: 0},
						"afternoon": {quantity: 0},
						"morning": {quantity: 0},
					},
					"drug" : {
						"drug_material_id" : detail.medicine_id,
						"proprietary_name" : detail.drug_name,
						"code" : "",
						"price" : detail.price,
						"original_name" : detail.original_names
					}
				}

				if(detail.noon) tmp_drug_data.how_use.night          = { quantity: detail.noon};
				if(detail.evening) tmp_drug_data.how_use.evening     = { quantity: detail.evening};
				if(detail.afternoon) tmp_drug_data.how_use.afternoon = { quantity: detail.afternoon};
				if(detail.morning) tmp_drug_data.how_use.morning     = { quantity: detail.morning}

				list_drug.push(tmp_drug_data);
				//----------------------------------
			}
			return list_drug;
		} catch (ex) {
			LogDebug.error(ex);
			throw new CustomError(ex);
		}
	},

}

async function UpdateResultPrescriptionsByPatient(patient_id){
	try{
		let results = await GetListPrescriptionData(patient_id);
		if(!results.result){
			throw new CustomError('ProblemData', 'en', results.message);
		}

		results = results.data;
		//Get Profile
        let profile  = await ProfileModel.Model.findOne({'his_profile.patient_code': patient_id}).select({_id: 1, user: 1});
        if(!profile) throw new CustomError('ProblemData', 'en', 'Không tìm thâý profile');
        let new_prescription_id = [];
        let exists_prescription_id = [];

		for (var i = 0; i < results.length; i++) {
			let result = results[i];
			let check = await PrescriptionModel.Model.findOne({
					patient: profile.user, 
					"his_prescription_meta.prescription_id": result.prescription_id
			});

			if(check){
				exists_prescription_id.push(result.prescription_id);
				continue;
			}

			//-------- Pre Data Prescripton ----
			let data_create = {
				// doctor: result.doctor_id,
				patient: profile.user,
				profile: profile._id,
				prescription:[],
				diagnose: result.diagnosis,
				total_credit: result.total_price,
				delivery_fee: 0,
				total: result.total_price,
				summary_note: result.note,
				icd10: [],
				status: result.hasPaidInvoice == 1 ? 5: 1,
				his_created_time: new Date(result.create_date),
				is_sync_by: "hong_duc",
				is_active: false,
				payment_type: 1, 
				hasPaidInvoice: result.hasPaidInvoice == 1 ? true: false
			}
			//----------------------------------
			
			if(result.primary_icd10_code != ""){
				data_create.icd10.push({
					"code" : result.primary_icd10_code,
					"description" : result.primary_icd10,
				});
			}

			if(result.second_icd10_code != ""){
				data_create.icd10.push({
					"code" : result.second_icd10_code,
					"description" : result.second_icd10,
				});
			}

			if(result.third_icd10_code != ""){
				data_create.icd10.push({
					"code" : result.third_icd10_code,
					"description" : result.third_icd10,
				});
			}

			if(result.fourth_icd10_code != ""){
				data_create.icd10.push({
					"code" : result.fourth_icd10_code,
					"description" : result.fourth_icd10,
				});
			}

			//Get Detail
			let details = await GetPrescriptionDetail(result.prescription_id, result.ticket_id);
			if(details.result){
				result['items'] = details.data;
				details = details.data.drugs;

				//Set his_prescription_meta
				console.log("result['items']");
				console.log(result['items']);

				data_create.his_prescription_meta = result;

				for (var i = 0; i < details.length; i++) {
					let detail = details[i];
					let enum_usage = LIST_ENUM_USAGE.find(function(e) {return e.id == detail.enum_usage;});
					let enum_unit_import_sell = LIST_UNIT.find(function(e) {return e.id == detail.enum_unit_import_sell;});
					//---------- Pre data Drud Item -------
					let tmp_drug_data = {
						total_quantity: detail.quantity_num,
						unit: enum_unit_import_sell ? enum_unit_import_sell.name : "",
						usage: enum_usage ? enum_usage.vi_name : "",
						note: detail.note,
						other_use : null,
						"how_use" : {
							"night": {quantity: 0},
							"evening": {quantity: 0},
							"afternoon": {quantity: 0},
							"morning": {quantity: 0},
						},
						"drug" : {
							"drug_material_id" : detail.medicine_id,
							"proprietary_name" : detail.drug_name,
							"code" : "",
							"price" : detail.price,
							"original_name" : detail.original_names
						}
					}

					if(detail.noon) tmp_drug_data.how_use.night          = { quantity: detail.noon};
					if(detail.evening) tmp_drug_data.how_use.evening     = { quantity: detail.evening};
					if(detail.afternoon) tmp_drug_data.how_use.afternoon = { quantity: detail.afternoon};
					if(detail.morning) tmp_drug_data.how_use.morning     = { quantity: detail.morning}

					data_create.prescription.push(tmp_drug_data);
					//----------------------------------
				}
			}
			new_prescription_id.push(result.prescription_id)
			PrescriptionModel.Model.create(data_create).then();
		}
		return { result: true, data: {new_prescription_id, exists_prescription_id}};
	}catch(ex){
		LogSync.prescError(ex);
		return {result: false, message: ex.message}
	}
}

async function GetDrugEnumUsage (){
	try{
		let key = "sync_his.prescription.list_usages";
		let list_usages = await RedisConnect.getValueFromKey(key);
		list_usages = JSON.parse(list_usages);

		if(!list_usages){
			list_usages = await new Promise((resolve, reject) => {
				MysqlConnect.Query("SELECT id, vi_name, en_name FROM oh_default_usages", [], function(err, result){
					if (err) {
						return reject(err);
						return;
					}
					if(result.length>0){
						return resolve( result);
					} else {
						return resolve( false);
					}
				});
			});
			RedisConnect.setValueFromKey(key, list_usages, 60*60*24*30);
		}
		return list_usages

	}catch(ex){
		return false;
	}
}

async function GetDrugUnit (){
	try{
		let key = "sync_his.prescription.list_unit";
		let list_unit = await RedisConnect.getValueFromKey(key);
		list_unit = JSON.parse(list_unit);

		if(!list_unit){
			list_unit = await new Promise((resolve, reject) => {
				MysqlConnect.Query("SELECT id, name FROM oh_item_units", [], function(err, result){
					if (err) {
						return reject(err);
						return;
					}
					if(result.length>0){
						return resolve( result);
					} else {
						return resolve( false);
					}
				});
			});
			RedisConnect.setValueFromKey(key, list_unit, 60*60*24*30);
		}
		return list_unit

	}catch(ex){
		LogSync.prescError(ex);
		return false;
	}
}

async function GetPrescriptionDetail (prescription_id, ticket_id){
	try{
		let body_req = {
			"prescription_id": prescription_id,
			"ticket_id": ticket_id
		}
		//let results = await HisPacApi.requestPacPromise('/api/patients/getPrecriptionDetail', body_req, 'POST');
		let results = mockupDataDetail();

		if (!results)
			throw new CustomError('ProblemData', 'en', 'Request pac fail.');

		if (!results.success)
			throw new CustomError('ProblemData', 'en', results.error.message);

		return {result: true, data: results.data};
	}catch(ex){
		console.log(ex);
		return {result: false, message: ex.message}
	}
}

function mockupDataDetail (){
	return {
		success: true,
		data: {
			"insurance": [],
			"drugs": [
				{
					"prescription_item_id": 43901704,
					"prescription_id": 43901703,
					"medicine_id": 4382307,
					"usage_title": 1,
					"usage_num": 0,
					"dosage": "",
					"time": 0,
					"quantity_num": 6,
					"quantity_title": 1,
					"note": "",
					"price": 0,
					"dosage_title": 1,
					"morning": "2",
					"noon": "2",
					"afternoon": "2",
					"evening": "",
					"paid": 0,
					"renumeration_price": 1800,
					"is_bhyt": 1,
					"bhyt_pay_percent": 50,
					"is_bhbl": 1,
					"bhbl_percent": 0,
					"insurance_company_id": 0,
					"bhbl_amount": 150000,
					"bhbl_must_buy_full": 0,
					"drug_name": "Acabrose tab 50mg",
					"original_names": "Acarbose",
					"enum_usage": 1,
					"enum_unit_import_sell": 1,
					"price_bv": 60000
				},
				{
					"prescription_item_id": 43901705,
					"prescription_id": 43901703,
					"medicine_id": 33043337,
					"usage_title": 1,
					"usage_num": 0,
					"dosage": "",
					"time": 0,
					"quantity_num": 3,
					"quantity_title": 1,
					"note": "",
					"price": 0,
					"dosage_title": 1,
					"morning": "1",
					"noon": "1",
					"afternoon": "1",
					"evening": "",
					"paid": 0,
					"renumeration_price": 0,
					"is_bhyt": 0,
					"bhyt_pay_percent": 100,
					"is_bhbl": 1,
					"bhbl_percent": 0,
					"insurance_company_id": 0,
					"bhbl_amount": 15000,
					"bhbl_must_buy_full": 0,
					"drug_name": "Bambec 10mg",
					"original_names": "Bambuterol",
					"enum_usage": 1,
					"enum_unit_import_sell": 1,
					"price_bv": 8700
				}
			]
		},
		error: {
			code: 200,
			message: "Success"
		}
	}
}

async function GetListPrescriptionData (patient_id){
	try{
		let results = {
			success: true,
			data: [
				{
					"medical_record_id": 43901563,
					"check_in_out_hospital_record_id": 0,
					"patient_id": 123456,
					"ticket_id": 43901562,
					"dst_invoice_id": 43901930,
					"invoice_code": "PDT1406408",
					"enum_customer_type": 1,
					"prescription_id": 43901703,
					"create_date": "2019-07-30T02:28:31.000Z",
					"doctor_name": "TS.BS Trần Thượng Phong",
					"signature_url": "",
					"patient_weight": 0,
					"patient_temp": 0,
					"patient_height": 0,
					"doctor_id": 2872885,
					"date": "2019-07-25",
					"insurance_price": 0,
					"note": "uong",
					"re_examine": "",
					"reexam_date": "0000-00-00 00:00:00",
					"diagnosis": "benh ta",
					"locked": 0,
					"processed": 1,
					"backup_medical_record_id": 0,
					"total_price": 378607.05,
					"input_date": "2019-07-24T18:55:38.000Z",
					"primary_icd10_code": "A00.1",
					"second_icd10_code": "",
					"third_icd10_code": "",
					"fourth_icd10_code": "",
					"prescription_type": 1,
					"e_invoice_status": 0,
					"e_invoice_id": null,
					"icd10": "A00.1",
					"code": null,
					"primary_icd10": "A00.1-Bệnh tả do Vibrio cholerae 01, typ sinh học eltor",
					"second_icd10": null,
					"third_icd10": null,
					"fourth_icd10": null
				},
				{
					"medical_record_id": 43899407,
					"check_in_out_hospital_record_id": 0,
					"patient_id": 123456,
					"ticket_id": 43899409,
					"dst_invoice_id": 43899143,
					"invoice_code": "PDT1406182",
					"enum_customer_type": 1,
					"prescription_id": 43889606,
					"create_date": "2019-07-09T02:33:53.000Z",
					"doctor_name": "Bs. Nguyễn Thị Châu Giang",
					"signature_url": "giangnguyen_1541410682016.jpg",
					"patient_weight": 0,
					"patient_temp": 0,
					"patient_height": 0,
					"doctor_id": 1113763,
					"date": "2019-07-09",
					"insurance_price": 0,
					"note": "",
					"re_examine": "Thứ Sáu 19/07/2019",
					"reexam_date": "2019-07-18T17:00:00.000Z",
					"diagnosis": "cảm cúm do đi mưa",
					"locked": 0,
					"processed": 1,
					"backup_medical_record_id": 0,
					"total_price": 105081.3,
					"input_date": "2019-07-08T19:19:51.000Z",
					"primary_icd10_code": "K21",
					"second_icd10_code": "",
					"third_icd10_code": "",
					"fourth_icd10_code": "",
					"prescription_type": 1,
					"e_invoice_status": 0,
					"e_invoice_id": null,
					"icd10": "K21",
					"code": null,
					"primary_icd10": "K21-Bệnh trào ngược dạ dày-thực quản",
					"second_icd10": null,
					"third_icd10": null,
					"fourth_icd10": null
				}
			],
			error: {
				code: 200,
				message: "Success"
			}
		}
		// return {result: true, data: results.data};

		let path = "/api/patients/getListPrescriptionOutpatient/" + patient_id;
		//let results =  await HisPacApi.requestPacPromise(path, {}, 'GET');

		if (!results)
			throw new CustomError('ProblemData', 'en', 'Request pac fail.');

		if (!results.success)
			throw new CustomError('ProblemData', 'en', results.error.message);

		if (results.data && results.data.length  == 0){
			throw new CustomError('ProblemData', 'en', 'Danh sách rỗng');
		}

		return {result: true, data: results.data};
	}catch(ex){
		LogSync.prescError(ex);
		return {result: false, message: ex.message}
	}

	
}