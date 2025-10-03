'use strict'
const Helper         = require('../../helper/helper');
const Config         = require('../../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('../../constant');
const ErrUtil        = require('../../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('../../helper/log_debug');
const CustomError    = require('../../helper/custom_error');
const request        = require("request");
const cosntApp       = require("../../constant");
//Model
const OrderModel     = require("../../models/order");
const UserModel      = require("../../models/user");
const profileModel   = require("../../models/profile");
const InvoiceModel   = require("../../models/invoice");
const BatchModel     = require("../../models/locus_batch");
const PlanModel      = require("../../models/locus_plan");
const VehicleModel   = require("../../models/locus_vehicle");
const HomebaseModel  = require("../../models/locus_homebase");
const TeamModel      = require("../../models/locus_team");
//Service
const LocusService = require("../../service/locus");

let OrderController = {
	GetList: async (req, res) => {
		try{
            let query = req.query || {};
                query = Helper.DefaultListOption(query);
            let condition = {};

            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    batch_date: { $gte: moment(query.from).format("YYYY-MM-DD")}
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    batch_date: { $lte: moment(query.to).format("YYYY-MM-DD") }
                });
            }

            if(query.batch_date){
                condition['batch_date'] = moment(query.batch_date).format("YYYY-MM-DD");
            }

            if(query.status_plan){
                condition['plan.status'] = query.status_plan;
            }

            if(query.status){
                condition['status'] = query.status;
            }

            if(query.code){
                condition['code'] = query.code;
            }

            let sql  = await LocusService.Batch.ListSql(condition, query);
            console.log("sql ===================");
            console.log(JSON.stringify(sql));
            let list = await BatchModel.Model.aggregate(sql);
			return Helper.successHandler(res, true, 200, {list});
		}catch(ex){
			LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
		}
	},
    GetReport: async (req, res) => {
        try{
            let query = req.query || {};
                query = Helper.DefaultListOption(query);
            let condition = {};
            
            if (query.from) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    batch_date: { $gte: moment(query.from).format("YYYY-MM-DD")}
                });
            }

            if (query.to) {
                if (!condition["$and"]) condition["$and"] = [];
                condition["$and"].push({
                    batch_date: { $lte: moment(query.to).format("YYYY-MM-DD") }
                });
            }

            if(query.status){
                condition['status'] = query.status;
            }

            let count = await BatchModel.Model.count(condition);
            return Helper.successHandler(res, true, 200, {count});

        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    GetDetailByTask: async (req, res) => {
        try{
            let {id} = req.params;
            let batch = await BatchModel.Model.findById(id);
            if(!batch){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin ngày lấy máu này');
            }

            let ListOrderSql = await LocusService.Batch.ListOrderSql(batch.tasks);
            let orders = await OrderModel.Model.aggregate(ListOrderSql);

            return Helper.successHandler(res, true, 200, orders);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    GetDetailByPlan: async (req, res) => {
        try{
            let {id} = req.params;
            let batch = await BatchModel.Model.findById(id);
            if(!batch){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin ngày lấy máu này');
            }

            return Helper.successHandler(res, true, 200, batch);

        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    SentToLocus: async (req, res) => {
        try{
            let {id} = req.params;
            let batch = await BatchModel.Model.findById(id);
            if(!batch){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin ngày lấy máu này');
            }

            if(batch.status != 'new'){
                throw new CustomError('ProblemData', 'vi', 'Batch (Ngày lấy máu) này đã được đăng ký với Locus');
            }

            //Check Batch Date
            let now = moment(new Date()).format("YYYY-MM-DD");
            if(now > batch.batch_date){
                throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ do quá hạn');
            }

            let ListOrderSql = await LocusService.Batch.ListOrderSqlByStatus(batch.tasks);
            let orders = await OrderModel.Model.aggregate(ListOrderSql);

            let homebase = await HomebaseModel.GetCurrent();
            let team = await TeamModel.GetCurrent();
            let data = {};
                data['homebaseId'] = homebase._id;
                data['teamId']     = team._id;
                data['tasksDate']  = batch.batch_date;
                data['inputTasks'] = [];

            for (let i = 0; i < orders.length; i++) {
                let order = orders[i];
                let task = {
                    "taskId": order._id,
                    "taskType": "DROP",
                    "lineItems":[{
                        id: order.service._id,
                        name: order.service.title,
                        quantity:1
                    }],
                    "contactPoint": {
                        name: order.first_name + " " + order.last_name,
                        number: order.phone
                    },
                    "locationAddress":{
                        formattedAddress: order.takeblood_info.address,
                        pincode:700000,
                        city: "Hồ Chí Minh"
                    },
                    "latLng":{
                        lat: order.takeblood_info.lat,
                        lng: order.takeblood_info.lng
                    },
                    "slot": {
                        start: batch.batch_date + "T07:00:00.000+0700",
                        end: batch.batch_date + "T11:00:00.000+0700",
                    },
                    "transactionDuration": 1200,
                    "volume": {
                        value:1,
                        unit: "ITEM_COUNT"
                    },
                    "amountTransaction": {
                        amount: {
                            amount: order.service.price
                        },
                        exchangeType: order.payment_type == 1 ? "COLLECT" : "NONE"
                    }
                }

                data['inputTasks'].push(task);
            }
            
            let sent = await LocusService.Batch.Create(batch.code, data);
            if(sent){
                await BatchModel.Model.updateOne({_id: batch._id}, {status: 'sent'});
                await OrderModel.Model.updateMany({_id: {$in: batch.tasks}, status: 2}, {$set: {'order_status': 'reg_locus', 'status': 2}});
                await OrderModel.Model.updateMany({_id: {$in: batch.tasks}, status: 1}, {$set: {'order_status': 'expired', 'status': 1}});
            }

            return Helper.successHandler(res, true, 200, {batch: batch, data: data });
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    CreatePlan: async (req, res) => {
        try{
            let {id} = req.params;
            let {shipper_ids} = req.body.one_health_msg;

            let batch = await BatchModel.Model.findById(id);
            let vehicle = await VehicleModel.Model.findOne({vehicle_type: "BIKE", "locus_meta.id.modelId": {$exists: true}}).sort({create_time: -1});
            if(!vehicle){
                throw new CustomError('ProblemData', 'vi', 'Vui lòng cài đặt phương tiện');
            }

            if(!batch){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin ngày lấy máu này');
            }

            if(!shipper_ids){
                throw new CustomError('ProblemData', 'vi', 'Danh sách nhân viên đi lấy máu không được để trống');
            }

            //Check Batch Date
            let now = moment(new Date()).format("YYYY-MM-DD");
            if(now > batch.batch_date){
                throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ do quá hạn');
            }

            let ListOrderSql = await LocusService.Batch.ListOrderSqlByStatus(batch.tasks);
            let orders = await OrderModel.Model.aggregate(ListOrderSql);

            let plan_tasks = [];
            let homebase = batch.homebase ? batch.homebase : await HomebaseModel.GetCurrent();
            let team = batch.team ? batch.team : await TeamModel.GetCurrent();
            let data = {};
                data['homebaseId'] = homebase._id;
                data['teamId']     = team._id;
                data['tasksDate']  = batch.batch_date;
                data['inputTasks'] = [];


            for (let i = 0; i < orders.length; i++) {
                let order = orders[i];
                    plan_tasks.push(order._id);
                let {time_appointment, date_appointment} = order.takeblood_info;
                    time_appointment  = time_appointment ? time_appointment : "10:00";
                    date_appointment  = moment(date_appointment).format("YYYY-MM-DD");
                let start_slot = moment(date_appointment + "T" + time_appointment + ":00.000+0700");
                let end_slot   = moment(start_slot).add("40", "minutes");

                //Patient Info
                let patient_string = "Bệnh nhân: "+order.profile.name;
                if(order.profile.phone) patient_string += " ("+order.profile.phone+")";
                    patient_string += order.profile.sex == "male" ? " - Giới tính: Nam" : " - Giới tính: Nữ";
                    patient_string +=" - Ngày sinh: " + moment(order.profile.birthday).format("YYYY-MM-DD");

                let task = {
                    "taskId": order.takeblood_info.locus_task_id || order.code,
                    "taskType": "PICKUP",
                    "lineItems":[{
                        id: order.service._id,
                        name: order.service.title,
                        quantity:1
                    }],
                    "contactPoint": {
                        name: order.first_name + " " + order.last_name,
                        number: order.phone
                    },
                    "locationAddress":{
                        formattedAddress: order.takeblood_info.address,
                        pincode:700000,
                        city: "Hồ Chí Minh"
                    },
                    "latLng":{
                        lat: order.takeblood_info.lat,
                        lng: order.takeblood_info.lng
                    },
                    "slot": {
                        start: start_slot,
                        end: end_slot 

                    },
                    "transactionDuration": 1800,
                    "volume": {
                        value:1,
                        unit: "ITEM_COUNT"
                    },
                    "amountTransaction": {
                        amount: {
                            amount: order.service.price
                        },
                        exchangeType: order.payment_type == 1 ? "COLLECT" : "NONE"
                    },
                    "skills":order.takeblood_info.skills,
                    "appFields": {
                        "items": [
                            {
                                "item": patient_string,
                                "format": "TEXT",
                                "additionalValues": {}
                            },
                        ]
                    }
                }

                data['inputTasks'].push(task);
            }
            
            if(batch.status == 'NEW'){
                let sent = await LocusService.Batch.Create(batch.code, data);
                if(!sent){
                    throw new CustomError('ProblemData', 'vi', 'Quá trình đăng ký tập đơn hàng với locus không thành công');
                }
            }
            
            await BatchModel.Model.updateOne({_id: batch._id}, {status: 'SENT'});

            //------ Create Plan ------
            let plan = await LocusService.Batch.CreatPlan(batch, plan_tasks, shipper_ids);
            if(!plan){
                throw new CustomError('ProblemData', 'vi', 'Quá trình đăng ký lập Plan với locus không thành công');
            }
            //-------------------------
            
            await OrderModel.Model.updateMany(
                {_id: {$in: plan_tasks}, status: 2}, 
                {
                    $set: {
                        'order_status': 'reg_locus', 
                        'status': 2,
                        'takeblood_info.plan': plan._id,
                        'takeblood_info.locus_status': "RECEIVED"
                    }
                }
            );

            await OrderModel.Model.updateMany({_id: {$in: batch.tasks}, status: 1}, {$set: {'order_status': 'expired', 'status': 1}});

            return Helper.successHandler(res, true, 200, {batch: batch, data: data });
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    GetListOrderUnPlaned: async (req, res) => {
        try{
            let {plan_id} = req.params;
            let plan = await PlanModel.Model.findById(plan_id);
            if(!plan){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin plan ngày lấy máu này');
            }
            let batch = await BatchModel.Model.findById(plan.batch);
            let un_planed_tasks = batch.tasks.filter(function(obj) { return plan.tasks.indexOf(obj) == -1; });
            let fields = {
                "_id": 1,
                "code": 1,
                "payment_type": 1,
                "phone": 1,
                "first_name": 1,
                "last_name": 1,
                "takeblood_info": 1,
                "total_credit": 1,
                "credit": 1,
                "discount": 1,
                "status": 1,
                "order_status": 1,
            };

            let list = await OrderModel.Model.find({_id: {$in: un_planed_tasks}})
                             .select(fields);
            return Helper.successHandler(res, true, 200, list);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }
}

module.exports = OrderController;