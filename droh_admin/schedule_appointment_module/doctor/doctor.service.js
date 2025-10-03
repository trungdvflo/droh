var AppConst = require('../../constant');
var SourceService = require('../source/source.service');
var UserModel = require('../../models/user');
var Helper = require('../../helper/helper')
module.exports = {
    FindDoctorId : async function(sourceKey,doctorId) {
        try{
            var sources = await SourceService.List();
            var source = sources.filter(item => item.key == sourceKey);
            var doctor = null;
            // Ext 
            console.log("source == ",source);
            var doctors = await FindDoctor(source[0].key, "",doctorId);
            if (doctors && doctors.length > 0){
                doctors.forEach(item => {
                    if (item._id == doctorId)
                        doctor = { id : item._id , name : item.name   };
                })
            }

            return doctor;
        }catch(ex){
            console.error(ex);
            return false;
        }
    },
    FindDoctor : FindDoctor,
    hisFindDoctor : hisFindDoctor
}

async function FindDoctor(source, name,doctorId) {
	var doctors = [];
	switch (source) {
		case 'hong_duc':
			var result = await hisFindDoctor(name,doctorId);
			if (result && result.success && result.data)
				result.data.forEach(item => {
					if (item.enable)
						doctors.push({
							id : item.person_id,
							name : item.name
						})
				});
			break;
		case 'droh':
			var result = await DrOHFindDoctor(name,doctorId);
			console.log("resp ",result);
			if (result){
				result.forEach(item =>{
					doctors.push({
						name : item.last_name + ' ' + item.first_name,
						id : item._id
					})
				})
			}
			
	}
	return doctors;
}
// function find doctor 
// param name : search text name
async function hisFindDoctor(name,doctorId) {
	var body = {
		doctor_name: name || "",// full name
	}

	if (doctorId)
		body = {
			doctor_id: doctorId
		}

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

	return resp;
}

async function DrOHFindDoctor(name,doctorId){
	try{
		var arrName = name.split(" ");
		var condition = null;
		var doctors = null;
		if (arrName.length > 1){
			var firstNameSearch = arrName[arrName.length - 1];
			var lastNameSearch = arrName[0];
			condition = {
				$or : [
					{ first_name : { $regex : firstNameSearch }  },
					{ last_name : { $regex : lastNameSearch } }
				],
				status : 2
			}

			doctors = await UserModel.Model.find(condition)
		}else{
			condition = {
				$or : [
					{ first_name : { $regex : name }  },
					{ last_name : { $regex : name } }
				],
				status : 2,
				type : 2
			}
		}
		//console.log(JSON.stringify(condition))
		if (condition)
			doctors = await UserModel.Model.find(condition)

		return doctors;
	}catch(ex){
		console.error(ex);
		return false;
	}
}