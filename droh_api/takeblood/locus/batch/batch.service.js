'use strict'
const Helper       = require('./../../../helper/helper');
const Config       = require('./../../../config/config.json');
const LogDebug     = require('./../../../helper/log_debug');
const CustomError  = require('../../../helper/custom_error');
const moment       = require('moment');
const mongoose     = require('mongoose');
const LocusApi     = require('./../locus.api');
const PlanService  = require("./../plan/plan.service");
const OrderModel   = require("../../../models/order");
const UserModel    = require("../../../models/user");
const BatchModel   = require("./batch.model");
const PlanModel    = require("./../plan/plan.model");
const VehicleModel = require("./../vehicle/vehicle.model");

module.exports = {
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

    Create : async (batchId, batch) => {
        try{
            let path = `/spmdbatch/${batchId}`;
            console.log("================== Create LOCUS Vehicle ==================");
            let result = await LocusApi.requestPromise(path, batch, 'PUT');
            if(result.errorCode){
                throw new CustomError("ProblemData", "vi", result.message);
            }
            return result;
        }catch(ex){
            throw new CustomError(ex);
        }
    },

    CreatPlan: async (batch, plan_tasks, shipper_ids, vehicle) => {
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

            let result = await PlanService.Create(batch._id, plan._id, {vehicleModels});
            if(result.errorCode){
                throw new CustomError("ProblemData", "vi", result.message);
            }
            await PlanModel.Model.updateOne({_id: plan._id}, {status: "RECEIVED", locus_schema: result});
            await BatchModel.Model.updateOne({_id: batch._id}, { $push: { plans: plan._id } });
            return plan;
        }catch(ex){
            throw new CustomError(ex);
        }
    }

}

