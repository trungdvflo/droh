'use strict'
const Helper         = require('../../helper/helper');
const Config         = require('../../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('../../constant');
const ErrUtil        = require('../../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('../../helper/log_debug');
const CustomError  = require('../../helper/custom_error');
const request        = require("request");
const cosntApp       = require("../../constant");

//Model
const OrderModel     = require("../../models/order");
const UserModel      = require("../../models/user");
const profileModel   = require("../../models/profile");
const InvoiceModel   = require("../../models/invoice");
const BatchModel     = require("../../models/locus_batch");
const PlanModel      = require("../../models/locus_plan");
const TourModel      = require("../../models/locus_tour");
const VehicleModel   = require("../../models/locus_vehicle");
//Service
const LocusService   = require("../../service/locus");

module.exports = {
	CreatePlan: async (req, res) => {
		try{
         let {batch_id} = req.body.one_health_msg;
         let total_vehicle = 10;
         let batch = await BatchModel.Model.findById(batch_id);

         if(!batch){
           throw new CustomError('ProblemData', 'vi', 'Không tìm thấy thông tin ngày lấy máu này');
         }
         var plan;
         if(batch.plans.length == 0){
            //Create Plan Dr.OH
              let create = {
                  batch: batch._id,
                  tasks: batch.tasks,
                  status:"NEW"
            };

            plan = await PlanModel.Model.create(create);
            await BatchModel.Model.updateOne({_id: batch._id}, { $push: { plans: plan._id } });
          }else{
            plan = await PlanModel.Model.findById(batch.plans[0]);
        }

     if(plan.status != "NEW"){
           throw new CustomError('ProblemData', 'vi', 'Tập đơn hàng đã/đang planing trên hệ thống Locus');
     }

      //Create Plan Locus
      let clientId = Constant.LOCUS_CONSTANT.clientId;
      let vehicle = VehicleModel.GetCurrent();
      let vehicleModels = [];

      for (var i = 0; i < total_vehicle.length; i++) {
      	let item = {
      		modelId: vehicle.vehicleId,
      		operationShift:{
      			startTime: "2019-08-15T06:00:00.000+0700",
      			startLocation: {
      				lat: "10.83296",
      				lng: "106.66464",
      				accuracy:0
      			},
      			endTime:"2019-08-15T10:00:00.000+0700"
      		},
      		count: 1
      	}

      	vehicleModels.push(item);
      }

      let received = await LocusService.Plan.Create(batch._id, plan._id, {vehicleModels});
      if(received){
      	await PlanModel.Model.updateOne({_id: plan._id}, {status: "RECEIVED"});
      }

      return Helper.successHandler(res, true, 200, plan);
      }catch(ex){
         LogDebug.error(ex);
         Helper.exceptionHandler(res, ex);
      }
   },
   GetListOrder: async (req, res) => {
      try{
         let query = req.query;
         if(!query.plan_id){
            throw new CustomError("InvalidFormat", 'vi');
         }
         let options = Helper.DefaultListOption(query);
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

         let list = await OrderModel.Model.find({
            "takeblood_info.plan": query.plan_id
         })
         .sort(options.sort)
         .skip(options.offset)
         .limit(options.limit)
         .select(fields);

         let count = await OrderModel.Model.count({
            "takeblood_info.plan": query.plan_id
         });

         let plan = await PlanModel.Model.findById(query.plan_id);
         let batch = await BatchModel.Model.findById(plan.batch);

         return Helper.successHandler(res, true, 200, {list, count, plan, batch});
      }catch(ex){
         LogDebug.error(ex);
         Helper.exceptionHandler(res, ex);
      }
   },
   GetPlan: async (req, res) => {
      try{
         let params = req.params;
         if(!params.id){
            throw new CustomError("InvalidFormat", 'vi');
         }
         let plan = await PlanModel.Model.findById(params.id);
         let batch = await BatchModel.Model.findById(plan.batch);
         
         let locus_plan = await LocusService.Plan.GetPlan(batch._id, plan._id);
         return Helper.successHandler(res, true, 200, locus_plan);
      }catch(ex){
         LogDebug.error(ex);
         Helper.exceptionHandler(res, ex);
      }
   }
}











