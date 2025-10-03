'use strict'
const profileModel = require('./../../models/profile');
const Helper       = require('./../../helper/helper');
const Config       = require('./../../config/config.json')
const moment       = require('moment');
const Constant     = require('./../../constant');
const ErrUtil      = require('./../../error_code');
const UserModel    = require('./../../models/user');
const InvoiceModel = require('./../../models/invoice');
const OrderModel   = require("./../../models/order");
const mongoose     = require('mongoose');
const LogDebug     = require('./../../helper/log_debug');
module.exports = {
    OrderListSql: (condition, query) => {
        let fields = {
            "user._id": 1,
            "user.username": 1,
            "user_confirm._id": 1,
            "user_confirm.username": 1,
            "shipper._id": 1,
            "shipper.username": 1,
            "shipper.first_name": 1,
            "shipper.last_name": 1,
            "service._id": 1,
            "service.title": 1,
            "service.code": 1,
            "service.provider": 1,
            "user.first_name": 1,
            "user.last_name": 1,
            "user.sex": 1,
            "phone": 1,
            "note": 1,
            "status": 1,
            "code": 1,
            "total_money": 1,
            "total_credit": 1,
            "created_time": 1,
            "categoryType": 1,
            "profile": 1,
            "order_status": 1,
            "invoice": 1,
            "takeblood_info":1,
            "order_history":1
        };

        let sql= [
            {
                $match: condition
            },
            {
                $sort: {modified_time: -1}
            },
            {
                $skip: query.offset
            },
            {
                $limit: query.limit
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user_confirm",
                    foreignField: "_id",
                    as: "user_confirm"
                }
            },
            {
                $unwind: {
                    path: "$user_confirm",
                    preserveNullAndEmptyArrays: true
                }
            },

            {
                $lookup: {
                    from: "users",
                    localField: "takeblood_info.shipper",
                    foreignField: "_id",
                    as: "shipper"
                }
            },
            {
                $unwind: {
                    path: "$shipper",
                    preserveNullAndEmptyArrays: true
                }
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
                $unwind: {
                    path: "$profile",
                    preserveNullAndEmptyArrays: true
                }
            },
          
            
            {
                $lookup: {
                    from: "invoices",
                    localField: "invoice",
                    foreignField: "_id",
                    as: "invoice"
                }
            },
            {
                $unwind: {
                    path: "$invoice",
                    preserveNullAndEmptyArrays: true
                }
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
                $unwind: {
                    path: "$service",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "order_history",
                    localField: "_id",
                    foreignField: "order",
                    as: "order_history"
                }
            },
            {
                $project: fields
            }
        ];

        return sql;
    },
    GetSqlReportFeedbackList: (options)=>{
        options = Helper.DefaultListOption(options);  
        let match = {
            categoryType:"take_blood",
            "takeblood_info.feedback.rating": {$ne: null}
        };
        if (options.user) { match.user = options.user; }
        if (options.code) { match.code = options.code; }
        if (options.shipper) { match["takeblood_info.shipper"] = options.shipper; }

        if(options.from && options.to){
            match['$and'] = [
                {"takeblood_info.feedback.created_time": {$gte: new Date(options.from)}},
                {"takeblood_info.feedback.created_time": {$lte: new Date(options.to)}},
            ]
        }

        match = Object.assign(match,{ deleted: { $ne: 1 } });

        let aggregateOpt = [{ $match: match }];

        // Default Lookup
        aggregateOpt = aggregateOpt.concat([
        { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "users", localField: "takeblood_info.shipper", foreignField: "_id", as: "shipper" } },
        { $unwind: { path: "$shipper", preserveNullAndEmptyArrays: true } }
        ])

        if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

        if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

        if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

        return aggregateOpt;
    },
    GetSqlReportFeedback: (options)=>{ 
        let match = {
            categoryType:"take_blood",
            "takeblood_info.feedback.rating": {$ne: null}
        };
        if (options.code) { match.code = options.code; }
        if (options.user) { match.user = options.user; }
        if (options.shipper) { match["takeblood_info.shipper"] = options.shipper; }

        if(options.from && options.to){
            match['$and'] = [
                {"takeblood_info.feedback.created_time": {$gte: new Date(options.from)}},
                {"takeblood_info.feedback.created_time": {$lte: new Date(options.to)}},
            ]
        }
        match = Object.assign(match,{ deleted: { $ne: 1 } });
        return match;
    },
}

