'use strict'
const Helper            = require('../../helper/helper');
const Config            = require('../../config/config.json')
const moment            = require('moment');
const formatCurrency    = require("format-currency");
const Constant          = require('../../constant');
const ErrUtil           = require('../../error_code');
const limit             = Config.paging_option.limit || 25;
const LogDebug          = require('../../helper/log_debug');
const CustomError       = require('../../helper/custom_error');
const request           = require("request");
const cosntApp          = require("../../constant");
//Model
const OrderModel        = require("../../models/order");
const UserModel         = require("../../models/user");
const profileModel      = require("../../models/profile");
const InvoiceModel      = require("../../models/invoice");
const ServiceModel      = require("../../models/health_service");
const ImageModel        = require("../../models/image");
const InvoiceService    = require("../../service/invoice");
const BatchModel        = require("../../models/locus_batch");
const PlanModel         = require("../../models/locus_plan");
const HomebaseModel     = require("../../models/locus_homebase");
const TeamModel         = require("../../models/locus_team");
const OrderHistoryModel = require("../../models/order_history");
//Service
const LocusService = require('../../service/locus');

let OrderController = {
	GetList: async (req, res) => {
		try{
			//?status=2&page=1&from=2019-07-30T17:00:00.000Z&to=2019-07-31T16:59:59.000Z&phone=backend01
			let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = 'take_blood';
            condition['$and']         = [];
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['order_status']  = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }

            if(query.order_status){
            	condition['order_status'] =query.order_status;
            }

            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.shipper) {
                let userFind = await UserModel.Model.findOne({ username: query.shipper })
                if (!userFind) throw new CustomError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['takeblood_info.shipper'] = userFind._id;
            }

            if (query.from) {
                let cond = {};
                    cond['$and'] = [];
                cond["$and"].push({
                    created_time: { $gte: new Date(query.from) }
                });

                cond["$and"].push({
                    created_time: { $lte: new Date(query.to) }
                });
                condition['$and'].push(cond);
            }
            if (query.batch_date) {
                let batch_date_to = moment(query.batch_date).add(1, "d");
                let cond = {};
                    cond['$and'] = [];
                cond["$and"].push({
                    'takeblood_info.date_appointment': { $gte: new Date(query.batch_date) }
                });

                cond["$and"].push({
                    'takeblood_info.date_appointment': { $lt: new Date(batch_date_to) }
                });
                condition['$and'].push(cond);
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            if (query.order_status) {
                condition['order_status'] = query.order_status;
            }

            console.log("SQL ==========");
            console.log(JSON.stringify(condition));
			let sql  = LocusService.Order.OrderListSql(condition, query);
			let list = await OrderModel.Model.aggregate(sql);
			return Helper.successHandler(res, true, 200, {
                list: list
            });

		}catch(ex){
			LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
		}
	},
    GetReport: async (req, res) => {
        try{
            //?status=2&page=1&from=2019-07-30T17:00:00.000Z&to=2019-07-31T16:59:59.000Z&phone=backend01
            let query = req.query || {};
            query = Helper.DefaultListOption(query);

            let condition = {};
            condition['categoryType'] = 'take_blood';
            condition['$and']         = [];
            // condition['code']          = false;
            // condition['invoice']       = false;
            // condition['order_status']  = false;
            // condition['user_confirm']  = false;
            // condition['user']          = false;
            // condition['service']       = false;
            // condition['$and']          = false;
            // condition['$payment_type'] = false;

            if (query.code) condition['code'] = query.code;

            if (query.inv_code) {
                let inv = await InvoiceModel.Model.findOne({ code: query.inv_code.toUpperCase() })
                if (!inv) throw new CustomError('ProblemData', 'vi', 'Mã hóa đơn không đúng');
                condition['invoice'] = inv._id;
            }

            if(query.order_status){
                condition['order_status'] =query.order_status;
            }

            if (query.username_confirm) {
                let userConfirm = await UserModel.Model.findOne({ username: query.username_confirm })
                if (!userConfirm) throw new CustomError('ProblemData', 'vi', 'Tài khoản xác nhận không đúng');
                condition['user_confirm'] = userConfirm._id;
            }

            if (query.username) {
                let userFind = await UserModel.Model.findOne({ username: query.username })
                if (!userFind) throw new CustomError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['user'] = userFind._id;
            }

            if (query.shipper) {
                let userFind = await UserModel.Model.findOne({ username: query.shipper })
                if (!userFind) throw new CustomError('ProblemData', 'vi', 'Tài khoản không đúng');
                condition['takeblood_info.shipper'] = userFind._id;
            }

            // if (query.from) {
            //     if (!condition["$and"]) condition["$and"] = [];
            //     condition["$and"].push({
            //         created_time: { $gte: new Date(query.from) }
            //     });
            // }

            // if (query.to) {
            //     if (!condition["$and"]) condition["$and"] = [];
            //     condition["$and"].push({
            //         created_time: { $lte: new Date(query.to) }
            //     });
            // }
            

            if (query.from) {
                let cond = {};
                    cond['$and'] = [];
                cond["$and"].push({
                    created_time: { $gte: new Date(query.from) }
                });

                cond["$and"].push({
                    created_time: { $lte: new Date(query.to) }
                });
                condition['$and'].push(cond);
            }
            if (query.batch_date) {
                let batch_date_to = moment(query.batch_date).add(1, "d");
                let cond = {};
                    cond['$and'] = [];
                cond["$and"].push({
                    'takeblood_info.date_appointment': { $gte: new Date(query.batch_date) }
                });

                cond["$and"].push({
                    'takeblood_info.date_appointment': { $lt: new Date(batch_date_to) }
                });
                condition['$and'].push(cond);
            }

            if (query.payment && (query.payment == 'postpaid' || query.payment == 'prepay')) {
                condition['payment_type'] = query.payment == 'postpaid' ? 1 : 2;
            }

            if (query.order_status) {
                condition['order_status'] = query.order_status;
            }

            let count = await OrderModel.Model.count(condition);
            return Helper.successHandler(res, true, 200, {count});

        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    UpdateStatusById: async (req, res) => {
        try{
            let {id} = req.params;
            let data = req.body.one_health_msg;
            let user = req.user;
            let new_status = data.order_status;

            let root = false;
            // if (user && user.username == "sysadmin") {
            //     root = true;
            // }

            let order = await OrderModel.Model.findById(id);
            if(!order || order.categoryType != 'take_blood'){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy đơn hàng');
            }

            if (new_status == 'registed' 
                || new_status == 'call_regis' 
                || new_status == 'reg_locus') {
                order.user_confirm = user._id;
                order.confirm_time = new Date();
            }

            if(order.order_status == 'cancel' && new_status != 'refund' && !root){
                throw new CustomError('ProblemData', 'vi', 'Đơn hàng này đã huỷ không thể thay đổi trạng thái');
            }

            if(order.order_status == 'done' && new_status != 'refund' && !root){
                throw new CustomError('ProblemData', 'vi', 'Đơn hàng này đã hoàn thành không thể thay đổi trạng thái');
            }

            let order_history = {
                user: user._id,
                order:order._id,
                description: "",
                note: data.history_note ? data.history_note : "",
                source: "admin",
                type:"CHANGE_STATUS"
            }
            switch(new_status){
                case 'draft':
                    order.status = 1;
                    order_history.description = "Admin: Mới tạo";
                    break;
                case 'expired':
                    order.status = 1;
                    order_history.description = "Admin: Đơn hàng hết hạn do không xác nhận trước khi lên Plan";
                    break;
                case 'wait_regis':
                    order.status = 2;
                    order_history.description = "Admin: Chờ xác nhận";
                    break;
                case 'call_regis':
                    order.status = 2;
                    order_history.description = "Admin: Đã gọi điện xác nhận";
                    break;
                case 'registed':
                    order.status = 2;
                    order_history.description = "Admin: Đã xác nhận";
                    break;
                case 'reg_locus':
                    order.status = 2;
                    order_history.description = "Admin: Đã đăng ký Locus ";
                    break;
                case 'cancel':
                    order.status = 4;
                    // if(order.order_status == 'registed' 
                    //     || order.order_status == 'reg_locus'){
                    //     throw new CustomError('ProblemData', 'vi', 'Đơn hàng đã xác nhận không thể huỷ');
                    // }
                    order_history.description = "Admin: Trạng thái sang huỷ";
                    order_history.type = "CANCEL";
                    break;
                case 'done':
                    order.status = 5;
                    order_history.description = "Admin: Trạng thái sang hoàn thành";
                    break;
                case 'refund':
                    order.status = 4;
                    order_history.description = "Admin: Trạng thái sang hoàn tiền";
                    break;
                default: 
                    break;
            }

            order.order_status = new_status;
            // console.log("status", order.status);
            // console.log("order_status",  order.order_status);
            await OrderModel.Model.findOneAndUpdate({_id: order._id}, order, {new: true});

            //History
            OrderHistoryModel.Model.create(order_history);

            // Check change paid invoice
            let invoice = await InvoiceModel.Model.findById(order.invoice);
            if ( data.paid == true && invoice.status == "new" && order.order_status == "done") {
                let updatePaid = await InvoiceModel.Model.update(
                  {
                    _id: invoice._id
                  },
                  {
                    status: "paid",
                    user_paid: user._id,
                    paid_from_admin: true
                  }
                );
                console.log("updatePaid ==", updatePaid);
            }

            Helper.successHandler(res, true, 200, order);

            if(order.order_status != 'cancel'){
                return true;
            }

            //------- Check Refund --------
            if (invoice.payment == "postpaid" && invoice.status != "cancel") {
                let updatePaid = await InvoiceModel.Model.updateOne({_id: invoice._id},{status: "cancel"});
                console.log("updatePaid cancel ==", updatePaid);
            }

            if (invoice && invoice.status == "paid" && invoice.cashType == "out" && !invoice.isRefund) {
                let refundInvoice = CreateInvoice(
                    "refund_service",
                    "in",
                    "prepay",
                    invoice.totalMoney,
                    invoice.totalCredit,
                    req.user._id,
                    order.user
                );

                refundInvoice.invoiceRefund = invoice._id;
                refundInvoice.service       = invoice.service;
                refundInvoice.order         = invoice.order;

                let newInvoice = await InvoiceModel.Model.create(refundInvoice);
                if (newInvoice) {
                    var result = await InvoiceService.PaymentInvoice(newInvoice._id);
                    if (result) {
                        console.log("result == ", result);
                        result = await InvoiceModel.Model.updateOne({_id: invoice._id},{ isRefund: true});
                        console.log(result);
                    }
                }
            }
            //-----------------------------
            
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    GetDetailByCode: async (req, res) => {
        try{
            let {code} = req.params;
            
            let order = await OrderModel.Model.findOne({code: code});
            if(!order){
                throw new CustomError('ProblemData', 'vi', 'Không tồn tại đơn hàng');
            }

            let user_field = {
                _id :1, 
                first_name: 1, 
                last_name : 1,
                type:1,
                username:1,
                sex:1,
                avatar:1,
                shipper_info:1
            }

            let user    = await UserModel.Model.findById(order.user).select(user_field);
            let profile = await profileModel.Model.findById(order.profile)
                                                  .select({_id:1, first_name:1, last_name:1, name:1, phone: 1, sex:1, birthday:1});
            let shipper = null;

            if(order.takeblood_info.shipper){
                shipper = await UserModel.Model.findById(order.takeblood_info.shipper).select(user_field) 
            }

            let service = await ServiceModel.Model.findById(order.service);
            //Invoice
            let invoice = await InvoiceModel.Model.findById(order.invoice);

            //Feedback
            let feedback = {
                content: order.takeblood_info.feedback.content,
                rating: order.takeblood_info.feedback.rating,
                list_img: order.takeblood_info.feedback.list_img,
                list_images:[]
            }
            if(feedback.list_img[0]){
                let list_imgs = [];
                for (var i = 0; i < feedback.list_img.length; i++) {
                    let img = await ImageModel.Model.findById(feedback.list_img[i]);
                    feedback.list_images.push(Config.image.url + img.url);
                }
            }

            //Proof
            let visits = order.takeblood_info.visits ? order.takeblood_info.visits : false;
            //History
            let history = await OrderHistoryModel.Model.aggregate([
                {
                    $match: {
                        order: order._id
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField:"user",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                { $unwind: { path: "$users", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        type: 1, 
                        note:1,
                        description:1,
                        created_time:1,
                        source:1,
                        "users.name":1,
                        "users.first_name":1,
                        "users.last_name":1,
                        "users.sex":1,
                        "users.username":1
                    }
                }
            ]);

            let result = {order, user, shipper, service, feedback, visits, invoice, profile, history};
            return Helper.successHandler(res, true, 200, result);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    }, 
    NewBatchUnAssigned: async (req, res) => {
        try{
            let data = req.body.one_health_msg;
            let user = req.user;

            if(!data.plan_id || !data.list_code || !data.date){
                throw new CustomError('ProblemData', 'vi', 'Thiếu thông tin');
            }

            //Check Plan status
            let plan = await PlanModel.Model.findById(data.plan_id);
            if(!plan){
                throw new CustomError('ProblemData', 'vi', 'Plan cũ không tồn tại');
            }

            if(plan.status != "ASSIGNING"){
                throw new CustomError(
                    'ProblemData', 
                    'vi', 
                    'Kế hoạch (Plan) này vẫn chưa Assigned.Vui lòng chỉnh sửa trên hệ thống Locus.');
            }

             //------- Check Day Of week ---- 
            let list_date   = [0];
            let day_of_week = moment(data.date).day();
            var allow = true;
            list_date.forEach(item => {
              if (item == day_of_week) allow = false;
            });

            if (!allow){
                throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
            }
            //------- End Check Day Of week ---- 

            //------- Check 2 week ------
            let end_date = moment().startOf('week').add(13, 'days');
            if (moment(data.date) > end_date) {
              throw new CustomError('ProblemData', 'vi', "Bạn chỉ được phép đặt lịch hẹn trước ngày " + end_date.format("DD/MM/YYYY"));
            }
            //---------------------------
            
            //Check Batch date
            let date =  moment(data.date).format("YYYY-MM-DD");
            let new_batch = await BatchModel.Model.findOne({batch_date: date, status:"NEW"});

            let orders = await OrderModel.Model.find({"takeblood_info.batch": plan.batch, "code": {$in: data.list_code}});
            if(!orders || orders.length == 0){
                throw new CustomError('ProblemData', 'vi', 'Các đơn hàng này đã được xử lý hoặc không tồn tại');
            }
            if(!new_batch){
                new_batch = {
                    batch_date: date,
                    status: "NEW",
                    tasks:[],
                    note: "Tập xử lý đơn Unllocated"
                }
            }
            
            if(!new_batch.note) new_batch.note = "Các đơn chuyển tới";
            for (var i = 0; i < orders.length; i++) {
                if(!new_batch.tasks.includes(orders[i]._id)){
                    new_batch.tasks.push(orders[i]._id);
                    new_batch.note += ", " + orders[i].code;
                }
            }
            //create or edit
            if(new_batch._id){
                await BatchModel.Model.updateOne({_id: new_batch._id}, new_batch);
            }else{
                new_batch = await BatchModel.Model.create(new_batch);
            }
            
            //Update 
            await OrderModel.Model.updateMany(
                {
                    "takeblood_info.batch": plan.batch, 
                    "code": { $in: data.list_code }
                }, 
                { 
                    "takeblood_info.batch": new_batch._id,
                    "takeblood_info.date_appointment": new Date(date)
                }
            );

            return Helper.successHandler(res, true, 200, new_batch);

        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    ListTime: async (req, res) => {
        try{
            let data = req.query;
            let user = req.user;

            if(!data.appoint_date){
                throw new CustomError('InvalidFormat', 'vi');
            }

            var result = await Helper.RequestPromise({
                url: Config.droh_api + '/take_blood/times',
                method: "GET",
                body: {},
                qs: {
                    appoint_date: data.appoint_date
                  },
                json: true,
                headers: {
                    oh_token: user.token
                }
            });

            if(!result.result || result.result == "false"){
                throw new CustomError("ProblemData", "vi", result.error.message);
            }

            return Helper.successHandler(res, true, 200, result.one_health_msg);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    Create: async (req, res) => {
        try{
            let data = req.body.one_health_msg;
            let user = req.user;

            if(!data.user){
                throw new CustomError('InvalidFormat', 'vi');
            }

            if(!data || !data.service || !data.takeblood_info){
                throw new CustomError('InvalidFormat', 'vi');
            }

            if(!data.takeblood_info.lat 
                || !data.takeblood_info.lng 
                || !data.takeblood_info.date_appointment 
                || !data.takeblood_info.address 
                || !data.takeblood_info.time_appointment){
                throw new CustomError('InvalidFormat', 'vi', 'Thông tin lấy máu không đủ');
            }

            if(data.takeblood_info.lat == 0 || data.takeblood_info.lng == 0){
                throw new CustomError('InvalidFormat', 'vi', 'Không xác định được vị trí của bạn');
            }

            if (data.payment_type != 1 && data.payment_type != 2){
                throw new CustomError('ProblemData', 'vi', 'Phương thức thanh toán không hợp lệ');
            }

            data.platform = "admin";
            var result = await Helper.RequestPromise({
                url: Config.droh_api + '/take_blood/order',
                method: "POST",
                body: {
                    one_health_msg: data
                },
                qs: {},
                json: true,
                headers: {
                    oh_token: user.token
                }
            });

            if(!result.result || result.result == "false"){
                throw new CustomError("ProblemData", "vi", result.error.message);
            }

            return Helper.successHandler(res, true, 200, result.one_health_msg);

        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    ChangeBatch: async (req, res) => {
        try{
            let data = req.body;
            let user = req.user;

            if(!user){
                throw new CustomError('InvalidFormat', 'vi');
            }

            if(!data || !data.order_id || !data.batch || !data.batch_date || !data.time_appointment){
                throw new CustomError('ProblemData', 'vi', 'Thông tin gửi lên không đủ');
            }

            let order = await OrderModel.Model.findById(data.order_id);
            if(!order){
                throw new CustomError('ProblemData', 'vi', 'Không tồn tại đơn hàng');
            }

            var homebase = await HomebaseModel.GetCurrent();
            var team     = await TeamModel.GetCurrent();

            let batch_to = null;

            /* === if new Create batch === */
            if((!data.batch._id || data.batch.id == "") && data.batch.action == "CREATE"){
                //func here
                batch_to = await BatchModel
                                            .Model
                                            .create({
                                                batch_date:(moment(data.batch_date).format("YYYY-MM-DD")).toString(),
                                                team: team._id,
                                                homebase: homebase._id
                                            });
            }else{
                batch_to = await BatchModel.Model.findById(data.batch._id);
                if(!batch_to){
                    throw new CustomError('ProblemData', 'vi', 'Không tồn tại tập đơn hàng được chuyển đến');
                }
            }

            if(batch_to.status != "NEW"){
                throw new CustomError('ProblemData', 'vi', 'Không hợp lệ.Tập đơn hàng này đã lên plan');
            }
            let batch_from = await BatchModel.Model.findById(order.takeblood_info.batch);
            if(!batch_from){
                throw new CustomError('ProblemData', 'vi', 'Không tồn tại tập đơn hàng được chuyển đi');
            }

            /* ==== Add order to batch_to === */
            //----- Batch ----
            batch_to.tasks.push(order._id);
            await BatchModel.Model.updateOne({_id: batch_to._id}, batch_to);
            //----------------
            /* ==== End Add order to batch_to === */


            //===== Remove order from batch_from =====
            //----- Batch -----
            batch_from.tasks = batch_from.tasks.filter(task => task.toString() != order._id.toString());
            batch_from.remove_tasks.push(order._id);
            await BatchModel.Model.updateOne({_id: batch_from._id}, batch_from);
            //-----------------

            //----- Plan -----
            if(order.takeblood_info.plan){
                let plan = await PlanModel.Model.findById(order.takeblood_info.plan);
                plan.tasks = plan.tasks.filter(task => task.toString() != order._id.toString());
                plan.remove_tasks.push(order._id);

                //Order
                let locus_task_arr = order.code.split("-");
                let new_task_id = locus_task_arr.length == 2 
                                    ? locus_task_arr[0] + "-" + (parseInt(locus_task_arr[0]) + 1)
                                    : locus_task_arr[0] + "-1";
                let list_locus_tasks = order.takeblood_info.list_locus_tasks ? order.takeblood_info.list_locus_tasks : [order.code];
                    list_locus_tasks.push(new_task_id);

                order.takeblood_info.list_locus_tasks = list_locus_tasks;
                order.takeblood_info.locus_task_id = new_task_id;
            }
            //----------------
            //===========================================

            //=====Update Order =====
            order.takeblood_info.date_appointment = new Date(data.batch_date);
            order.takeblood_info.time_appointment = data.time_appointment;
            order.takeblood_info.batch = batch_to._id;
            order.takeblood_info.plan = null;
            order.takeblood_info.locus_status = "WAIT_REGIS";
            order.order_status = "registed";
            order.status = 2;
            //=======================

            //===== Save History ======
             let order_history = {
                user: user._id,
                order:order._id,
                description: "Admin: Chuyển từ tập: " +batch_from.code + " đến " + batch_to.code,
                note: "",
                source: "admin",
                type:"CHANGE_BATCH"
            }
            //========================
            //History
            OrderHistoryModel.Model.create(order_history).then();
            await OrderModel.Model.updateOne({_id: order._id}, order);

            return Helper.successHandler(res, true, 200, batch_to);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    ReportFeedbackList: async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0, report: null };
            let dataExport = {
                date_from: Helper.converDateToVnTime(new Date(query.from) || new Date().toString()),
                date_to: Helper.converDateToVnTime(new Date(query.to) || new Date().toString()),
                list: []
            };
            //Check user
            if (query.user) {
                let userFind = await UserModel.Model.findOne({ username: query.user });
                if (!userFind) { return Helper.ResponseFormat(res, true, result); }
                query.user = userFind._id;
            }

            //Check shipper
            if (query.shipper) {
                let shipper = await UserModel.Model.findOne({ username: query.shipper });
                if (!shipper) { return Helper.ResponseFormat(res, true, result); }
                query.shipper = shipper._id;
            }

            //List
            let aggregateList = LocusService.Order.GetSqlReportFeedbackList(query);
            //return Helper.successHandler(res, true, 200, aggregateList);
            let list = await OrderModel.Model.aggregate(aggregateList);

            //Report
            let aggregateReport = LocusService.Order.GetSqlReportFeedback(query);
            result.count = await OrderModel.Model.count(aggregateReport);
            result.list = list;
            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }

    }
}

function CreateInvoice(invoiceType, cashType, payment, money, credit, creator, userId) {
  var invoiceChat = new InvoiceModel.Model();
  invoiceChat.invoiceType = invoiceType;
  invoiceChat.cashType = cashType;
  invoiceChat.payment = payment;
  invoiceChat.creator = creator;
  invoiceChat.user = userId;
  invoiceChat.originMoney = invoiceChat.totalMoney = money;
  invoiceChat.originCredit = invoiceChat.totalCredit = credit;
  return invoiceChat;
}

module.exports = OrderController;