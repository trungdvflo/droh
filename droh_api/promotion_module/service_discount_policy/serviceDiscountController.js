var mongoose = require("mongoose");
var serviceDiscountModel = require('./serviceDiscountModel');
var healthServiceModel = require('../../models/health_service');
var PromotionModel = require('../promotion/promotionModel')
var Helper = require('../../helper/helper');
var ServiceHISModel = require('../../models/service');
module.exports = {
    GetList: async function (req, res, next) {
        // Access list
        try {
            var options = ListParam(req);
            var query = req.query;
            var condition = {
                delete: { $ne: true }
            }
            var examinations = []

            if (query.status)
                condition["status"] = query.status
            if (query.from) {
                if (!condition["$and"])
                    condition["$and"] = [];

                condition["$and"].push(
                    {
                        created_time: { $gte: new Date(query.from) }
                    }
                )
            }

            if (query.to) {
                if (!condition["$and"])
                    condition["$and"] = [];

                condition["$and"].push(
                    {
                        created_time: { $lte: new Date(query.from) }
                    }
                )
            }

            if (query.search) {
                if (!condition["$or"])
                    condition["$or"] = [];
                condition["$or"].push({ "title": { $regex: query.search } })
                var conditionSearchExam = {}
                conditionSearchExam["$or"] = []
                conditionSearchExam["$or"].push({ "title": { $regex: query.search } })
                conditionSearchExam["$or"].push({ "code": { $regex: query.search } })
                examinations = await healthServiceModel.Model.find(conditionSearchExam)
            }

            if (examinations && examinations.length > 0) {
                var examIDList = []
                examinations.forEach(exam => {
                    examIDList.push(mongoose.Types.ObjectId(exam._id))
                })
                condition["$or"].push({ "service_examination": { $in: examIDList } })
            }


            console.log("condition == ", condition)

            var list = await serviceDiscountModel.aggregate([
                { $match : condition },
                { $sort : options.sort },
                { $skip : options.skip },
                { $limit : options.limit },
                { 
                    $lookup : {
                        from: "health_service",
                        localField: "service_examination",
                        foreignField: "_id",
                        as: "service_examination"
                    }
                },
                {
                    $unwind : { 
                        path: "$service_examination",
                        preserveNullAndEmptyArrays: true
                    }
                }
            ])
            // var list = await serviceDiscountModel
            //     .aggregate({ $match: condition })
            //     .sort(options.sort)
            //     .skip(options.skip)
            //     .limit(options.limit)
            //     .lookup({
            //         from: "health_service",
            //         localField: "service_examination",
            //         foreignField: "_id",
            //         as: "service_examination"
            //     })
            //     .unwind({
            //         path: "$service_examination",
            //         preserveNullAndEmptyArrays: true
            //     })


            var count = await serviceDiscountModel.count(condition);
            Helper.successHandler(res, true, 200, { list: list, count: count });
        } catch (ex) {
            console.log(ex)
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 500, message: "Problem with data" })
        }
    },
    FindById: async function (req, res, next) {
        // Access by ID
        try {
            var params = req.params;
            var query = req.query || {}
            if (!params.id)
                return Helper.successHandler(res, false, 403, { name: "InvalidFormat", status: 403, message: "Request invalid format" });

            var result = await serviceDiscountModel.findById(params.id);
            result = result ? JSON.parse(JSON.stringify(result)) : null;
            if (query.service_list && result.service_examination) {
                result.service_examination = await healthServiceModel.Model.findById({ _id: result.service_examination });
                result.services_ref = result.service_ids_ref && result.service_ids_ref.length > 0 ? await ServiceHISModel.FindByListServiceIDPromise(result.service_ids_ref) : [];
                result.services_discount = result.apply.service_ids_discount && result.apply.service_ids_discount.length > 0 ? await ServiceHISModel.FindByListServiceIDPromise(result.apply.service_ids_discount) : [];
                result.services_exclude = result.apply.service_ids_exclude && result.apply.service_ids_exclude.length > 0 ? await ServiceHISModel.FindByListServiceIDPromise(result.apply.service_ids_exclude) : [];
            }

            if (query.show_promo && result.promo_category == 'special') {
                result.promotion = await PromotionModel.Model.findById(result.promotion);
            }


            Helper.successHandler(res, true, 200, result);
        } catch (ex) {
            console.log(ex)
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 500, message: "Problem with data" })
        }
    },
    Create: async function (req, res, next) {
        try {
            var data = req.one_health_msg || req.body.one_health_msg;
            console.log(data);
            if (!ValidDataCreate(data, res)) {
                return Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' });
            }
            var healthService = await healthServiceModel.Model.findOne({ _id: data.service_examination })
            if (!healthService)
                return Helper.successHandler(res, false, 500, {}, { name: 'DataInvalid', status: 500, message: 'Data request invalid' })
            var result = {}
            if (healthService)
                result = await serviceDiscountModel.create(data);
            //if(healthService.services.length > 0){
            //  result = await serviceDiscountModel.create(data);
            //}
            //if(data.use_all){
            //     if(healthService.services.length > 0){
            //         for (var i =0;i < healthService.services.length;i++){
            //             var result = await serviceDiscountModel.create(data);
            //         }
            //     }
            // }else{
            //     if(healthService.services.length > 0){
            //         var result = await serviceDiscountModel.create(data);
            //     }
            // }

            Helper.successHandler(res, true, 200, result)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 500, message: "Problem with data" })
        }
    },
    UpdateById: async function (req, res, next) {
        try {
            var params = req.params;
            if (params._id)
                return Helper.successHandler(res, false, 500, {}, { name: "InvalidFormat", status: 500, message: "Request invalid format" });

            var data = req.one_health_msg || req.body.one_health_msg;
            if (!data)
                return Helper.successHandler(res, false, 500, {}, { name: "InvalidFormat", status: 500, message: "Request invalid format" });

            if (data._id)
                delete data._id;

            if (data.created_time)
                delete data.created_time

            var rule = await serviceDiscountModel.findById(params.id)
            if (rule) {
                data.update = rule.update;
                data.update.push({
                    time: new Date(),
                    update_by: req.user._id
                })
                var updated = await serviceDiscountModel.update({ _id: params.id }, { $set: data });
                Helper.successHandler(res, true, 200, updated);
            } else {
                Helper.successHandler(res, false, 500, {}, { name: 'IdInvalid', status: 500, message: 'ID invalid' })
            }

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 500, message: "Problem with data" })
        }
    },
    DeleleByID: async function (req, res, next) {
        try {
            var params = req.params;
            if (params._id)
                return Helper.successHandler(res, false, 500, {}, { name: "InvalidFormat", status: 500, message: "Request invalid format" });

            var rule = await serviceDiscountModel.findById(params.id)
            var data = {
                delete: true
            }
            if (rule) {
                data.update = rule.update;
                data.update.push({
                    time: new Date(),
                    update_by: req.user._id
                })
                var updated = await serviceDiscountModel.update({ _id: params.id }, { $set: { delete: true } });
                Helper.successHandler(res, true, 200, updated);
            } else {
                Helper.successHandler(res, false, 500, {}, { name: 'IdInvalid', status: 500, message: 'ID invalid' })
            }

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 500, message: "Problem with data" })
        }
    },
    CheckService: CheckService
}


async function CheckService(services, listRuleDiscount, examId) {
    //console.log("Check Service herree ")
    console.log("examId == ",examId)
    var exam = await healthServiceModel.Model.findOne({ _id: examId });
    var selectAll = false;
    services = JSON.parse(JSON.stringify(services));
    if (exam && exam.services.length == services.length)
        selectAll = true;
    //console.log("listRuleDiscount ",listRuleDiscount)
    var ruleSelectAll = listRuleDiscount.find(rule => { return rule.category == "select_all" });
    if (ruleSelectAll && selectAll)
        for (var i = listRuleDiscount.length - 1; i >= 0; i--) {
            var rule = listRuleDiscount[i]
            if (rule && rule.category == "select_all")
                listRuleDiscount = listRuleDiscount.splice(i, 1)
        }

    console.log("listRuleDiscount length  ", listRuleDiscount.length)
    console.log("listRuleDiscount ==", listRuleDiscount);
    console.log("ruleSelectAll,selectAll ", ruleSelectAll ? true : false, selectAll)

    services.sort(function (preItem, nextItem) {
        return nextItem.normal_price - preItem.normal_price;
    });

    listRuleDiscount.sort(function (preItem, nextItem) {
        return nextItem.created_time - preItem.created_time;
    })

    var regServiceIds = []
    services.forEach(service => {
        regServiceIds.push(service.service_id);
    });

    // Check Allow
    services.forEach((service, index) => {
        var originalPrice = service.normal_price;
        var discountAmount = 0
        if (!service.discounted || ruleSelectAll)
            services[index].discount = 0;
            services[index].payment_price = originalPrice;
            for (var i = listRuleDiscount.length - 1; i >= 0; i--) {
                var ruleDiscount = listRuleDiscount[i];
                if (ruleDiscount.category == "select_all" && selectAll) {
                    discountAmount = CheckDiscountType(originalPrice, ruleDiscount);
                    services[index].discounted = true;
                    services[index].discount = discountAmount
                    services[index].promotion_examination = ruleDiscount._id
                    if (ruleDiscount.promo_category == 'special' && ruleDiscount.promotion)
                        services[index].promotion_event = ruleDiscount.promotion;
                    break;
                } else if (ruleDiscount.category == "default") {
                    if (CheckApplyDiscount(service, ruleDiscount.apply)) {
                        discountAmount = CheckDiscountType(originalPrice, ruleDiscount);
                        services[index].discounted = true;
                        services[index].discount = discountAmount
                        services[index].promotion_examination = ruleDiscount._id
                        if (!ruleDiscount.apply.all_exam)
                            listRuleDiscount.splice(i, 1);
                        if (ruleDiscount.promo_category == 'special' && ruleDiscount.promotion)
                            services[index].promotion_event = ruleDiscount.promotion;
                        break;
                    }
                } else if (ruleDiscount.category == "quantity") {
                    if (ruleDiscount.count_reg_service <= regServiceIds.length)
                        if (CheckApplyDiscount(service, ruleDiscount.apply)) {
                            discountAmount = CheckDiscountType(originalPrice, ruleDiscount);
                            services[index].discounted = true;
                            services[index].discount = discountAmount
                            services[index].promotion_examination = ruleDiscount._id
                            listRuleDiscount.splice(i, 1);
                            if (ruleDiscount.promo_category == 'special' && ruleDiscount.promotion)
                                services[index].promotion_event = ruleDiscount.promotion;
                            break;
                        }
                } else if (ruleDiscount.category == "special" && ruleDiscount.service_ids_ref.length > 0) {
                    if (CheckSpecialRes(regServiceIds, ruleDiscount.service_ids_ref) && CheckApplyDiscount(service, ruleDiscount.apply)) {
                        discountAmount = CheckDiscountType(originalPrice, ruleDiscount);
                        services[index].discounted = true;
                        services[index].discount = discountAmount
                        services[index].promotion_examination = ruleDiscount._id
                        listRuleDiscount.splice(i, 1);
                        if (ruleDiscount.promo_category == 'special' && ruleDiscount.promotion)
                            services[index].promotion_event = ruleDiscount.promotion;
                        break;
                    }
                } else {
                    return services;
                }
            }

        services[index].payment_price = originalPrice - (discountAmount || 0);
    })

    return services;

}

// Boolent false not discount , true allow discount
function CheckApplyDiscount(service, applyRule) {
    if (service.discounted)
        return false // Just apply one time

    if (applyRule.apply_type == "all") {
        if (applyRule.service_ids_exclude.length > 0 && applyRule.service_ids_exclude.indexOf(service.service_id) > -1) {
            return false
        }

        return true;
    } if (applyRule.apply_type == "custom" && (applyRule.service_ids_discount.length > 0 || applyRule.service_ids_exclude.length > 0)) {
        //console.log("rule custom")
        if (applyRule.service_ids_exclude.length > 0 && applyRule.service_ids_exclude.indexOf(service.service_id) > -1) {
            return false
        }

        if (applyRule.service_ids_discount.indexOf(service.service_id) > -1) {
            return true;
        } else {
            return false;
        }
    }

    return service;
}

function CheckDiscountType(originalPrice, ruleDiscount) {
    var discountAmount = 0;
    try {
        if (ruleDiscount.discount_type == "percent") {
            discountAmount = originalPrice * ruleDiscount.value / 100;
        } else { // amount  
            discountAmount = ruleDiscount.value || 0
        }

        discountAmount = (originalPrice > discountAmount) ? discountAmount : originalPrice;
        console.log("discountAmount ", discountAmount);
        return discountAmount
    } catch (ex) {
        console.log(ex);
    }

    return discountAmount
}

function CheckSpecialRes(resServiceIds, resIdRef) {
    for (var i = 0; i < resServiceIds.length; i++) {
        if (resIdRef.indexOf(resServiceIds[i]) > -1)
            return true;
    }

    return false;
}

function ValidDataCreate(data, res) {
    try {
        if (!data)
            return false;

        if (!data.service_examination) {
            console.log("data.service_examination")
            Helper.successHandler(res, true, 403, {}, {
                name: 'InvalidFormat',
                status: 403,
                message: 'service examination is required'
            })
            return false;
        }

        if (!data.category) {
            console.log("data.category)")
            Helper.successHandler(res, true, 403, {}, {
                name: 'InvalidFormat',
                status: 403,
                message: 'category is required'
            })
            return false;
        }


        if (data.category == "special" && (!data.service_ids_ref || data.service_ids_ref.length == 0)) {
            console.log("data.category == special")
            Helper.successHandler(res, true, 403, {}, {
                name: 'InvalidFormat',
                status: 403,
                message: 'service_ids_ref is required'
            })
            return false;
        }

        if (!data.apply) {
            console.log("data.apply")
            Helper.successHandler(res, true, 403, {}, {
                name: 'InvalidFormat',
                status: 403,
                message: 'apply is required'
            })
            return false;
        }
    } catch (ex) {
        console.log(ex);
        return false;
    }

    console.log("return true");
    return true;
}

function ListParam(req) {
    var limitRecords = 25;
    var query = req.query || {};
    var header = req.header;
    var paramOpts = {
        limit: limitRecords,
        skip: 0,
        sort: { created_time: -1 }
    }
    if (query.limit)
        paramOpts.limit = parseInt(query.limit);
    if (query.page && query.page > 1)
        paramOpts.skip = (query.page - 1) * paramOpts.limit;
    if (query.skip)
        paramOpts.skip = parseInt(query.skip);
    if (query.sort) {
        paramOpts.skip = JSON.parse(query.sort)
    }

    return paramOpts;
}

/*
* @name discount_policy
* @param Object data data rule discount service
*/
