var AppConst = require('../../contants');
var ScheduleConst = require('../schedule.const')
var SourceService = require('../source/source.service');
var ExamAreaModel = require('../exam_area/exam_area.model');
var hisExam = require('../his_exam/his_exam.model')
var Helper = require('../../helper/helper')
var UngBuouApi = require('./ungbuou.api')
var moment = require('moment')
const doctorUBTest  = [
	{
		_id : 1,
		name : "Phạm Phú"
	},
	{
		_id : 2,
		name : "Trần Mạnh Khang"
	}
]

module.exports = {
    FindDoctorId : async function(sourceKey,doctorId) {
        try{
            var sources = await SourceService.List();
            var source = sources.filter(item => item.key == sourceKey);
            var doctor = null;
            // Ext 
            console.log("source == ",source);
			var doctors = await FindDoctorId(source[0].key, "",doctorId);
            if (doctors && doctors.length > 0){
                doctors.forEach(item => {
                    if (item._id == doctorId)
                        doctor = { _id : item._id , name : item.name   };
                })
            }

			console.log("doctor ",doctor);
            return doctor;
        }catch(ex){
            console.error(ex);
            return false;
        }
    },
    FindDoctor : FindDoctor,
    hisFindDoctor : hisFindDoctor
}

async function FindDoctor(source, name,doctorId,examAreaId,appointDate) {
	try{
		var doctors = [];
		switch (source) {
			case 'hong_duc':
			var serviceCode = null;
				if (examAreaId){
					var examHis = await ExamAreaModel.findOne({_id : examAreaId});
					serviceCode = examHis ? examHis.hong_duc : null;
					var service = await hisExam.findOne({ code  : serviceCode  })
				}
					
				//var result = await hisFindDoctor(name,doctorId,serviceCode);
				var result = await hisFindDoctorV2(appointDate,name,doctorId,serviceCode,service.service_id);
				//console.log("result.success  ",result.success )
				if (result && result.success && result.data)
					result.data.forEach(item => {
						if (item.enable && item.disabled != 1 && item.locked != 1)
							doctors.push({
								_id : item.person_id,
								name : item.name
							})
					});
				break;
			case 'ung_buou':
					if (doctorId){
						console.log("doctorId ",doctorId);
						var doctor = await SearchListDoctor({ doctor_id : doctorId })
						// var doctor = doctorUBTest.filter(item => item.id == doctorId )
						// if (doctor.length > 0)
						console.log("doctor ",doctor)
						if (doctor.length > 0)
							doctors  = [ {
								_id : doctorId,
								name : doctor[0].TenBacSi
							}]
						else
							doctors  = [ {
								_id : doctorId,
								name : ""
							}]
					}else{
						//doctors = doctorUBTest
						doctors = await UngBuouApi.GetAllDoctor();
						doctors = formatUBDoctors(doctors);
					}
				break;
			case 'drkhoa':
			var serviceCode = null;
				if (examAreaId){
					var examHis = await ExamAreaModel.findOne({_id : examAreaId});
					serviceCode = examHis ? examHis.hong_duc : null;
					var service = await hisExam.findOne({ code  : serviceCode  })
				}
					
				//var result = await drKhoaFindDoctor(name,doctorId,serviceCode);
				var result = await drKhoaFindDoctorV2(appointDate,name,doctorId,serviceCode,service.service_id);
		//		console.log("result.success  ",result.success )
				if (result && result.success && result.data)
					result.data.forEach(item => {
						if (item.enable && item.disabled != 1 && item.locked != 1)
							doctors.push({
								_id : item.person_id,
								name : item.name
							})
					});
				break;
		}

		console.log("doctors",doctors);
		return doctors;
	}catch(ex){
		console.log(ex);
	}
}


async function FindDoctorId(source, name,doctorId,examAreaId,appointDate) {
	try{
		var doctors = [];
		switch (source) {
			case 'hong_duc':
			var serviceCode = null;
				if (examAreaId){
					var examHis = await ExamAreaModel.findOne({_id : examAreaId});
					serviceCode = examHis ? examHis.hong_duc : null;
					var service = await hisExam.findOne({ code  : serviceCode  })
				}
					
				var result = await hisFindDoctor(name,doctorId,serviceCode);
				//console.log("result.success  ",result.success )
				if (result && result.success && result.data)
					result.data.forEach(item => {
						if (item.enable && item.disabled != 1 && item.locked != 1)
							doctors.push({
								_id : item.person_id,
								name : item.name
							})
					});
				break;
			case 'ung_buou':
					if (doctorId){
						console.log("doctorId ",doctorId);
						var doctor = await SearchListDoctor({ doctor_id : doctorId })
						// var doctor = doctorUBTest.filter(item => item.id == doctorId )
						// if (doctor.length > 0)
						console.log("doctor ",doctor)
						if (doctor.length > 0)
							doctors  = [ {
								_id : doctorId,
								name : doctor[0].TenBacSi
							}]
						else
							doctors  = [ {
								_id : doctorId,
								name : ""
							}]
					}else{
						//doctors = doctorUBTest
						doctors = await UngBuouApi.GetAllDoctor();
						doctors = formatUBDoctors(doctors);
					}
				break;
			case 'drkhoa':
			var serviceCode = null;
				if (examAreaId){
					var examHis = await ExamAreaModel.findOne({_id : examAreaId});
					serviceCode = examHis ? examHis.hong_duc : null;
					var service = await hisExam.findOne({ code  : serviceCode  })
				}
					
				var result = await drKhoaFindDoctor(name,doctorId,serviceCode);
				//var result = await drKhoaFindDoctorV2(appointDate,name,doctorId,serviceCode,service.service_id);
		//		console.log("result.success  ",result.success )
				if (result && result.success && result.data)
					result.data.forEach(item => {
						if (item.enable && item.disabled != 1 && item.locked != 1)
							doctors.push({
								_id : item.person_id,
								name : item.name
							})
					});
				break;
		}

		console.log("doctors",doctors);
		return doctors;
	}catch(ex){
		console.log(ex);
	}
}

function formatUBDoctors(doctors){
	var groups = {};
	for (let i = 0; i < doctors.length; i++) {
		let doctor = doctors[i];
			doctor.NgayKham = moment(new Date(doctor.NgayKham)).format("DD/MM/YYYY").toString();

		//----- check full stt ------
		if(doctor.SoLuongKham <= doctor.SoLuongDaKham){
			continue;
		}

		let groupName = doctor.BacSi_Id;
		var today = moment().format('DD/MM/YYYY')
		if (doctor.NgayKham == today){
			console.log("This is today")
			var currentTime = parseInt(moment().format('HH'))
			if (currentTime > 12 && doctor.BuoiKham == 1) continue;
			if (currentTime > 16 && doctor.BuoiKham == 1) continue;
		}

		if (!groups[groupName]) {
			groups[groupName] = {
				name: doctor.TenBacSi,
				schedule:[{
			    	date: doctor.NgayKham,
			    	shift: [doctor.BuoiKham],
			    	exam_type: doctor.LoaiDichVu
			    }]
			};
		}else{
			for (let j = 0; j < groups[groupName]['schedule'].length; j++) {
				let schedule = groups[groupName]['schedule'][j];
				if(schedule.date == doctor.NgayKham){
					let check = schedule.shift.filter(shift => shift == doctor.BuoiKham);
					if(check.length == 0){
						groups[groupName]['schedule'][j].shift.push(doctor.BuoiKham);
					}
				}else{
					let check = groups[groupName]['schedule'].filter(s => s.date == doctor.NgayKham);
					if(check.length > 0) continue;

					groups[groupName]['schedule'].push({
				    	date: doctor.NgayKham,
				    	shift: [doctor.BuoiKham],
				    	exam_type: doctor.LoaiDichVu
				    });
				}
			}
		}
	}
	doctors = [];
	for (let groupName in groups) {
	  doctors.push({
	  		_id: groupName, 
	  		name: groups[groupName].name, 
	  		schedule: groups[groupName].schedule
	  	});
	}
	return doctors;
}
// function find doctor 
// param name : search text name
async function hisFindDoctor(name,doctorId,serviceCode) {
	var body = {
		doctor_name: name || "",// full name
	}

	if (doctorId)
		body = {
			doctor_id: doctorId,
		}

	if (serviceCode)
		body.service_code = serviceCode

	var route = AppConst.HIS_DOCTOR_FIND;
	var server = AppConst.HIS_DEV;
	if (AppConst.ENV != 'dev')
		server = AppConst.HIS_LIVE;

	var headers = {
		'Authorization': 'Basic ' + AppConst.HIS_AUTH,
		'appKey': AppConst.HIS_TOKEN,
		'content-Type': 'application/json',
	}

	var resp = await Helper.RequestPromise({
		url: server + route,
		headers: headers,
		method: "POST",
		body: body,
		json: true
	})


	// var resp = {
	// 	success: true,
	// 	data: [
	// 		{
	//			"locked": 0,	// 0, 1   // 1 dang khoa
	//			"percentage": 1,// 1-100  // ty le phan luong
	// 			"person_id": 38930011,
	// 			"name": "TS.BS Nguy?n Minh H?ng",
	// 			"employee_code": "SHDKJF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "truong khoa xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-06-25T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 37420285,
	// 			"name": "TS. BS Nguy?n Minh H?ng",
	// 			"employee_code": "SFHDSF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "Tr??ng Khoa Xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-04-09T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 27964232,
	// 			"name": "BS. V? ??ng H?ng",
	// 			"employee_code": "N00100",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1148879,
	// 			"diploma_id": 0,
	// 			"contract_type": "outside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2015-10-19T17:00:00.000Z",
	// 			"notes": "",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2016-09-23T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		}
	// 	],
	// 	error: {
	// 		code: 200,
	// 		message: "Success"
	// 	}

	// }

	
	if (serviceCode && serviceCode.trim() != "" && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if (item.code){
				if(item.code.trim().toUpperCase() == serviceCode.trim().toUpperCase())
					return true;
			}

			return false;
		})
	}

	if (doctorId && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if(item.person_id == doctorId)
				return true;
		
			return false;
		})

	}


	return resp;
}
// // param name : search text name
async function drKhoaFindDoctor(name,doctorId,serviceCode) {
	var body = {
		doctor_name: name || "",// full name
	}

	if (doctorId)
		body = {
			doctor_id: doctorId,
		}

	if (serviceCode)
		body.service_code = serviceCode

	var route = AppConst.HIS_DOCTOR_FIND;
	var server = AppConst.DRKHOA_DEV;
	if (AppConst.ENV != 'dev')
		server = AppConst.DRKHOA_LIVE;

	var headers = {
		'Authorization': 'Basic ' + AppConst.DRKHOA_AUTH,
		'appKey': AppConst.DRKHOA_TOKEN,
		'content-Type': 'application/json',
	}

	var resp = await Helper.RequestPromise({
		url: server + route,
		headers: headers,
		method: "POST",
		body: body,
		json: true
	})


	// var resp = {
	// 	success: true,
	// 	data: [
	// 		{
	//			"locked": 0,	// 0, 1   // 1 dang khoa
	//			"percentage": 1,// 1-100  // ty le phan luong
	// 			"person_id": 38930011,
	// 			"name": "TS.BS Nguy?n Minh H?ng",
	// 			"employee_code": "SHDKJF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "truong khoa xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-06-25T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 37420285,
	// 			"name": "TS. BS Nguy?n Minh H?ng",
	// 			"employee_code": "SFHDSF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "Tr??ng Khoa Xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-04-09T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 27964232,
	// 			"name": "BS. V? ??ng H?ng",
	// 			"employee_code": "N00100",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1148879,
	// 			"diploma_id": 0,
	// 			"contract_type": "outside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2015-10-19T17:00:00.000Z",
	// 			"notes": "",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2016-09-23T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		}
	// 	],
	// 	error: {
	// 		code: 200,
	// 		message: "Success"
	// 	}

	// }

	
	if (serviceCode && serviceCode.trim() != "" && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if (item.code){
				if(item.code.trim().toUpperCase() == serviceCode.trim().toUpperCase())
					return true;
			}

			return false;
		})
	}

	if (doctorId && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if(item.person_id == doctorId)
				return true;
		
			return false;
		})

	}


	return resp;
}

async function drKhoaFindDoctorV2(date,name,doctorId,serviceCode,serviceId) {
	var body = {
		doctor_name: name || "",// full name
	}

	body = {
		plan_date : moment(date).format('YYYY-MM-DD')
	}

	if (doctorId)
		body.doctor_id = doctorId

	if (serviceCode){
		body.service_code = serviceCode
	}

	if (serviceId){
		body.service_id = serviceId
	}
		

	var route = AppConst.HIS_DOCTOR_PLAN;
	var server = AppConst.DRKHOA_DEV;
	if (AppConst.ENV != 'dev')
		server = AppConst.DRKHOA_LIVE;

	var headers = {
		'Authorization': 'Basic ' + AppConst.DRKHOA_AUTH,
		'appKey': AppConst.DRKHOA_TOKEN,
		'content-Type': 'application/json',
	}

	var resp = await Helper.RequestPromise({
		url: server + route,
		headers: headers,
		method: "POST",
		body: body,
		json: true
	})


	// var resp = {
	// 	success: true,
	// 	data: [
	// 		{
	//			"locked": 0,	// 0, 1   // 1 dang khoa
	//			"percentage": 1,// 1-100  // ty le phan luong
	// 			"person_id": 38930011,
	// 			"name": "TS.BS Nguy?n Minh H?ng",
	// 			"employee_code": "SHDKJF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "truong khoa xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-06-25T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 37420285,
	// 			"name": "TS. BS Nguy?n Minh H?ng",
	// 			"employee_code": "SFHDSF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "Tr??ng Khoa Xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-04-09T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 27964232,
	// 			"name": "BS. V? ??ng H?ng",
	// 			"employee_code": "N00100",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1148879,
	// 			"diploma_id": 0,
	// 			"contract_type": "outside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2015-10-19T17:00:00.000Z",
	// 			"notes": "",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2016-09-23T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		}
	// 	],
	// 	error: {
	// 		code: 200,
	// 		message: "Success"
	// 	}

	// }

	
	// if (serviceCode && serviceCode.trim() != "" && resp && resp.success && resp.data && resp.data.length > 0){
	// 	resp.data = resp.data.filter(item => {
	// 		if (item.code){
	// 			if(item.code.trim().toUpperCase() == serviceCode.trim().toUpperCase())
	// 				return true;
	// 		}

	// 		return false;
	// 	})
	// }

	if (doctorId && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if(item.person_id == doctorId)
				return true;
		
			return false;
		})

	}


	return resp;
}


// param name : search text name
async function hisFindDoctorV2(date,name,doctorId,serviceCode,serviceId) {
	var body = {
		doctor_name: name || "",// full name
	}

	body = {
		plan_date : moment(date).format('YYYY-MM-DD')
	}

	if (doctorId)
		body.doctor_id = doctorId

	if (serviceCode){
		body.service_code = serviceCode
	}

	if (serviceId){
		body.service_id = serviceId
	}
		

	var route = AppConst.HIS_DOCTOR_PLAN;
	var server = AppConst.HIS_DEV;
	if (AppConst.ENV != 'dev')
		server = AppConst.HIS_LIVE;

	var headers = {
		'Authorization': 'Basic ' + AppConst.HIS_AUTH,
		'appKey': AppConst.HIS_TOKEN,
		'content-Type': 'application/json',
	}

	var resp = await Helper.RequestPromise({
		url: server + route,
		headers: headers,
		method: "POST",
		body: body,
		json: true
	})


	// var resp = {
	// 	success: true,
	// 	data: [
	// 		{
	//			"locked": 0,	// 0, 1   // 1 dang khoa
	//			"percentage": 1,// 1-100  // ty le phan luong
	// 			"person_id": 38930011,
	// 			"name": "TS.BS Nguy?n Minh H?ng",
	// 			"employee_code": "SHDKJF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "truong khoa xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-06-25T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 37420285,
	// 			"name": "TS. BS Nguy?n Minh H?ng",
	// 			"employee_code": "SFHDSF",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1576278,
	// 			"diploma_id": 0,
	// 			"contract_type": "inside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2030-11-01T17:00:00.000Z",
	// 			"notes": "Tr??ng Khoa Xn",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2017-04-09T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		},
	// 		{
	// 			"person_id": 27964232,
	// 			"name": "BS. V? ??ng H?ng",
	// 			"employee_code": "N00100",
	// 			"alias": "",
	// 			"address": "",
	// 			"employee_type_id": 1,
	// 			"enable": 1,
	// 			"department_id": 1148879,
	// 			"diploma_id": 0,
	// 			"contract_type": "outside_fund",
	// 			"mapped": "yes",
	// 			"email": "",
	// 			"phone_number": "",
	// 			"gender": "male",
	// 			"date_of_birth": "2015-10-19T17:00:00.000Z",
	// 			"notes": "",
	// 			"room_id": 0,
	// 			"title": 0,
	// 			"create_date": "2016-09-23T17:00:00.000Z",
	// 			"employee_status": 0,
	// 			"ma_so_cc_hanh_nghe": ""
	// 		}
	// 	],
	// 	error: {
	// 		code: 200,
	// 		message: "Success"
	// 	}

	// }

	
	// if (serviceCode && serviceCode.trim() != "" && resp && resp.success && resp.data && resp.data.length > 0){
	// 	resp.data = resp.data.filter(item => {
	// 		if (item.code){
	// 			if(item.code.trim().toUpperCase() == serviceCode.trim().toUpperCase())
	// 				return true;
	// 		}

	// 		return false;
	// 	})
	// }

	if (doctorId && resp && resp.success && resp.data && resp.data.length > 0){
		resp.data = resp.data.filter(item => {
			if(item.person_id == doctorId)
				return true;
		
			return false;
		})

	}


	return resp;
}

async function SearchListDoctor(params){
    try{
      // Ext : 
      // param = {
      //   doctoc_id : 1,
      //   appoint_date : '10/08/2019',
      //   shift_id : 1 ,
      //   exam_type : 1
      // }
  
      let data = {
        "MaBacSi":params.doctor_id.toString(),
        "NgayKham":"",
        "LoaiDichVu": "",
        "BuoiKham" : ""
      };
  
      var resp = await Helper.RequestPromise({
        url : ScheduleConst.List_Doctor_Noi4,
        method : 'POST',
        body : data,
        json : true 
      })
  
      if (!resp.code) resp.code = '200' ;
      if (resp && resp.code =='200'){
        if (resp.list && resp.list.length > 0)
          return resp.list
      }
  
      return false;
  
    }catch(ex){
      console.error(ex);
      return false
    }
}
  