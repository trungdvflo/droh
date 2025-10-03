const Config            = require("../../../config/config.json");
const LogDebug          = require('../../../helper/log_debug');
const LogSync           = require('../../../helper/log_sync');
const CustomError       = require('../../../helper/custom_error');
const Helper            = require("../../../helper/helper");
const moment            = require("moment");
const HisPacApi         = require('./../sync_his.api');
const ProfileModel      = require('./../../../models/profile');
const ParaclinicalModel = require('./../../../models/paraclinical');
const ServiceModel      = require('./../../../models/service');
const RedisConnect      = require('../../../helper/redis_connect');
const randomstring      = require('randomstring');

const FIND_LAST_EXAM_USER = '/api/patient_info/find4sync';
module.exports = {
	SyncParaclinicalsFromHis: async function (last_exam_start, last_exam_end, patient_code = false) {
		try{
			if(patient_code){
				return await this.UpdateResultParaclinicalsByPatient(patient_code, last_exam_start, last_exam_end);
			}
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
				let result = await this.UpdateResultParaclinicalsByPatient(user.patient_code, last_exam_start, last_exam_end);
				//let result = await this.UpdateResultParaclinicalsByPatient(257173, last_exam_start, last_exam_end);
				console.log("//-------- END -------");

				report.push({
				  result: result,
				  name: user.name,
				  phone: user.phone_number,
				  patient_code: user.patient_code
				});
				// console.log(report);
				//return report;
			}      
			LogSync.paracResult(report);
			return report;

		} catch (ex) {
			LogSync.paracError(ex);
			return {result: false, message: ex.message}
            //throw new CustomError(ex);
        }
	},
	UpdateResultParaclinicalsByPatient: async function (patient_code, from = false, to = false) {
        try {
           	let path = "/api/getOrderByPatient?id=" + patient_code;
           	if(from && to){
           		path += "&from=" + moment(from).format("YYYY-MM-DD"); 
           		path += "&to=" + moment(to).format("YYYY-MM-DD"); 
           	}

			let results = await HisPacApi.requestPacPromise(path, {}, 'GET');

			if (!results)
            	throw new CustomError('ProblemData', 'en', 'Request pac fail.');

            if (results.status != "OK")
            	throw new CustomError('ProblemData', 'en', results.message);

            if (results.data && results.data.length  == 0){
            	throw new CustomError('ProblemData', 'en', 'Danh sách rỗng');
            }

            //Get Profile
            let profile  = await ProfileModel.Model.findOne({'his_profile.patient_code': patient_code}).select({_id: 1, user: 1});
            //let profile  = await ProfileModel.Model.findOne({'his_profile.patient_code': 3808466}).select({_id: 1, user: 1});

            results = results.data;
            if(!profile) throw new CustomError('ProblemData', 'en', 'Không tìm thâý profile');

            let redis_key = "sync_his.paraclinicals.list_runned";
			let list_runned = await RedisConnect.getValueFromKey(redis_key);
			    list_runned = list_runned ? JSON.parse(list_runned) : [];

            let paraclinicals = [];
            for (var i = 0; i < results.length; i++) {
            	let result = results[i];
            	console.log("RESULT =====", JSON.stringify(result));
            	console.log(result.result);
            	//IF LAB
            	if(result.result){
            		result = formatResultData(result);
	            }

	            
	            if(list_runned.includes(result.id)){
		          console.log("pac_result_v2.id:" + result.id + " - Patient: " +patient_code+" exists in Redis, it will ignore");
		          continue;
		        }

	            let tmp_service = [{
			      service_id: result.serviceId,
			      vi_name: result.serviceName,
	            }];

	            ServiceModel.FindOneByID(result.serviceId, async function(err, serviceData){

	            	let create_data = {
		            	payment_type: 1, 
		            	profile: profile._id,
		            	patient: profile.user,
		            	source: 'hong_duc',
		            	status: getOHstatus(result.orderStatus), //["draft", "wait_regis", "registed", "cancel", "refund", "done"],
		            	categoryType: "examination",
		            	services: serviceData[0].service_id ? serviceData: tmp_service,
		            	pac_result_v2: result,
		            	send_patient: true,	
		            	is_sync_by: "hong_duc",
		            	is_active: false,
		            	his_created_time: new Date(result.orderDate)
		            }
		            console.log(create_data);


		            // console.log("BEGIN FORMAT ===")
		            let find = await ParaclinicalModel.Model.findOne({'pac_result_v2.id': result.id}); 
		            if(!find){
			            let create_result = await ParaclinicalModel.Model.create(create_data);
			            paraclinicals.push(create_result._id);

			            //Save redis
				        list_runned.push(result.id);
				        RedisConnect.setValueFromKey(redis_key, list_runned, 60*60*12);
			        }
		            console.log("END CREATE ===")
	            });
            }
            return {result: true, paraclinicals};

        } catch (ex) {
        	LogSync.paracError(ex);
        	return {result: false, message: ex.message}
            //throw new CustomError(ex);
        }
    },
    GetAndUpdateResultsByPacTicketItem: async function (patient_code = false, from = false, to = false) {
    	try {
    		let query = {
    			'pac_result_v2.result': null, 
    			is_sync_by: "hong_duc"
    		};
    		if(patient_code){
    			//Get Profile
            	let profile  = await ProfileModel.Model.findOne({'his_profile.patient_code': patient_code}).select({_id: 1, user: 1});
            	if(!profile){
            		throw new CustomError('ProblemData', 'vi', 'Không tìm thấy hồ sơ');
            	}
            	
            	query.patient = profile.user;
    		}

    		if(from && to){
    			query['$and'] = [{created_time: { $gte: new Date(from) } }, {created_time: { $lt: new Date(to)}}];
    		}
    		console.log("query ====");
    		console.log(JSON.stringify(query));

    		//------ Get list tickets ----
    		let paraclinicals = await ParaclinicalModel.Model.find(query).select({_id: 1, 'pac_result_v2.ticketItemId': 1});
    		for (var i = 0; i < paraclinicals.length; i++) {
    			let paraclinical = paraclinicals[i];
    			//Update
    			updateResultParaclinical(paraclinical);
    		}
    		//---------------------------
    
            let result =  {result: true, paraclinicals};
            console.log(result);
            return result;
    	} catch (ex) {
    		LogSync.paracError(ex);
    		return {result: false, message: ex.message}
            //throw new CustomError(ex);
        }
    },
    ListTicketItemMockup: function () {
    	try {
    		return getListTicketItemMockup();
    	} catch (ex) {
    		LogDebug.error(ex);
    		throw new CustomError(ex);
        }
    },
    ListServiceItemMockup: function () {
    	try {
    		return getListServiceItemMockup();
    	} catch (ex) {
    		LogDebug.error(ex);
    		throw new CustomError(ex);
        }
    },
}

async function updateResultParaclinical(paraclinical){
	try{
		if(!paraclinical.pac_result_v2.ticketItemId) return false;

		let path = "/api/getOrderByTicketItem?id=" + paraclinical.pac_result_v2.ticketItemId;
		let results = await HisPacApi.requestPacPromise(path, {}, 'GET');

		if (!results || results.status != "OK") return false;
	    if (results.data && results.data.length  == 0) return false;

	    let result = results.data[0];
	    if(results.data[0] && results.data[0].result){
	    	result = formatResultData(results.data[0]);
	    }
	    // result.result = {
	    //     "resultCode": "050919-1049",
	    //     "dateIn": "2019-09-05 20:30:00",
	    //     "dateGet": null,
	    //     "comment": null,
	    //     "doctorOrder": null,
	    //     "placeOrder": "PHÒNG KHÁM",
	    //     "placeObject": "PK DR.OH",
	    //     "reportUrl": "/api/report/lab/2b664a68565777617a75513d6257724d7071336665444842716b557347376a4234413d3d",
	    //     "isResultLater": false,
	    //     "testList": [
	    //       {
	    //         "testCode": "360AFP         ",
	    //         "testName": "AFP",
	    //         "result": " 5.45",
	    //         "normalRange": "0.5 - 5.5                           ",
	    //         "unit": "IU/mL          "
	    //       },
	    //       {
	    //         "testCode": "362CA125       ",
	    //         "testName": "CA 125",
	    //         "result": " 12.75",
	    //         "normalRange": "1.9 - 35.0",
	    //         "unit": "U/mL           "
	    //       },
	    //       {
	    //         "testCode": "016FASSP       ",
	    //         "testName": "Fasciola.sp",
	    //         "result": "Negative (0.007 OD)",
	    //         "normalRange": "< 0.20 OD; GZ (0.2 - 0.25)          ",
	    //         "unit": "OD             "
	    //       },
	    //       {
	    //         "testCode": "022TOXOCARA    ",
	    //         "testName": "Toxocara canis",
	    //         "result": "POSITIVE (0.99 OD)",
	    //         "normalRange": "< 0.3 OD ; GZ (0.3 - 0.5)           ",
	    //         "unit": "OD             "
	    //       }
	    //     ]
	    //  }

	    let update_data = {
	    	status: getOHstatus(result.orderStatus), //["draft", "wait_regis", "registed", "cancel", "refund", "done"],
	    	pac_result_v2: result,
	    	modified_time: new Date(result.updateDate),	
	    }

	    await ParaclinicalModel.Model.updateOne({_id: paraclinical._id}, update_data); 
	    return true;
	}catch(ex){
		LogSync.paracError(ex);
    	throw new CustomError(ex);
	}
}

function formatResultData(result){
	try{
		if (result.modality == 'LAB') {
			var currentTime = GennerateID();
		    result.labData = {
		        conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
		        description: (result.result.description !== 'undefined') ? result.result.description : '',
		        reportUrl: {
		            url: result.result.reportUrl,
		            id: currentTime,
		            url_mobile: "paraclinical/pac/v2/result/report/" + currentTime
		        }
		    }

		    if (result.result.images && result.result.images.length > 0) {
		        var imageList = []
		        for (var k = 0; k < result.result.images.length; k++) {
		            var currentTime = GennerateID();
		            currentTime += k;
		            var imageObj = {
		                url: result.result.images[k],
		                id: currentTime,
		                url_mobile: "paraclinical/pac/v2/result/url/" + currentTime
		            }
		            imageList.push(imageObj)
		        }

		        result.labData['images'] = imageList
		            
		    }
		}else{//IF
			// ris Data 
		    var currentTime = GennerateID();
		    if (result.result.reportUrl)
		        result.risData = {
		            conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
		            description: (result.result.description !== 'undefined') ? result.result.description: '',
		            reportUrl: {
		                url: result.result.reportUrl,
		                id: currentTime,
		                url_mobile: "paraclinical/pac/v2/result/report/" + currentTime
		            }
		        }

		    if (result.result.images && result.result.images.length > 0) {
		        var imageList = []
		        for (var k = 0; k < result.result.images.length; k++) {
		            var currentTime = GennerateID();
		            currentTime += k;
		            var imageObj = {
		                url: result.result.images[k],
		                id: currentTime,
		                url_mobile: "paraclinical/pac/v2/result/url/" + currentTime
		            }
		            imageList.push(imageObj)
		        }

		        result.risData['images'] = imageList
		    }
		} 

		return result;
	}catch(ex){
		LogSync.paracError(ex);
    	throw new CustomError(ex);
	}
}

function GennerateID(){
    var code_random = randomstring.generate({
        length: 5,
        charset: 'numeric'
    })
    var currentTime = new Date().getTime()
    currentTime = code_random + currentTime 
    currentTime = parseFloat(currentTime)

    return currentTime
}

function getOHstatus(his_status){
	//Trạng thái phiếu khám, trạng thái này đánh số từ 1 đến 5 đồng bộ với máy: (HIS STATUS)
	// 1: SCHEDULED - chờ phục vụ
	// 2: IN_PROGRESS - Đang phục vụ
	// 3: SUSPENDED - Tạm dừng
	// 4: COMPLETED - Đã phục vụ
	// 5: DISCONTINUED - hủy

	// if (status == 1) {
	 //      return "draft";
	 //    }

	 //    if (status == 2) {
	 //      return "wait_regis";
	 //    }

	 //    if (status == 3) {
	 //      return "wait_regis";
	 //    }

	 //    if (status == 4) {
	 //      return "registed";
	 //    }

	 //    if (status == 5) {
	 //      return "done";
	 //    }
	let status = 1;
	switch(his_status){
		case 1:
		case "1":
			status = 2;
			break;
		case 2:
		case "2":
			status = 4;
			break;
		case 3:
		case "3":
			status = 6;
			break;
		case 4:
		case "4":
			status = 5;
			break;
		case 5:
		case "5":
			status = 6;
			break;
	}
	return status;
}

function getListTicketItemMockup(){
	return {
	  "status": "OK",
	  "data": [
	    {
	      "id": 352668,
	      "patientId": 257173,
	      "ticketId": 20345040,
	      "ticketItemId": 20345368,
	      "itemId": 220345368,
	      "mobileId": null,
	      "mobileCode": null,
	      "mobileDate": null,
	      "orderDate": "2014-07-17 10:50:24",
	      "updateDate": "2014-07-17 11:40:39",
	      "orderStatus": "4",
	      "accessionId": "CR201407170041",
	      "notes": null,
	      "diagnosis": null,
	      "serviceName": "XQ tim phổi thẳng",
	      "departmentName": "HĐ III Phòng Khám",
	      "providerName": "BS Châu Khắc Tuấn",
	      "modality": "CR",
	      "deleted": "0",
	      "result": {
	        "resultCode": "CR201407170041",
	        "performedDate": "2014-07-17 11:40:39",
	        "conclusion": "Hình ảnh XQuang ngực trong giới hạn bình thường \n",
	        "description": "Mô tả hình ảnh:\n   -  Bóng tim không lớn.\n   -  Các mạch máu lớn: Không ghi nhận bất thường \n   -  Khí quản: Không lệch.\n   -  Trung thất: Trung thất không mở rộng.\n   -  Phế trường: Không ghi nhận tổn thương nhu mô phổi hai bên.\n   -  Màng phổi: Không dày màng phổi. Không tràn dịch tràn khí màng phổi.\n   -  Bộ xương và mô mềm thành ngực: Không ghi nhận bất thường. \n   -  Ghi nhận khác: Không có. \n",
	        "descriptionJSON": null,
	        "comments": null,
	        "machine": null,
	        "placePerformedName": "HĐ III CĐHA",
	        "performedName": "Ths Lương Công Minh  ",
	        "reportUrl": "/api/report/ris/6f6d774e6b5856416a34343d4575614b337275583262733d",
	        "images": [
	          "/api/image/ris/48474c48332f6d6a6a56733d643068716b78706d7a68383d"
	        ]
	      }
	    },
	    {
	      "id": 3086540,
	      "patientId": 257173,
	      "ticketId": 59450279,
	      "ticketItemId": 59446439,
	      "itemId": 359446439,
	      "mobileId": "5d77119ab7d4821ba21d469f",
	      "mobileCode": "SV40020745",
	      "mobileDate": "2019-09-10 11:07:05",
	      "orderDate": "2019-09-10 10:01:19",
	      "updateDate": "2019-09-10 11:06:35",
	      "orderStatus": "4",
	      "accessionId": "LAB201909100896",
	      "notes": null,
	      "diagnosis": null,
	      "serviceName": "XN SGOT",
	      "departmentName": "HĐ III Phòng Khám",
	      "providerName": null,
	      "modality": "LAB",
	      "deleted": "0",
	      "result": {
	        "resultCode": "100919-1321",
	        "dateIn": "2019-09-10 10:20:00",
	        "dateGet": null,
	        "comment": null,
	        "doctorOrder": null,
	        "placeOrder": "PHÒNG KHÁM",
	        "placeObject": "PK DR.OH",
	        "reportUrl": "/api/report/lab/772f35304656397758454d3d61534f342b6f503652527268654875394847666c6e513d3d",
	        "isResultLater": false,
	        "testList": [
	          {
	            "testCode": "010TPTTBM      ",
	            "testName": "* TPT tế bào máu bằng máy đếm Laser",
	            "result": ".",
	            "normalRange": null,
	            "unit": null
	          },
	          {
	            "testCode": "012WBC         ",
	            "testName": "        WBC",
	            "result": "7.47",
	            "normalRange": "4.5 - 10.5                          ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "013NEU%        ",
	            "testName": "        NEU %",
	            "result": "74.3",
	            "normalRange": "43.0 - 72.0                         ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "014LYM%        ",
	            "testName": "        LYM%",
	            "result": "15.9",
	            "normalRange": "18.0 - 43.0                         ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "017MONO%       ",
	            "testName": "        MONO%",
	            "result": "5.8",
	            "normalRange": "4.0 - 12.0                          ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "018EOS%        ",
	            "testName": "        EOS%",
	            "result": "3.6",
	            "normalRange": "0.0 - 8.0                           ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "019BASO%       ",
	            "testName": "        BASO%",
	            "result": "0.4",
	            "normalRange": "0.0 - 2.0                           ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "020NEU         ",
	            "testName": "        NEU",
	            "result": "5.55",
	            "normalRange": "1.8 - 7.7                           ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "021LYM         ",
	            "testName": "        LYM",
	            "result": "1.19",
	            "normalRange": "1.0 - 4.8                           ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "024MON         ",
	            "testName": "        MONO",
	            "result": "0.43",
	            "normalRange": "0.2 - 0.9                           ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "025EOS         ",
	            "testName": "        EOS",
	            "result": "0.27",
	            "normalRange": "0.0 - 0.7                           ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "026BASO        ",
	            "testName": "        BASO",
	            "result": "0.03",
	            "normalRange": "0.0 - 0.4                           ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "027RBC         ",
	            "testName": "        RBC",
	            "result": "4.7",
	            "normalRange": "4.0 - 5.4                           ",
	            "unit": "T/mm3          "
	          },
	          {
	            "testCode": "028HGB         ",
	            "testName": "        HGB",
	            "result": "14.5",
	            "normalRange": "11.0 - 15.5                         ",
	            "unit": "g/dl           "
	          },
	          {
	            "testCode": "029HCT         ",
	            "testName": "        HCT",
	            "result": "40.8",
	            "normalRange": "34.4 - 48.0                         ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "030MCV         ",
	            "testName": "        MCV",
	            "result": "86.8",
	            "normalRange": "80.0 - 97.0                         ",
	            "unit": "um3            "
	          },
	          {
	            "testCode": "031MCH         ",
	            "testName": "        MCH",
	            "result": "30.9",
	            "normalRange": "27.0 - 33.0                         ",
	            "unit": "pg             "
	          },
	          {
	            "testCode": "032MCHC        ",
	            "testName": "        MCHC",
	            "result": "35.5",
	            "normalRange": "31.0 - 36.0                         ",
	            "unit": "g/dl           "
	          },
	          {
	            "testCode": "033RDW         ",
	            "testName": "        RDW",
	            "result": "12.8",
	            "normalRange": "11.0 - 14.5                         ",
	            "unit": "%              "
	          },
	          {
	            "testCode": "034PLT         ",
	            "testName": "        PLT",
	            "result": "264.0",
	            "normalRange": "150.0 - 440.0                       ",
	            "unit": "K/mm3          "
	          },
	          {
	            "testCode": "035MPV         ",
	            "testName": "        MPV",
	            "result": "10.3",
	            "normalRange": "6.0 - 11.0                          ",
	            "unit": "um3            "
	          },
	          {
	            "testCode": "129GLU         ",
	            "testName": "Glucose",
	            "result": " 5.44",
	            "normalRange": "4.1 - 6.6                           ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "140URE         ",
	            "testName": "Urea",
	            "result": " 6.27",
	            "normalRange": "1.7 - 8.3                           ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "141CRE         ",
	            "testName": "Creatinine",
	            "result": " 87.84",
	            "normalRange": "62.0 - 115.0                        ",
	            "unit": "µmol/L         "
	          },
	          {
	            "testCode": "143CHO         ",
	            "testName": "Cholesterol Total",
	            "result": " 3.81",
	            "normalRange": "<5.2                                ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "144TRI         ",
	            "testName": "Triglycerides",
	            "result": " 0.90",
	            "normalRange": "<2.3                                ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "145HDL         ",
	            "testName": "HDL  Cholesterol",
	            "result": " 1.20",
	            "normalRange": ">1.0                                ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "146LDL         ",
	            "testName": "LDL Cholesterol",
	            "result": " 2.20",
	            "normalRange": "<3.9                                ",
	            "unit": "mmol/L         "
	          },
	          {
	            "testCode": "155AST         ",
	            "testName": "AST (SGOT)",
	            "result": " 16.69",
	            "normalRange": "<37.0                               ",
	            "unit": "U/L            "
	          },
	          {
	            "testCode": "156ALT         ",
	            "testName": "ALT (SGPT)",
	            "result": " 29.67",
	            "normalRange": "<40.0                               ",
	            "unit": "U/L            "
	          },
	          {
	            "testCode": "208Cyfra21-1   ",
	            "testName": "Cyfra 21-1",
	            "result": " 1.67",
	            "normalRange": "<3.30                               ",
	            "unit": "ng/ml          "
	          },
	          {
	            "testCode": "211H.P         ",
	            "testName": "H.Pylory ( Rapid test)",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": null
	          },
	          {
	            "testCode": "361CEA         ",
	            "testName": "CEA",
	            "result": " 2.11",
	            "normalRange": "< 5.0                               ",
	            "unit": "ng/ml          "
	          },
	          {
	            "testCode": "364CA19-9      ",
	            "testName": "CA 19 - 9",
	            "result": " 15.39",
	            "normalRange": "< 33.0                              ",
	            "unit": "U/mL           "
	          },
	          {
	            "testCode": "430PSAtotal    ",
	            "testName": "PSA total",
	            "result": " 0.471",
	            "normalRange": "< 4.0                               ",
	            "unit": "ng/mL          "
	          },
	          {
	            "testCode": "501PTNT        ",
	            "testName": "* Nước tiểu 10 thông số",
	            "result": ".",
	            "normalRange": null,
	            "unit": null
	          },
	          {
	            "testCode": "502            ",
	            "testName": "COLOR",
	            "result": "Yellow",
	            "normalRange": "                                    ",
	            "unit": "               "
	          },
	          {
	            "testCode": "502A           ",
	            "testName": "CLARITY",
	            "result": "Clear",
	            "normalRange": "                                    ",
	            "unit": "               "
	          },
	          {
	            "testCode": "502BLO         ",
	            "testName": "Blood",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "Blo/µl         "
	          },
	          {
	            "testCode": "503UURO        ",
	            "testName": "Urobilinogen",
	            "result": "0.19",
	            "normalRange": "0.0 - 1.0                           ",
	            "unit": "mg/dL          "
	          },
	          {
	            "testCode": "504UBIL        ",
	            "testName": "Bilirubin",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "mg/dL          "
	          },
	          {
	            "testCode": "505UNIT        ",
	            "testName": "Nitrite",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": null
	          },
	          {
	            "testCode": "506UKET        ",
	            "testName": "Ketones",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "mg/dL          "
	          },
	          {
	            "testCode": "507UGLU        ",
	            "testName": "Glucose",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "mg/dL          "
	          },
	          {
	            "testCode": "508UPH         ",
	            "testName": "pH",
	            "result": "8.5",
	            "normalRange": "5.5 - 7.0                           ",
	            "unit": null
	          },
	          {
	            "testCode": "509USG         ",
	            "testName": "S.G(tỷ trọng)",
	            "result": "1.020",
	            "normalRange": "1.010 - 1.025                       ",
	            "unit": null
	          },
	          {
	            "testCode": "510ULEU        ",
	            "testName": "Leukocytes",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "Leu/µl         "
	          },
	          {
	            "testCode": "514UPRO        ",
	            "testName": "Protein",
	            "result": "Negative",
	            "normalRange": "Negative                            ",
	            "unit": "mg/dL          "
	          }
	        ]
	      }
	    }
	  ]
	}
}

function getListServiceItemMockup(){
	return {
	    "success": true,
	    "error": {
	        "code": 200,
	        "message": "success"
	    },
	    "data": [
	        {
	            "total": 120000,
	            "pay_receipt_id": 45010391,
	            "patient_id": 44048441,
	            "created_time": "2019-10-16T07:30:45.000Z",
	            "cashier_id": 43880074,
	            "amount": 120000,
	            "discount_amount": 0,
	            "discount_enum_unit": 0,
	            "note": "droh thu ho",
	            "invoice_code": "2T806982",
	            "cashier_name": "DROH Thu Hộ",
	            "enum_payment_type": 1,
	            "pay_payment_account_id": 43913706,
	            "enum_invoice_type": 1,
	            "total_price": 60000,
	            "ins_paid_price": 0,
	            "patient_price": 120000,
	            "branch_id": 2,
	            "counter_id": 0,
	            "enum_re_exam_type": 1,
	            "total_returned_amount": 0,
	            "returned": 0,
	            "new_pay_receipt_id": 0,
	            "new_invoice_code": "",
	            "refund_invoice_code": "",
	            "refund_pay_receipt_id": 0,
	            "refund_date": "0000-00-00 00:00:00",
	            "bhbl_url": "",
	            "change_note": "",
	            "deleted": 0,
	            "audi_last_modified_user_id": 43880077,
	            "audi_last_modified_time": "2019-10-16T07:30:45.000Z",
	            "refund_amount": 0,
	            "so_luu_tru": "",
	            "phai_thu": 0,
	            "phai_tra": 0,
	            "da_thu": 0,
	            "ngay_thu": "0000-00-00 00:00:00",
	            "nguoi_thu": 0,
	            "is_ngoai_quy_ds": 0,
	            "company_name": "",
	            "company_id": 0,
	            "so_hd": "",
	            "hd_date": "0000-00-00",
	            "transfer_date": "0000-00-00",
	            "bank_transaction_log_id": 0,
	            "icd10": "",
	            "e_invoice_status": 0,
	            "e_invoice_id": null,
	            "ins_send_status": 0,
	            "error_content": null,
	            "unit": "Lần",
	            "code": "XN-cre",
	            "unit_price": 60000,
	            "quantity": 1,
	            "insurance_name": "Định lượng Creatinin (máu)",
	            "enum_item_type": 1,
	            "service_name": "XN CREATININE máu",
	            "register_date": "2019-10-16T07:30:17.000Z",
	            "doctor_name": "BS. Nguyễn Thanh Tuấn",
	            "queue_code": "PK101",
	            "item_type": "laboratory"
	        },
	        {
	            "total": 120000,
	            "pay_receipt_id": 45010391,
	            "patient_id": 44048441,
	            "created_time": "2019-10-16T07:30:45.000Z",
	            "cashier_id": 43880074,
	            "amount": 120000,
	            "discount_amount": 0,
	            "discount_enum_unit": 0,
	            "note": "droh thu ho",
	            "invoice_code": "2T806982",
	            "cashier_name": "DROH Thu Hộ",
	            "enum_payment_type": 1,
	            "pay_payment_account_id": 43913706,
	            "enum_invoice_type": 1,
	            "total_price": 60000,
	            "ins_paid_price": 0,
	            "patient_price": 120000,
	            "branch_id": 2,
	            "counter_id": 0,
	            "enum_re_exam_type": 1,
	            "total_returned_amount": 0,
	            "returned": 0,
	            "new_pay_receipt_id": 0,
	            "new_invoice_code": "",
	            "refund_invoice_code": "",
	            "refund_pay_receipt_id": 0,
	            "refund_date": "0000-00-00 00:00:00",
	            "bhbl_url": "",
	            "change_note": "",
	            "deleted": 0,
	            "audi_last_modified_user_id": 43880077,
	            "audi_last_modified_time": "2019-10-16T07:30:45.000Z",
	            "refund_amount": 0,
	            "so_luu_tru": "",
	            "phai_thu": 0,
	            "phai_tra": 0,
	            "da_thu": 0,
	            "ngay_thu": "0000-00-00 00:00:00",
	            "nguoi_thu": 0,
	            "is_ngoai_quy_ds": 0,
	            "company_name": "",
	            "company_id": 0,
	            "so_hd": "",
	            "hd_date": "0000-00-00",
	            "transfer_date": "0000-00-00",
	            "bank_transaction_log_id": 0,
	            "icd10": "",
	            "e_invoice_status": 0,
	            "e_invoice_id": null,
	            "ins_send_status": 0,
	            "error_content": null,
	            "unit": "Lần",
	            "code": "XN-ure",
	            "unit_price": 60000,
	            "quantity": 1,
	            "insurance_name": "Định lượng Urê máu [Máu]",
	            "enum_item_type": 1,
	            "service_name": "XN UREA máu",
	            "register_date": "2019-10-16T07:30:17.000Z",
	            "doctor_name": "BS. Nguyễn Thanh Tuấn",
	            "queue_code": "PK101",
	            "item_type": "laboratory"
	        }
	    ]
	}
}