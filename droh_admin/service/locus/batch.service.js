'use strict'
const Helper       = require('./../../helper/helper');
const Config       = require('./../../config/config.json')
const moment       = require('moment');
const mongoose     = require('mongoose');
const LogDebug     = require('./../../helper/log_debug');
const LocusApi     = require('./locus.api');
const PlanService  = require("./plan.service");
const OrderModel   = require("../../models/order");
const BatchModel   = require("../../models/locus_batch");
const PlanModel    = require("../../models/locus_plan");
const VehicleModel = require("../../models/locus_vehicle");
const UserModel    = require("../../models/user");
const CustomError  = require('../../helper/custom_error');
module.exports = {
    ListSql: (condition, query) => {
        let fields = {
            "_id": 1,
            "batch_date": 1,
            "note": 1,
            "code":1,
            "tours": 1,
            "plans": 1,
            "status": 1,
            "remove_tasks":1,
            "created_time":1,
            "tasks._id": 1,
            "tasks.code": 1,
            "tasks.payment_type": 1,
            "tasks.phone": 1,
            "tasks.first_name": 1,
            "tasks.last_name": 1,
            "tasks.takeblood_info": 1,
            "tasks.total_credit": 1,
            "tasks.credit": 1,
            "tasks.discount": 1,
            "tasks.status": 1,
            "tasks.order_status": 1,
            "plan._id": 1,
            "plan.status": 1,
            "plan.tasks":1,
            "plan.remove_tasks":1,
            "plan.locus_meta.unassignedTasks":1,
        };

        let sql= [
            {
                $lookup: {
                    from: "order",
                    localField: "tasks",
                    foreignField: "_id",
                    as: "tasks"
                }
            },
            {
                $lookup: {
                    from: "locus_plan",
                    localField: "plans",
                    foreignField: "_id",
                    as: "plan"
                }
            },
            { $unwind:{ path: "$plan", preserveNullAndEmptyArrays: true}},
            {
                $match: condition
            },
            {
                $sort: {batch_date: -1, seq: -1, 'plan.created_time': -1}
            },
            {
                $skip: query.offset
            },
            {
                $limit: query.limit
            },
            {
                $project: fields
            }
        ];

        return sql;
    },

    ListOrderSqlByStatus: (list_id, condition) => {
        let fields = {
            "_id": 1,
            "code": 1,
            "total_credit": 1,
            "discount": 1,
            "payment_type": 1,
            "first_name":1,
            "last_name":1,
            "phone":1,
            "takeblood_info":1,
            "created_time":1,
            "service._id": 1,
            "service.code": 1,
            "service.price": 1,
            "service.title": 1,
            "profile.name":1,
            "profile.phone":1,
            "profile.birthday":1,
            "profile.sex":1,
        };

        let sql= [
            {
                $match: {_id:{$in: list_id}, status: 2}
            },
            {
                $lookup: {
                    from: "health_service",
                    localField: "service",
                    foreignField: "_id",
                    as: "service"
                }
            },
            {
                $unwind:{ path: "$service" } 
            },
            {
                $lookup: {
                    from: "profiles",
                    localField: "profile",
                    foreignField: "_id",
                    as: "profile"
                }
            },
            {
                $unwind:{ path: "$profile" } 
            },
            {
                $project: fields
            }
        ];

        return sql;
    },

    ListOrderSql: (list_id) => {
        let fields = {
            "_id": 1,
            "code": 1,
            "total_credit": 1,
            "discount": 1,
            "payment_type": 1,
            "first_name":1,
            "last_name":1,
            "phone":1,
            "takeblood_info":1,
            "created_time":1,
            "service._id": 1,
            "service.code": 1,
            "service.price": 1,
            "service.title": 1,
        };

        let sql= [
            {
                $match: {_id: {$in: list_id}}
            },
            {
                $lookup: {
                    from: "health_service",
                    localField: "service",
                    foreignField: "_id",
                    as: "service"
                }
            },
            {
                $project: fields
            }
        ];

        return sql;
    },

    Create : async (locusBatchId, batch) => {
        try{
            let path = `/spmdbatch/${locusBatchId}`;
            console.log("================== Create LOCUS Vehicle ==================");
            let result = await LocusApi.requestPromise(path, batch, 'PUT');
            if(result.errorCode){
                throw new CustomError("ProblemData", "vi", result.message);
            }
            return result;
        }catch(ex){
            throw new CustomError(ex);
            LogDebug.error(ex);
        }
    },

    CreatPlan: async (batch, plan_tasks, shipper_ids) => {
        try{
            let create = {
                batch: batch._id,
                tasks: plan_tasks,
                status:"NEW"
            };

            let plan = await PlanModel.Model.create(create);
             //Create Plan Locus
            let vehicleModels = [];

            for (var i = 0; i < shipper_ids.length; i++) {
                let shipper = await UserModel.Model.findOne({_id: shipper_ids[i]});
                if(!shipper || !shipper.shipper_info.locus_user_id){
                    LogDebug.error("Không tồn tại (hoặc chưa đk locus) nhân viên có id " + shipper_ids);
                    continue;
                }

                let vehicle = await VehicleModel.Model.findById(shipper.shipper_info.vehicle._id);
                if(!vehicle || !vehicle.locus_meta.id.modelId){
                    return;
                }

                let {startTime, endTime, startLocation, endLocation} = shipper.shipper_info.operationShift;
                let item = {
                    modelId: vehicle.locus_meta.id.modelId,
                    operationShift:{
                        startTime: batch.batch_date + "T" +startTime +":00.000+0700",
                        startLocation: {
                            lat: startLocation.lat,
                            lng: startLocation.lng,
                            accuracy:0
                        },
                        endLocation: {
                            lat: endLocation.lat,
                            lng: endLocation.lng,
                            accuracy:0
                        },
                        endTime: batch.batch_date + "T" +endTime +":00.000+0700",
                    },
                    userIds: [shipper.shipper_info.locus_user_id],
                    count: 1
                }
                vehicleModels.push(item);
            }

            console.log("Plan ============");
            LogDebug.debug(vehicleModels);

            let result = await PlanService.Create(batch.code, plan.code, {vehicleModels});
            if(result.errorCode){
                throw new CustomError("ProblemData", "vi", result.message);
            }
            await PlanModel.Model.updateOne({_id: plan._id}, {status: "RECEIVED", locus_meta: result, locus_plan_id: result.planId.planId});
            await BatchModel.Model.updateOne({_id: batch._id}, { $push: { plans: plan._id } });
            return plan;
        }catch(ex){
            LogDebug.error(ex);
            throw new CustomError(ex);
        }
    }

}

