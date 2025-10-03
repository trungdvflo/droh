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
const TourModel      = require("../../models/locus_tour");
const TeamModel      = require("../../models/locus_team");
const HomebaseModel  = require("../../models/locus_homebase");
const VehicleModel   = require("../../models/locus_vehicle");
//Service
const LocusService   = require("../../service/locus");

module.exports = {
   GetPlanCallback: async (req, res) => {
      try{
        let params = req.params;
        if(!params.id){
            throw new CustomError('InvalidFormat', 'vi', params.id);
        }
        let plan = await PlanModel.Model.findById(params.id);
        if(!plan){
          throw new CustomError("ProblemData", "vi", "Không tồn tại Plan này");
        }
        let batch = await BatchModel.Model.findById(plan.batch);
        if(!batch){
          throw new CustomError("ProblemData", "vi", "Không tồn tại Batch này");
        }
        let batch_code = batch.code ? batch.code : batch._id;
        let locus_plan = await LocusService.Plan.GetPlan(batch_code, plan.locus_plan_id);

        await PlanModel.Model.findOneAndUpdate({_id: plan._id}, {status: locus_plan.status, locus_meta: locus_plan});
        return Helper.successHandler(res, true, 200, {
          _id: plan._id, 
          locus_status: locus_plan.status
        });
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   GetTaskCallback: async (req, res) => {
      try{
        let params = req.params;
        if(!params.id){
            throw new CustomError('InvalidFormat', 'vi');
        }
        let order = await OrderModel.Model.findById(params.id);
        if(!order){
          throw new CustomError("ProblemData", "vi", "Không tồn tại đơn hàng này");
        }
        if(order.takeblood_info.locus_status == "COMPLETED" || order.takeblood_info.locus_status == "CANCELLED"){
          throw new CustomError("ProblemData", "vi", "Đơn hàng này đã hoàn thành hoặc huỷ");
        }
        let locus_task_id = order.takeblood_info.locus_task_id;
        let task = await LocusService.Plan.GetTaskDetail(locus_task_id);

        order.takeblood_info.locus_status = task.status.status;
        order.takeblood_info.locus_meta = task;

        //----- Update Visits ------
        if(task.taskGraph.visits){
          order.takeblood_info.visits = UpdateVisitsFeild(task.taskGraph.visits);
        }
        //--------------------------

        if(task.status.status != "RECEIVED" &&  task.status.status != "WAITING"){
          if(!order.takeblood_info.shipper || order.takeblood_info.shipper == null){
            let user = await UserModel.Model.findOne({"shipper_info.locus_user_id": task.assignedUser.userId});
            order.takeblood_info.shipper = user._id;
          }
        }

        await OrderModel.Model.findOneAndUpdate({_id: order._id}, order);

        return Helper.successHandler(res, true, 200, {_id: order._id, locus_status: task.status.status});
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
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




