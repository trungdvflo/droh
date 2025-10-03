const Config              = require("../../../config/config.json");
const LogDebug            = require('../../../helper/log_debug');
const CustomError         = require('../../../helper/custom_error');
const Helper              = require("../../../helper/helper");
const moment              = require("moment");
const PrescriptionService = require('./prescription.service');
const PrescriptionModel   = require('./prescription.model');
const HisPacApi           = require('./../sync_his.api');
const Constant            = require("../../../contants");
module.exports = {
	SyncPrescription: async (req, res, next) => {
		try{
			let {from, to} = req.body.one_health_msg;
			if(!from || !to){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}

			let result = await PrescriptionService.SyncPrescriptionsFromHis(from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	List: (req, res, next) => {
		try{
			var options = req.query || {};
			let condition = {};

			if(!options.source || !options.profile){
				throw new CustomError('ProblemData', 'en', 'Format invalid');
			}

			//condition.is_sync_by = options.source;
			condition.profile    = options.profile;
			//condition.is_active = {$ne: false}

            if (options.from) {
                var date = options.from;
                if (options.from.length <= 10) {
                    date = moment(options.from, "DD/MM/YYYY");
                }
                date = new Date(date);
                if (!condition["$and"])
                    condition["$and"] = [];
                condition["$and"].push({
                    his_created_time: { $gte: date }
                })
            }

            if (options.to) {
                var date = options.to;
                if (options.to.length <= 10) {
                    date = moment(options.to, "DD/MM/YYYY");
                }

                var date = moment(date).add(1, 'days');
                date = new Date(date);
                if (!condition["$and"])
                    condition["$and"] = [];
                condition["$and"].push({
                    his_created_time: { $lte: date }
                })
            }
            
			PrescriptionModel.GetAll(condition, function(err, result) {
		        if (err) {
		          return Helper.exceptionHandler(res, err);
		        }

		        Helper.ResponseFormat(res, true, result);
		     }, options);

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetListByTicket: async (req, res, next) => {
		try{
			var params = req.params || {};
            var query = req.query || {}
            if (!query.ticket_id || !query.patient_code)
                throw new CustomError('ProblemData', 'en', 'Format invalid');

            if(query.is_debug == 1 && Constant.ENV != "prod"){
            	let data_demo = GetListByTicketMockup();
		        return Helper.ResponseFormat(res, true, [data_demo, data_demo]);
            }

            var source = query.source ? query.source : 'hong_duc';

            //Get Patient Info
			let path = "/api/patient_info/find4regist"
			let patient = await HisPacApi.requestHisPromiseNoLogin(path, { "patient_code": query.patient_code}, 'POST', false, source);

			if(!patient){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
			}

			if (!patient.success){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error.message);
			}

			if (!patient.success || patient.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error ? patient.error.message : "");
			}

			patient = patient.data[0];

			console.log("patient HIS ====");
			console.log(patient);
			if(!patient){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy bệnh nhân này bên hệ thống HIS");
			}

			path = "/api/patients/getListPrescriptionOutpatient/" + patient.person_id;
			let results = await HisPacApi.requestHisPromise(path, {}, 'GET', false, source);
			//let results = getListInvoiceByPatientMockup();

			if(!results){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
			}

			if (!results.success || results.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + results.error ? results.error.message : "");
			}

			let prescriptions = results.data.filter(item => parseInt(item.ticket_id) == query.ticket_id);
				
			let list_prescription = [];
			for (var i = 0; i < prescriptions.length; i++) {
				let drugs = await PrescriptionService.PrescriptionDrugs(prescriptions[i].prescription_id, prescriptions[i].ticket_id, source);
				let prescription = {
					prescription_id: prescriptions[i].prescription_id,
					create_date: prescriptions[i].create_date,
					doctor_name: prescriptions[i].doctor_name,
					diagnosis: prescriptions[i].diagnosis,
					note: prescriptions[i].note,
					total_price: prescriptions[i].total_price,
					primary_icd10_code: prescriptions[i].primary_icd10_code,
					second_icd10_code: prescriptions[i].second_icd10_code,
		            third_icd10_code: prescriptions[i].third_icd10_code,
		            fourth_icd10_code: prescriptions[i].fourth_icd10_code,
		            primary_icd10: prescriptions[i].primary_icd10,
		            second_icd10: prescriptions[i].second_icd10,
		            third_icd10: prescriptions[i].third_icd10,
		            fourth_icd10:  prescriptions[i].fourth_icd10,
		            drugs: drugs
				}
				if(prescriptions[i].processed == 1)
					list_prescription.push(prescription);
			   // {
			   //          "medical_record_id": 43901563,
			   //          "check_in_out_hospital_record_id": 0,
			   //          "patient_id": 123456,
			   //          "ticket_id": 43901562,
			   //          "dst_invoice_id": 43901930,
			   //          "invoice_code": "PDT1406408",
			   //          "enum_customer_type": 1,
			   //          "prescription_id": 43901703,
			   //          "create_date": "2019-07-30T02:28:31.000Z",
			   //          "doctor_name": "TS.BS Trần Thượng Phong",
			   //          "signature_url": "",
			   //          "patient_weight": 0,
			   //          "patient_temp": 0,
			   //          "patient_height": 0,
			   //          "doctor_id": 2872885,
			   //          "date": "2019-07-25",
			   //          "insurance_price": 0,
			   //          "note": "uong",
			   //          "re_examine": "",
			   //          "reexam_date": "0000-00-00 00:00:00",
			   //          "diagnosis": "benh ta",
			   //          "locked": 0,
			   //          "processed": 1,
			   //          "backup_medical_record_id": 0,
			   //          "total_price": 378607.05,
			   //          "input_date": "2019-07-24T18:55:38.000Z",
			   //          "primary_icd10_code": "A00.1",
			   //          "second_icd10_code": "",
			   //          "third_icd10_code": "",
			   //          "fourth_icd10_code": "",
			   //          "prescription_type": 1,
			   //          "e_invoice_status": 0,
			   //          "e_invoice_id": null,
			   //          "icd10": "A00.1",
			   //          "code": null,
			   //          "primary_icd10": "A00.1-Bệnh tả do Vibrio cholerae 01, typ sinh học eltor",
			   //          "second_icd10": null,
			   //          "third_icd10": null,
			   //          "fourth_icd10": null
			   //      }
				
			}

			return Helper.ResponseFormat(res, true, list_prescription);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	GetListByPatient: async (req, res, next) => {
		try{
			var params = req.params || {};
            var query = req.query || {}
            if (!query.patient_code)
                throw new CustomError('ProblemData', 'en', 'Format invalid');

            if(query.is_debug == 1 && Constant.ENV != "prod"){
            	let data_demo = GetListByTicketMockup();
		        return Helper.ResponseFormat(res, true, [data_demo, data_demo]);
            }

            //Get Patient Info
			let path = "/api/patient_info/find4regist"
			let patient = await HisPacApi.requestHisPromiseNoLogin(path, { "patient_code": query.patient_code}, 'POST');

			if(!patient){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
			}

			if (!patient.success){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error.message);
			}

			if (!patient.success || patient.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error ? patient.error.message : "");
			}

			patient = patient.data[0];

			console.log("patient HIS ====");
			console.log(patient);
			if(!patient){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy bệnh nhân này bên hệ thống HIS");
			}

			path = "/api/patients/getListPrescriptionOutpatient/" + patient.person_id;
			let results = await HisPacApi.requestHisPromise(path, {}, 'GET');
			//let results = getListInvoiceByPatientMockup();

			if(!results){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
			}

			if (!results.success || results.success == "false"){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + results.error ? results.error.message : "");
			}

			let prescriptions = results.data;
				
			let list_prescription = [];
			for (var i = 0; i < prescriptions.length; i++) {
				let drugs = await PrescriptionService.PrescriptionDrugs(prescriptions[i].prescription_id, prescriptions[i].ticket_id);
				let prescription = {
					prescription_id: prescriptions[i].prescription_id,
					create_date: prescriptions[i].create_date,
					doctor_name: prescriptions[i].doctor_name,
					diagnosis: prescriptions[i].diagnosis,
					note: prescriptions[i].note,
					total_price: prescriptions[i].total_price,
					primary_icd10_code: prescriptions[i].primary_icd10_code,
					second_icd10_code: prescriptions[i].second_icd10_code,
		            third_icd10_code: prescriptions[i].third_icd10_code,
		            fourth_icd10_code: prescriptions[i].fourth_icd10_code,
		            primary_icd10: prescriptions[i].primary_icd10,
		            second_icd10: prescriptions[i].second_icd10,
		            third_icd10: prescriptions[i].third_icd10,
		            fourth_icd10:  prescriptions[i].fourth_icd10,
		            drugs: drugs
				}
				if(prescriptions[i].processed == 1)
					list_prescription.push(prescription);
			   // {
			   //          "medical_record_id": 43901563,
			   //          "check_in_out_hospital_record_id": 0,
			   //          "patient_id": 123456,
			   //          "ticket_id": 43901562,
			   //          "dst_invoice_id": 43901930,
			   //          "invoice_code": "PDT1406408",
			   //          "enum_customer_type": 1,
			   //          "prescription_id": 43901703,
			   //          "create_date": "2019-07-30T02:28:31.000Z",
			   //          "doctor_name": "TS.BS Trần Thượng Phong",
			   //          "signature_url": "",
			   //          "patient_weight": 0,
			   //          "patient_temp": 0,
			   //          "patient_height": 0,
			   //          "doctor_id": 2872885,
			   //          "date": "2019-07-25",
			   //          "insurance_price": 0,
			   //          "note": "uong",
			   //          "re_examine": "",
			   //          "reexam_date": "0000-00-00 00:00:00",
			   //          "diagnosis": "benh ta",
			   //          "locked": 0,
			   //          "processed": 1,
			   //          "backup_medical_record_id": 0,
			   //          "total_price": 378607.05,
			   //          "input_date": "2019-07-24T18:55:38.000Z",
			   //          "primary_icd10_code": "A00.1",
			   //          "second_icd10_code": "",
			   //          "third_icd10_code": "",
			   //          "fourth_icd10_code": "",
			   //          "prescription_type": 1,
			   //          "e_invoice_status": 0,
			   //          "e_invoice_id": null,
			   //          "icd10": "A00.1",
			   //          "code": null,
			   //          "primary_icd10": "A00.1-Bệnh tả do Vibrio cholerae 01, typ sinh học eltor",
			   //          "second_icd10": null,
			   //          "third_icd10": null,
			   //          "fourth_icd10": null
			   //      }
				
			}

			return Helper.ResponseFormat(res, true, list_prescription);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}

function GetListByTicketMockup(){
	let demo = {
        "prescription_id": 43901703,
        "create_date": "2019-07-30T02:28:31.000Z",
        "doctor_name": "TS.BS Trần Thượng Phong",
        "diagnosis": "benh ta",
        "total_price": 378607.05,
        "primary_icd10_code": "A00.1",
        "second_icd10_code": "",
        "third_icd10_code": "",
        "fourth_icd10_code": "",
        "primary_icd10": "A00.1-Bệnh tả do Vibrio cholerae 01, typ sinh học eltor",
        "second_icd10": null,
        "third_icd10": null,
        "fourth_icd10": null,
        "drugs": [
            {
                "total_quantity": 6,
                "unit": "Viên",
                "usage": "Uống",
                "note": "",
                "other_use": null,
                "how_use": {
                    "night": {
                        "quantity": "2"
                    },
                    "evening": {
                        "quantity": 0
                    },
                    "afternoon": {
                        "quantity": "2"
                    },
                    "morning": {
                        "quantity": "2"
                    }
                },
                "drug": {
                    "drug_material_id": 4382307,
                    "proprietary_name": "Acabrose tab 50mg",
                    "code": "",
                    "price": 0,
                    "original_name": "Acarbose"
                }
            },
            {
                "total_quantity": 3,
                "unit": "Viên",
                "usage": "Uống",
                "note": "",
                "other_use": null,
                "how_use": {
                    "night": {
                        "quantity": "1"
                    },
                    "evening": {
                        "quantity": 0
                    },
                    "afternoon": {
                        "quantity": "1"
                    },
                    "morning": {
                        "quantity": "1"
                    }
                },
                "drug": {
                    "drug_material_id": 33043337,
                    "proprietary_name": "Bambec 10mg",
                    "code": "",
                    "price": 0,
                    "original_name": "Bambuterol"
                }
            }
        ]
    }
    return demo;
}







