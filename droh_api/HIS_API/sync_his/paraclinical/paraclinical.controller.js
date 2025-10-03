const Config                    = require("../../../config/config.json");
const LogDebug                  = require('../../../helper/log_debug');
const CustomError               = require('../../../helper/custom_error');
const Helper                    = require("../../../helper/helper");
const moment                    = require("moment");
const ParaclinicalService       = require('./paraclinical.service');
const ParaclinicalModel         = require('./../../../models/paraclinical');
const HisPacApi                 = require('./../sync_his.api');
const request                   = require('request');
const Constant                  = require("../../../contants");
const md5                       = require("md5");
const {ConfigNewPac, ConfigHis, PrivateKey, AllowExpiredTime, ExamTypeNoResult } = require('./../sync_his.const');
const ThirdPartyApi = require('../../../service/thirdparty_request');

module.exports = {
	ForwardStreamFromPac: async function (req, res, next) {
        try {
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id || !query.sig || !query.ts)
                throw new CustomError('ProblemData', 'en', 'Format invalid');

            var source = query.source ? query.source : 'hong_duc';

            if(md5(PrivateKey + query.ts) != query.sig){
                throw new CustomError('InvalidLink', 'vi', 'Link không hợp lệ');
            }
            let now = new Date().getTime();
            let second_ago = (now - query.ts)/1000;
            if(second_ago > AllowExpiredTime){
                throw new CustomError('ExpiredLink', 'vi', 'Link này đã hết hạn');
            }

           	var path =  params.id.replace(new RegExp("_", 'g'), "/");

            var url = ConfigNewPac.server + path + "?key=" + ConfigNewPac.key + "&secret=" + ConfigNewPac.secret;

            if(query.is_debug && query.is_debug == 1 && Constant.ENV != "prod"){
                url = "http://192.168.1.134:8380" + path + "?key=" + ConfigNewPac.key + "&secret=" + ConfigNewPac.secret;
            }
            // Helper.ResponseFormat(res, true, url);
            //console.log(url);   
            //request.get(url).pipe(res);
            ThirdPartyApi[source].requestPacPipe(res, path);
        } catch (ex) {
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

			condition.is_sync_by = options.source;
			condition.profile    = options.profile;

			if (options.status) {
                condition.status = parseInt(options.status)
            }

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

			ParaclinicalModel.FindByOption(condition, function (err, result) {
                if (err) {
                    return Helper.exceptionHandler(res, err);
                }

                Helper.ResponseFormat(res, true, result);
            }, options);

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
    ListServiceByTicket: async (req, res, next) => {
        try{
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id)
                throw new CustomError('ProblemData', 'en', 'Format invalid');
            //Get Patient Info
            // let patient = await HisPacApi.requestHisPromiseNoLogin(Constant.FIND_HIS_PROFILE, { "patient_code": patient_code}, 'POST');

            // if(!patient || !patient.success){
            //     throw new CustomError("ProblemData", 'vi', "Không tìm thấy thông tin bệnh nhân từ HIS");
            // }

            var source = query.source ? query.source : 'hong_duc';

            let path = "/api/patient_history/out_ticket"; //option from, to
            //{patient_id: patient.person_id, ticket_id:123456}
            let tickets = getListServiceTicketMockup(); 
            if(query.is_debug !=1 || Constant.ENV == "prod"){
                tickets = await HisPacApi.requestHisPromise(path, {ticket_id:params.id}, 'POST', false, source);
            }

            if(!tickets){
                throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
            }
            if (!tickets.success || tickets.success == "false"){
                throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + tickets.error ? tickets.error.message : "");
            }

            let list_ticket = [];
                tickets = tickets.data;
            for (var i = 0; i < tickets.length; i++) {
                let ticket = tickets[i];
                let item = {
                    id: ticket.ticket_id,
                    ticketItemId: ticket.ticket_item_id,
                    itemId: ticket.service_id,
                    serviceName: ticket.vi_name,
                    departmentName: null,
                    providerName: ticket.doctor_name,
                    modality: null,
                    orderDate: ticket.create_date,
                    examDate: null,
                    result: null,
                    labData: null,
                    risData: null,
                    serviceCode: ticket.code ? ticket.code : null,
                    serviceId: ticket.service_id,
                    ticket_type: "NORMAL"
                }

                if(!ExamTypeNoResult.includes(ticket.item_type)){
                    //Get Pac result
                    let path = "/api/getOrderByTicketItem" //+ ticket.ticket_item_id;
                    let ticket_item = await HisPacApi.requestPacPromise(path, {id: [ticket.ticket_item_id]}, 'GET', false, source);

                    if (ticket_item && ticket_item.status == "OK" && ticket_item.data.length > 0){
                        ticket_item = formatResultDataV2(ticket_item.data[0]);
                        item = {
                            id: ticket_item.id,
                            ticketItemId: ticket_item.ticketItemId,
                            itemId: ticket_item.itemId,
                            serviceName: ticket_item.serviceName,
                            departmentName: ticket_item.departmentName,
                            providerName: ticket_item.providerName,
                            modality: ticket_item.modality,
                            orderDate: ticket.create_date,
                            examDate: ticket_item.result ? (ticket_item.modality == "LAB"? ticket_item.result.dateIn : ticket_item.result.performedDate) : null,
                            result: ticket_item.result,
                            labData: ticket_item.labData ? ticket_item.labData : null,
                            risData: ticket_item.risData ? ticket_item.risData : null,
                            serviceCode: ticket_item.serviceCode ? ticket_item.serviceCode : null,
                            serviceId: ticket_item.serviceId ? ticket_item.serviceId : null,
                            ticket_type: "HAS_RESULT"
                        }
                    };
                }

                list_ticket.push(item);
            }

            return Helper.ResponseFormat(res, true, list_ticket);
        }catch(ex){
            return Helper.exceptionHandler(res, ex);
        }
    },
	Detail: async (req, res, next) => {
		try{
			var params = req.params || {};
            var query = req.query || {}
            if (!params.id)
                throw new CustomError('ProblemData', 'en', 'Format invalid');
            //ID: 59318250
            let path = "/api/getOrderByTicket?id=" + params.id; //option from, to
    		let tickets = await HisPacApi.requestPacPromise(path, {}, 'GET');
            let services = false;

            if(query.is_debug ==1 && Constant.ENV != "prod"){
			  tickets  = ParaclinicalService.ListTicketItemMockup();
              services = ParaclinicalService.ListServiceItemMockup();
            }

			if (!tickets){
				throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ PAC");
			};

			if(tickets.status != "OK"){
				throw new CustomError("ProblemData", 'vi', "Lỗi từ PAC: " + tickets.message);
			}

            services = services ? services.data : [];
            tickets = tickets.data;

            let list_ticket = [];
	    	for (var i = 0; i < tickets.length; i++) {
	    		let ticket = tickets[i];
	            ticket = formatResultDataV2(ticket);

		      	list_ticket.push({
		            id: ticket.id,
		            ticketItemId: ticket.ticketItemId,
		            itemId: ticket.itemId,
		            serviceName: ticket.serviceName,
		            departmentName: ticket.departmentName,
		            providerName: ticket.providerName,
		            modality: ticket.modality,
                    orderDate: ticket.orderDate,
                    examDate: ticket.result ? (ticket.modality == "LAB"? ticket.result.dateIn : ticket.result.performedDate) : null,
		            result: ticket.result,
		            labData: ticket.labData ? ticket.labData : null,
		            risData: ticket.risData ? ticket.risData : null,
                    serviceCode: ticket.serviceCode ? ticket.serviceCode : null,
                    serviceId: ticket.serviceId ? ticket.serviceId : null,
                    ticket_type: "HAS_RESULT"
		        });
		    }

            for (var i = 0; i < services.length; i++) {
                let service = services[i];
                let hasVendor = list_ticket.some( item => item.serviceCode == service.code);
                if(hasVendor) continue;
                list_ticket.push({
                    id: null,
                    ticketItemId: null,
                    itemId: null,
                    serviceName: service.service_name,
                    departmentName: null,
                    providerName: service.doctor_name,
                    modality: null,
                    orderDate: service.register_date,
                    examDate: null,
                    result: null,
                    labData: null,
                    risData: null,
                    serviceCode: service.code ? service.code : null,
                    serviceId: null,
                    ticket_type: "NORMAL"
                });
            }

			return Helper.ResponseFormat(res, true, list_ticket);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	FindByPatientCodeAndUpdate: async (req, res, next) => {
		try{
			let {patient_code} = req.params;
			// let from = new Date();
			// let to = new Date();
			let to  = moment(new Date()).format("YYYY-MM-DD");
			let from = moment(new Date()).subtract(1000, 'days').format("YYYY-MM-DD");

			let result = await ParaclinicalService.UpdateResultParaclinicalsByPatient(patient_code, from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},
	UpdateResultsByPacTicketItem: async (req, res, next) => {
		try{
			let {patient_code, from, to} = req.body.one_health_msg;
			if(!from || !to){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}
			from = moment(from).format("YYYY-MM-DD");
			to   = moment(to).format("YYYY-MM-DD");
			
			//let from   = preday + "T" + "17:00:00.000Z";
			from = from + "T" + "17:00:00.000Z";
			to   = to + "T" + "17:00:00.000Z";

			console.log("From", from);
			console.log("To", to);

			let result = await ParaclinicalService.GetAndUpdateResultsByPacTicketItem(patient_code, from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	SyncParaclinicalsFromHis: async (req, res) => {
		try{
			let {from, to} = req.body.one_health_msg;
			if(!from || !to){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}

			let result = await ParaclinicalService.SyncParaclinicalsFromHis(from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
    },
    GetUrl : async (req,res)=>{
        try{
            url = req.originalUrl
            url = url.replace('/mobile','');
            var server = Config.url_server;
            //////////////// SIGNATURE ///////////////////////
            let ts   = new Date().getTime();
            let sig = md5(PrivateKey + ts);
            url  = server + url + `?ts=${ts}&sig=${sig}`;
            /////////////////////////////////////////////////
            Helper.successHandler(res,true,200,{ url})
        }catch(ex){
            return Helper.exceptionHandler(res, ex);
        }
    }
}

function replaceAll(str, find, replace) {
    return str.replace(new RegExp(find, 'g'), replace);
}
function formatResultDataV2(result){
  try{
    if(!result.result) return result;

    if (result.modality == 'LAB') {
        let currentTime  = result.result.reportUrl ? result.result.reportUrl : "";
            //currentTime = reportUrl_arr[reportUrl_arr.length - 1];
            currentTime = replaceAll(currentTime, "/", "_")

        result.labData = {
            conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
            description: (result.result.description !== 'undefined') ? result.result.description : '',
            reportUrl: {
                url: result.result.reportUrl,
                id: currentTime,
                url_mobile: "/his_api/sync_his/paraclinical/mobile/pac/report/" + currentTime
            }
        }

        if (result.result.images && result.result.images.length > 0) {
            var imageList = [];

            for (var k = 0; k < result.result.images.length; k++) {
                let currentTime  = result.result.images[k] ? result.result.images[k] : "";
                    //currentTime = reportImage_arr[reportImage_arr.length - 1];
                    currentTime = replaceAll(currentTime, "/", "_")

                var imageObj = {
                    url: result.result.images[k],
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/mobile/pac/url/" + currentTime
                }
                imageList.push(imageObj)
            }

            result.labData['images'] = imageList
                
        }
    }else{//IF
      // ris Data 
        if (result.result.reportUrl){
            let currentTime  = result.result.reportUrl ? result.result.reportUrl: "";
                //currentTime = reportUrl_arr[reportUrl_arr.length - 1];
                currentTime = replaceAll(currentTime, "/", "_")

            result.risData = {
                conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
                description: (result.result.description !== 'undefined') ? result.result.description: '',
                reportUrl: {
                    url: result.result.reportUrl,
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/mobile/pac/report/" + currentTime
                }
            }
        }

        if (result.result.images && result.result.images.length > 0) {
            var imageList = []
            for (var k = 0; k < result.result.images.length; k++) {
                let currentTime  = result.result.images[k] ? result.result.images[k] : "";
                    //currentTime = reportImage_arr[reportImage_arr.length - 1];
                    currentTime = replaceAll(currentTime, "/", "_")

                var imageObj = {
                    url: result.result.images[k],
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/mobile/pac/url/" + currentTime
                }
                imageList.push(imageObj)
            }

            result.risData['images'] = imageList
        }
    } 

    if(result.result.testList) 
      delete result.result.testList;

    if(result.orderDate){
        result.orderDate = new Date(result.orderDate);
    }

    if(result.result.dateIn){
        result.result.dateIn = new Date(result.result.dateIn);
    }

    if(result.result.performedDate){
        result.result.performedDate = new Date(result.result.performedDate);
    }
    
    return result;
  }catch(ex){
    LogDebug.error(ex);
      throw new CustomError(ex);
  }
}

function getListServiceTicketMockup(){
    return {
        success: true,
        data: [
            {
                "ticket_id": 43937719,
                "patient_id": 123456,
                "name": "PDV 2019-10-15",
                "examination_type_id": 1,
                "enum_examination_type": 1,
                "yeu_cau": 0,
                "third_party": 0,
                "ticket_item_id": 43942409,
                "status": "open",
                "item_type": "consultation",
                "create_date": "2019-10-15T01:42:44.000Z",
                "quantity": 1,
                "third_party_code": null,
                "service_id": 10121,
                "vi_name": "Khám Mắt",
                "en_name": "Khám Mắt",
                "code": "KH-mat",
                "doctor_id": 1113763,
                "doctor_name": "Bs. Nguyễn Thị Châu Giang",
                "doctor_code": "20025"
            },
            {
                "ticket_id": 43937713,
                "patient_id": 123456,
                "name": "PDV 2019-10-14",
                "examination_type_id": 1,
                "enum_examination_type": 1,
                "yeu_cau": 0,
                "third_party": 0,
                "ticket_item_id": 43942402,
                "status": "open",
                "item_type": "consultation",
                "create_date": "2019-10-14T08:50:57.000Z",
                "quantity": 1,
                "third_party_code": null,
                "service_id": 10125,
                "vi_name": "Khám nội tổng quát",
                "en_name": "Khám nội tổng quát",
                "code": "KH-noi",
                "doctor_id": 21063616,
                "doctor_name": "Bs. Nguyễn Văn Hưng",
                "doctor_code": "H12345"
            },
            {
                "ticket_id": 34659255,
                "patient_id": 123456,
                "name": "PDV 2016-11-08",
                "examination_type_id": 0,
                "enum_examination_type": 2,
                "yeu_cau": 0,
                "third_party": 0,
                "ticket_item_id": 34659273,
                "status": "open",
                "item_type": "endoscopy",
                "create_date": "2016-11-08T00:44:11.000Z",
                "quantity": 1,
                "third_party_code": null,
                "service_id": 10141,
                "vi_name": "Nội soi dạ dày",
                "en_name": "",
                "code": "NSB-1",
                "doctor_id": 21063616,
                "doctor_name": "Bs. Nguyễn Văn Hưng",
                "doctor_code": "H12345"
            },
        ],
        error: {
            code: 200,
            message: "Success"
        }
    }
}





