const Config              = require("../../../config/config.json");
const LogDebug            = require('../../../helper/log_debug');
const LogSync             = require('../../../helper/log_sync');
const CustomError         = require('../../../helper/custom_error');
const Helper              = require("../../../helper/helper");
const moment              = require("moment");
const HisPacApi           = require('./../sync_his.api');
const ProfileModel        = require('./../../../models/profile');
const MysqlConnect        = require('./../../../helper/mysql_connection');
const RedisConnect        = require('../../../helper/redis_connect');
const FIND_LAST_EXAM_USER = '/api/patient_info/find4sync';
const InvoiceModel        = require('./../../../models/invoice');

var LIST_ENUM_USAGE = [];
var LIST_UNIT = [];
module.exports = {
	/**
	  * Please remove first "return report" if release
	  **/

	SyncNgoaitru: async function (last_exam_start, last_exam_end) {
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

			let report = [];
			for (var i = 0; i < listUsers.length; i++) {
				let user = listUsers[i];
				console.log("---------- User: "+user.name+ " - Phone:" +user.phone_number+ " -PatientCode: "+user.patient_code);
				//let result = await UpdateResultPrescriptionsByPatient(3808466);
				let result = await UpdateResultInvoiceNgoaiTru(user.patient_code);
				console.log("//-------- END -------");

				report.push({
				  result: result,
				  name: user.name,
				  phone: user.phone_number,
				  patient_code: user.patient_code
				});
				//console.log(report);
				LogSync.invoiceResult(report);
				return report;
			}      
			//console.log(report);
			LogSync.invoiceResult(report);
			return report;
		} catch (ex) {
			LogSync.invoiceError(ex);
			return {result: false, message: ex.message}
		}
	}

}

async function UpdateResultInvoiceNgoaiTru(patient_id){
	try{
		let results = await GetListInvoiceNgoaiTruData(patient_id);
		if(!results.result){
			throw new CustomError('ProblemData', 'en', results.message);
		}
		results = results.data.invoices;
		//Get Profile
        let profile  = await ProfileModel.Model.findOne({'his_profile.patient_code': patient_id}).select({_id: 1, user: 1});
        if(!profile) throw new CustomError('ProblemData', 'en', 'Không tìm thâý profile');
		let new_pay_receipt_id   = [];
		let exits_pay_receipt_id = [];
		let ignore_pay_receipt_id = [];

		let list_ignore_cashier  = ["drohcashier"];

        for (var i = 0; i < results.length; i++) {
			let result = results[i];
			let check = await InvoiceModel.Model.findOne({
					user: profile.user, 
					"his_meta_sync.pay_receipt_id": result.pay_receipt_id
			});
			
			if(check){
				exits_pay_receipt_id.push(result.pay_receipt_id);
				continue;
			}

			if(list_ignore_cashier.includes(result.cashier_id)){
				ignore_pay_receipt_id.push(result.pay_receipt_id);
				continue;
			}

			//-------- Pre Data ----
			let data_create = {
				creator: profile.user,
				user: profile.user,
				cashType:"out",
				invoiceType: "his_sync_ngoaitru",
				hospital_source:"hong_duc",
				amount_paid: result.amount,
				payment: "postpaid", //prepay, postpaid
				discountCredit: 0, 
				discountMoney: 0,
				totalMoney: result.amount,
				originMoney: result.amount,
				totalCredit: result.amount,
				originCredit: result.amount,
				status: "paid",
				his_created_time: new Date(result.created_time),
				is_sync_by: "hong_duc",
				is_active: false,
				his_meta_sync:result
			}
			//----------------------------------
			new_pay_receipt_id.push(result.pay_receipt_id);

			await InvoiceModel.Model.create(data_create);
		}

		return {result: true, data: {new_pay_receipt_id, exits_pay_receipt_id, ignore_pay_receipt_id}};

	}catch(ex){
		LogSync.invoiceError(ex);
		return {result: false, message: ex.message}
	}
}

async function GetListInvoiceNgoaiTruData (patient_id){
	try{
		let results = 	{
			success: true,
			data: {
				"invoices": [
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
			},
			error: {
				code: 200,
				message: "Success"
			}
		}
		// return {result: true, data: results.data};

		let path = "api/patient_info/getInvoices_outpatient";
		//let results =  await HisPacApi.requestPacPromise(path, {patient_id}, 'POST');

		if (!results)
			throw new CustomError('ProblemData', 'en', 'Request pac fail.');

		if (!results.success)
			throw new CustomError('ProblemData', 'en', results.error.message);

		if (results.data && results.data.length  == 0){
			throw new CustomError('ProblemData', 'en', 'Danh sách rỗng');
		}

		return {result: true, data: results.data};
	}catch(ex){
		LogSync.invoiceError(ex);
		return {result: false, message: ex.message}
	}

	
}