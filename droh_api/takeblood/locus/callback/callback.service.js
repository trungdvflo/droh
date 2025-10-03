const FireBaseModel    = require("../../../models/firebase_token");
const UserModel        = require("../../../models/user");
const PushNotification = require("../../../helper/push_notification");
const Helper           = require("../../../helper/helper");
const LogDebug         = require('../../../helper/log_debug');
const SMSService       = require("../../../service/sms");
const LocusApi         = require("../locus.api");
const CustomError      = require('../../../helper/custom_error');
module.exports = {
  SendNotyChangeOrderStatus: async (order, statusUpdates) => {
    console.log(order, statusUpdates);
    try {
      let locus_status = order.takeblood_info.locus_task.status.status;
      let firebaseToken = await FireBaseModel.Model.findOne({ user: order.user });
      if (!firebaseToken) {
        console.log('Tài khoản này không có token');
        return false;
      }
      let user = await UserModel.Model.findOne({ _id: order.user });
      let shipper_info = null;

      if (order.takeblood_info.shipper) {
        shipper_info = await UserModel.FindShipperInfo(order.takeblood_info.shipper);
      }

      let notiData = {
        title: 'Thông báo thay đổi trạng thái đơn hàng',
        body: '',
        type: 400,
        extra: { order: order._id, locus_status: locus_status, shipper_info: shipper_info }
      };


			let shipper_title = "Nhân viên y tế";
			// if(shipper_info && shipper_info.shipper_info && shipper_info.shipper_info.title){
			// 	switch(shipper_info.shipper_info.title){
			// 		case "DOCTOR": shipper_title = "Bác sĩ"; break;
			// 		case "NURSE": shipper_title = "Điều dưỡng"; break;
			// 		default: break;
			// 	}
			// }

			switch(locus_status){
				case "ACCEPTED":
					notiData.body = "Đơn hàng lấy máu ("+order.code+") đã được "+shipper_title+" xác nhận.";
					break;
				case "STARTED":
					if(statusUpdates && statusUpdates.length >= 2){
						let prev = statusUpdates[statusUpdates.length - 2];
						if(prev.status == "STARTED") return;
					}

					notiData.body = shipper_title+" đang trên đường đến lấy máu. Vui lòng sắp xếp thời gian chờ.";
					break;
				case "COMPLETED":
					notiData.body = "Đơn hàng lấy máu ("+order.code+") đã được chuyển đến bệnh viện.";
					break;
				// case "CANCELLED":
				// 	notiData.body = "Đơn hàng lấy máu ("+order.code+") đã bị huỷ. Vui lòng kiểm tra lại.";
				// 	break;
				// case "ERROR":
				// 	notiData.body = "Đơn hàng lấy máu ("+order.code+") đang gặp sự cố.";
				// 	break;
				default:
					return;//not send noti
					break;
			}
			//let token = "deV78fWdxp8:APA91bEkgNsOPUc6THhfgITA1TEYdulORT7VUGmC8EQtqa2f-6eOAZ3FbO0WWQtHL3RBpdrKTU-cD6Cgg8zT4fqh2elv-9bEylvf-ZQIIeNYjqaZyPYJVbJlIRx1dLb02Gabeu5bMTYK";
			//let token = "d7Nd6rziA_A:APA91bG6PIUBHY1Lp6lvFtN-2DAzq9rNsoEbZrMQGdMi6Ex3mY-1We6-b91DNnwg9G6S0_SEF41jo7nAZIjmHiKyhlrk-adCmtl4XsGOIELr4zHyiI_D5RxDVTo0zDd3Ikh10BmaI_4V";
			//Send noti
			PushNotification.SendNotificationWithPromise(
		      notiData,
		      firebaseToken.token
		    ).then(suc => { }).catch(ex => { console.error(ex) });

	 	 	SMSService.SendSMS(user.username, notiData.body);
	 	 	return true;
	 	}catch(ex){
	 		LogDebug.error(ex);
	 	}
	},
	GetPlanDetail: async (locusBatchId, locusPlanId) => {
		try{
			// return {
			//     "clientId": "onehealth-devo",
			//     "batchId": "5d6777100af4e51e0bcb2404",
			//     "planId": "5d6778c108e0211f081ec44d",
			//     "teamId": "5d674a0367b41c0f89548a7c",
			//     "status": "ASSIGNING" 
			// }

			let path = '/batch/'+locusBatchId+'/compact-plan/'+locusPlanId+'?include=TOURS,UNASSIGNED_TASKS';
			let result = await LocusApi.requestPromise(path, {}, 'GET');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomError(ex);
		}
	},
	GetTaskDetail: async (taskId) => {
		try{
			// return {
			//     "clientId": "onehealth-devo",
			//     "taskId": "SV08004694",
			//     "taskType": null,
			//     "homebase": null,
			//     "homebases": [],
			//     "noHomebase": null,
			//     "address": null,
			//     "customer": null,
			//     "status": {
			//         "status": "ACCEPTED",
			//         "triggerTime": "2019-08-30T02:13:35.248+0000",
			//         "checklistValues": {},
			//         "updatedByUser": false,
			//         "receiveTime": "2019-08-30T02:13:39.857+0000",
			//         "location": null,
			//         "actor": {
			//             "id": "onehealth-devo/0349681387"
			//         },
			//         "assignedUser": {
			//             "carrierClientId": "onehealth-devo",
			//             "userId": "0349681387"
			//         },
			//         "vehicleStatus": null
			//     }
			// }

			let path = '/task/'+taskId
			let result = await LocusApi.requestPromise(path, {}, 'GET');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomError(ex);
		}
	},
	AutoAssignPlan: async (plan, locusBatchId, locusPlanId) => {
		try{
			return true;
			//Request
			// data = {
			//   "userMapping": [
			//     {
			//       "tourId": {
			//         "tourId": "tour-1"
			//       },
			//       "assignedUser": {
			//       	"carrierClientId" : "onehealth",
			//         "userId": "locustest"
			//       }
			//     }
			//   ]
			// }
			//response
			let userMapping = [];
			let {tours} = plan;
			for (var i = 0; i < tours.length; i++) {
				let tour = tours[i];
				let visits = tour.visits;
				if(tour.visits[0].type == "USER" && tour.visits[0].sourceId){
					let item = {
						tourId:{
							tourId: tour.id
						},
						assignedUser:{
							carrierClientId: plan.clientId,
							userId:tour.visits[0].sourceId
						}
					}
					userMapping.push(item);
				}
			}

			let path = `/batch/${locusBatchId}/plan/${locusPlanId}/assignment`;
			let result = await LocusApi.requestPromise(path, {userMapping}, 'POST');
			if(result.errorCode){
				throw new CustomError("ProblemData", "vi", result.message);
			}
			return result;
		}catch(ex){
            throw new CustomError(ex);
		}
	}
}
