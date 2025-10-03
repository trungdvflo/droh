const Config            = require("../../../config/config.json");
const LogDebug          = require('../../../helper/log_debug');
const CustomError       = require('../../../helper/custom_error');
const Helper            = require("../../../helper/helper");
const moment            = require("moment");
const OrderModel        = require("../../../models/order");
const PlanModel         = require("../plan/plan.model");
const UserModel         = require("../../../models/user");
const OrderHistoryModel = require("../../../models/order_history");
const CallbackService   = require("./callback.service");

module.exports = {
	TaskUpdate: async (req, res, next) => {
		try{
			//TASK_STATUS_UPDATE, TASK_ETA_UPDATE, TASK_PAYMENT_UPDATE, TASK_LINE_ITEM_TRANSACTION_UPDATE
			/*
				{
					"task":{
						"taskId": "string (required)",
						"status": {
							"status": "RECEIVED, WAITING, ACCEPTED, STARTED, COMPLETED, CANCELLED, ERROR",
							"actor": { "id": "id user update status"},
							"triggerTime": "date-time",
							"checklistValues": {"cancellationReason": ""}
						},
						"taskGraph": {
							"visits": [{
								"trackLink": "sh link",
								"visitStatus": {
									"checkListValues": {
										"signature": ""
									}
								}
							}]
						}
					}
				}
			*/
			let data = req.body;
			LogDebug.debug(data);	
			let {task} = data;
			if(!task) throw new CustomError('InvalidFormat', 'en', 'Invalid Format');

			let order = await OrderModel.Model.findOne({"takeblood_info.locus_task_id": task.taskId});
			if(!order){
				throw new CustomError('ProblemData', 'en', 'Order not exists');
			}

			// if(order.status == 5 || order.status == 6){
			// 	return Helper.ResponseFormat(res, true, task);
			// }

			order.takeblood_info.locus_task = task;
			// if(task.status.status == "COMPLETED"){
			// 	order.status = 5;//done
			// 	order.order_status = "done";
			// }

			// if(task.status.status == "CANCELLED"){
			// 	order.status = 6;//Cancel
			// 	order.order_status = "cancel";
			// }

			order.takeblood_info.locus_status = task.status.status;
			order.takeblood_info.locus_meta = task;

			//----- Update Visits ------
			if(task.taskGraph.visits){
				order.takeblood_info.visits = UpdateVisitsFeild(task.taskGraph.visits);
			}
			//--------------------------

			if(task.status.status != "RECEIVED" &&  task.status.status != "WAITING"){
				//Get detail
				// let detail_task = await CallbackService.GetTaskDetail(task.taskId);
				// order.takeblood_info.locus_meta = detail_task;

				if(!order.takeblood_info.shipper || order.takeblood_info.shipper == null){
					let user = await UserModel.Model.findOne({"shipper_info.locus_user_id": task.assignedUser.userId});
					order.takeblood_info.shipper = user._id;
				}
			}

			//Update Plan in status Assining
			if(task.status.status == 'WAITING'){
				UpdateAssignPlanStatus(order.takeblood_info.plan, task.planId.planId);
			}

			await OrderModel.Model.findOneAndUpdate({_id: order._id}, order);
			//Send noti
			CallbackService.SendNotyChangeOrderStatus(order, task.statusUpdates);
			//Save history
			UpdateOrderHistory(order, task);

			return Helper.ResponseFormat(res, true, task);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	PlanUpdate: async (req, res, next) => {
		//RECEIVED, PLANNING, PLANNED, FROZEN, ASSIGNING
		
			// {
			// 	eventType: {
			// 		type: "PLAN_STATUS_UPDATE"
			// 	},
			// 	planId: {
			// 		clientId: "onehealth-devo",
			// 		batchId: "5d6e22d30611b40e6db056bf",
			// 		planId: "5d6e2637ba56151ab261ff93"
			// 	},
			// 	status: "PLANNED",
			// 	timestamp: "2018-06-08T700:00:15.234Z"
			// }
		 
		try{
			let data = req.body;
			LogDebug.debug(data);

			if(!data || !data.planId || !data.status){
				throw new CustomError('InvalidFormat', 'en', 'Invalid Format');
			}

			let plan = await PlanModel.Model.findOne({"locus_plan_id":data.planId.planId});
			if(!plan){
				throw new CustomError('ProblemData', 'en', 'Plan not exists');
			}

			//Call api to update locus_meta
			let detail_plan = await CallbackService.GetPlanDetail(data.planId.batchId, data.planId.planId);


			await PlanModel.Model.findOneAndUpdate({_id: plan._id}, {status: data.status, locus_meta: detail_plan});

			//Auto Assign if status is Planed && unllocated = 0
			if(data.status == "PLANNED" && detail_plan.unassignedTasks.length == 0){
				let assign = await CallbackService.AutoAssignPlan(data.planId.batchId, data.planId.planId);
			}
			//if unllocated task notify to CS

			return Helper.ResponseFormat(res, true, data);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}

async function UpdateAssignPlanStatus (locusPlanId, newLocusPlanId){
	try{
		let plan = await PlanModel.Model.findOne({"locus_plan_id":locusPlanId});
		if(!plan || plan.status == "ASSIGNING"){
			return false;
		}
		let update = {locus_plan_id: plan._id}

		//IF PLAN is change with locus
		if(plan.locus_plan_id != newLocusPlanId){
			update.locus_plan_id = newLocusPlanId;
		}

		let detail_plan = await CallbackService.GetPlanDetail(plan.batch, update.locus_plan_id);
			update.locus_meta = detail_plan;
			update.status = detail_plan.status;
		await PlanModel.Model.findOneAndUpdate({_id: plan._id}, update);
	}catch(ex){
		LogDebug.error(ex);
	}
}

function UpdateVisitsFeild (locus_visits){
	try{
		var visits = [];
		for (var i = 0; i < locus_visits.length; i++) {
			let {
				tripId, 
				trackLink, 
				amountTransaction, 
				statusUpdates, 
				id, 
				visitStatus
			} = locus_visits[i];

			let visit = {
				tripId: tripId ? tripId: '',
				trackLink: trackLink ? trackLink :'',
				amountTransaction: amountTransaction ? amountTransaction : {},
				statusUpdates: statusUpdates ? statusUpdates : [],
				id: id ? id : '',
				visitStatus: visitStatus ? {
								receiveTime: visitStatus.receiveTime ? visitStatus.receiveTime : '',
								triggerTime: visitStatus.triggerTime ? visitStatus.triggerTime : '',
								checklistValues: visitStatus.checklistValues,
								status: visitStatus.status,
							} : {}
			}

			visits.push(visit);
		}
		console.log("visits================");
		console.log(visits);
		return visits;
	}catch(ex){
		LogDebug.error(ex);
	}
}


async function UpdateOrderHistory(order, task){
	try{
		//"RECEIVED, WAITING, ACCEPTED, STARTED, COMPLETED, CANCELLED, ERROR"
		let order_history = {
			user: null,
			order: order._id,
			note: "",
			description: "",
			source:"locus",
			type:"LOCUS_CHANGE_STATUS"
		};
		let userId = task.status.assignedUser.userId;

		switch(task.status.status){
			case "RECEIVED":
				order_history.description = "Locus: Đã nhận đơn hàng";
				break;
			case "WAITING":
				order_history.description = "Locus: Trạng thái chờ nhân viên nhận đơn hàng";
				if(userId){
					let shipper = await UserModel.Model.findOne({
						staff_type:"SHIPPER",
						"shipper_info.locus_user_id": userId
					});
					order_history.description = "Locus: Trạng thái chờ nhân viên "+shipper.first_name+"("+shipper.username+") nhận đơn hàng";
				}
				break;
			case "ACCEPTED":
				order_history.description = "Locus: Nhân viên đã nhận đơn hàng";
				if(userId){
					let shipper = await UserModel.Model.findOne({
						staff_type:"SHIPPER",
						"shipper_info.locus_user_id": userId
					});
					console.log("userId =======", userId);
					console.log("shipper =======", shipper);
					order_history.description = "Locus: Nhân viên "+shipper.first_name+"("+shipper.username+") đã nhận đơn hàng";
				}
				break;
			case "STARTED":
				order_history.description = "Locus: Nhân viên đã bắt đầu đi/bắt đầu về bệnh viện";
				break;
			case "COMPLETED":
				order_history.description = "Locus: Đơn hàng đã hoàn thành";
				break;
			case "CANCELLED":
				var reason = task.status.checklistValues;
					reason = reason && reason["cancellation-reason"] ? reason["cancellation-reason"] : reason["cancellationReason"];
				order_history.description = "Locus: Đơn hàng đã bị huỷ - " + reason;
				order_history.note = "Locus: " + reason;
				order_history.type = "LOCUS_CANCEL";
				break;
			case "ERROR":
				order_history.description = "Locus: Đơn hàng đã bị sự cố";
				break;
			default:
				break;
		}
		OrderHistoryModel.Model.create(order_history);
	}catch(ex){
		LogDebug.error(ex);
	}
}

				