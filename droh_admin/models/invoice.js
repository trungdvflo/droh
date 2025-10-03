let mongoose = require('mongoose');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "invoice",
    type: "model"
}
var logObj = "";
var invoiceModel = require('../schema')["invoice"];
var config = require('../config/config.json');
var path = require('path');
var scriptName = path.basename(__filename);
module.exports = {
    Model: invoiceModel,
    GetList: function (options, callback) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!", logObj);
        try {
            options = options || {};
            var limit = config.paging_option.limit || 25;
            var offset = 0;
            var sort = { created_time: -1 }
            if (options.page && options.page > 1) {
                offset = (options.page - 1) * limit;
            }

            invoiceModel.aggregate()
                .match({ deleted: { $ne: 1 } })
                .sort(sort)
                .skip(offset)
                .limit(limit)
                .lookup({
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "user"
                })
                .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "prescriptions",
                    localField: "prescriptions",
                    foreignField: "_id",
                    as: "prescription"
                })
                .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "paraclinical",
                    localField: "paraclinical",
                    foreignField: "_id",
                    as: "paraclinical"
                })
                .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "rooms-chat",
                    localField: "chat",
                    foreignField: "_id",
                    as: "chat"
                })
                .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "order",
                    localField: "service",
                    foreignField: "_id",
                    as: "service"
                })
                .unwind({ path: "$service", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "appointment",
                    localField: "appointment",
                    foreignField: "_id",
                    as: "appointment"
                })
                .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
                .lookup({
                    from: "call-history",
                    localField: "callHistory",
                    foreignField: "_id",
                    as: "callHistory"
                })
                .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
                .exec(function (err, result) {
                    if (err) {
                        console.log("error ", err);
                        logger.error(err);
                        callback(err);
                    }

                    callback(null, result);
                })
        } catch (ex) {
            callback(ex);
        }
    },
    Create: function (invoice, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            invoiceModel.create(invoice, function (err, result) {
                if (err) {
                    console.log("error", err);
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            console.log("error ", ex);
            logger.error(ex);
            callback(ex);
        }
    },
    UpdateByID: function (id, updateInfo, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            invoiceModel.update({ _id: id }, { $set: updateInfo }, function (err, result) {
                if (err) {
                    console.log("error ", err);
                    logger.error(err);
                    callback(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    },
    GetListV2: function (options) {
        // logModel.funcName = "GetListV2";
        // logObj = Helper.NewObjLogType(logModel);
        // logger.info("call GetListV2!!!", logObj);
        // console.log(scriptName + " - GetListV2")
        return new Promise(function (resolve, reject) {
            try {
                options = Helper.DefaultListOption(options);
                let matchSearch = {};
                var match = { deleted: { $ne: 1 } }
                let listType = [
                    "prescription","paraclinical","service","promotion",
                    "call_his","chat","appointment","napas",
                    "one_pay","top-up","oh_card","epay_bank","nganluong",
                    "oh_foundation","schedule_appointment","debit","onepay_atm",
                    "onepay_visa","his_thuho_ngoaitru","his_tamung_noitru","his_thuho_toathuoc"
                ]

                let listRefund = ["refund_prescription","refund_appointment","refund_paraclinical","refund_service","refund_other","refund_schedule_appointment","refund_his_thuho_toathuoc" ]

                let listCashIn = ["napas","one_pay","top-up","oh_card","epay_bank","nganluong","onepay_visa","onepay_atm"]

                if (options.show_all) {
                    delete options.offset;
                    delete options.limit;
                }
                if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
                if (options.status) match.status = options.status;
                if (options.invoiceType && options.invoiceType != 'all') match.invoiceType = options.invoiceType;

                if (options.payment && options.payment != 'all') {
                    match.payment = options.payment;
                }

                if (options.code) {
                    match.code = options.code;
                }

                // if (options.creator) {
                //     match.creator = options.creator;
                // }

                if (options.user) {
                    match.user = options.user;
                }

                if (options.from) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        })
                    } else {
                        match["$and"] = [{
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        }]
                    }
                }

                if (options.to) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $lte: new Date(options.to)
                            }
                        })
                    } else {
                        {
                            match["$and"] = [{
                                'created_time': {
                                    $lte: new Date(options.to)
                                }
                            }]
                        }
                    }
                }

                if (options.report_type) {
                    let listFindType = []
                    // filter status = paid
                    match.status = 'paid';
                    if (options.invoiceType && options.invoiceType != 'all')
                        if (options.report_type == 'all') {
                            if (options.invoiceType != 'all')
                                listFindType.push(options.invoiceType)
                            var refund = InvTypeRefund(options.invoiceType)
                            if (refund != "" && listFindType.indexOf(refund) == -1) {
                                listFindType.push(refund)
                            }
                        } else if (options.report_type == 'refund') {
                            var refund = InvTypeRefund(options.invoiceType)
                            if (refund != "" && listFindType.indexOf(refund) == -1) {
                                listFindType.push(refund)
                            }
                        } else {
                            listFindType.push(options.invoiceType)
                        }
                    else {
                        listType.forEach(item => {
                            if (options.report_type == 'all') {
                                listFindType.push(item)
                                var refund = InvTypeRefund(item)
                                if (refund != "" && listFindType.indexOf(refund) == -1) {
                                    listFindType.push(refund)
                                }
                            } else if (options.report_type == 'refund') {
                                var refund = InvTypeRefund(item)
                                if (refund != "" && listFindType.indexOf(refund) == -1) {
                                    listFindType.push(refund)
                                }
                            } else {
                                listFindType.push(item)
                            }
                        })
                    }

                    if (options.invoiceType == 'all_recharge'){
                        listFindType = [ ... listCashIn];
                        // listFindType.push('debit');
                    }

                    // console.log("listFindType ", listFindType);
                    if (listFindType.length > 0)
                        match.invoiceType = { $in: listFindType }

                    if (options.invoiceType === 'recharge')
                        match.invoiceType = { $in: listCashIn }

                }


                if (options.showall) {
                    delete options.offset;
                    delete options.limit;
                }

                if (options.search && options.search != "") {
                    const searchTemplate = {
                        $regex: `.*${options.search}.*`,
                        $options: 'si'
                    };
                    matchSearch["$or"] = [{
                        code: searchTemplate
                    }, {
                        "creator.username": searchTemplate
                    }, {
                        "user.username": searchTemplate
                    }, {
                        "creator.first_name": searchTemplate
                    }, {
                        "creator.last_name": searchTemplate
                    }, {
                        "user.first_name": searchTemplate
                    }, {
                        "user.last_name": searchTemplate
                    }];
                }

                if(options.debit_type){
                    match['debit_info.type'] = options.debit_type
                }

                if (options.hasOwnProperty("debit_returned")) {
                    if (options.debit_returned == "true") {
                        match['debit_info.transfer.isReturned'] = { $in : [true, "true"] };
                    }else if(options.debit_returned == "false"){
                        match['debit_info.transfer.isReturned'] = { $in : [null,false] };
                    }
                }

                if (options.payment_method) {
                    match['debit_info.payment_method'] = options.payment_method;
                }

                if(options.debit_serial){
                    match['debit_info.serial'] = options.debit_serial;
                }

                if (options.cash_in_source){
                    match['cash_in_source'] = options.cash_in_source;
                }

                if (options.creators) {
                    match.creator = { $in : options.creators };
                }

                if (options.isAccounting) {
                    if (options.isAccounting === "true") {
                        match.isAccounting = true;
                    }else if(options.isAccounting === "false"){
                        match.isAccounting = { $in : [null,false] };
                    }
                }

                if (options.sources && options.sources.length !== 0) {
                    match.cash_in_source = {$in : options.sources};
                }

                if (options.debit_sources && options.debit_sources.length !== 0) {
                    match["debit_info.payment_method"] = {$in : options.debit_sources};
                }

                //console.log("options === ", options);
                // console.log(JSON.stringify(match))
                var aggregateOpt = [
                    {
                        $match: match
                    }
                ]

                if (options.sort){
                    aggregateOpt.push({ $sort: options.sort });
                }
                if(options.withdraw_gr_by_creator == true || options.withdraw_gr_by_creator == 'true'){
                    aggregateOpt.push({
                        $group: {
                          _id: "$creator" ,
                          status: { $first : "$status" },
                          totalCredit: { $sum : "$totalCredit" },
                          payment: { $first : "$payment" },
                          paymentSystem: { $first : "$paymentSystem" },
                          invoiceType: { $first : "$invoiceType" },
                          cashType: { $first : "$cashType" },
                          totalInvoice: {$sum: 1}
                        }
                      });
                    aggregateOpt.push({
                        "$lookup": {
                          "from": "users",
                          "localField": "_id",
                          "foreignField": "_id",
                          "as": "creator"
                        }
                      })
                    aggregateOpt.push({
                        "$unwind": {
                          "path": "$creator",
                          "preserveNullAndEmptyArrays": true
                        }
                      })
                }
                if (options.offset){
                    aggregateOpt.push({ $skip: options.offset });
                }
                if (options.limit){
                    aggregateOpt.push({ $limit: options.limit })
                }

                if(options.withdraw_gr_by_creator != true && options.withdraw_gr_by_creator != 'true'){
                    // Default Lookup
                    aggregateOpt = aggregateOpt.concat([
                        {
                            $lookup: {
                                from: "users",
                                localField: "creator",
                                foreignField: "_id",
                                as: "creator"
                            }
                        },
                        {
                            $unwind: { path: "$creator", preserveNullAndEmptyArrays: true }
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
                            $unwind: { path: "$user", preserveNullAndEmptyArrays: true }
                        },
                        
                        {
                            $lookup: {
                                from: "invoices",
                                localField: "inv_debit",
                                foreignField: "_id",
                                as: "inv_debit"
                            }
                        },
                        {
                            $unwind: { path: "$inv_debit", preserveNullAndEmptyArrays: true }
                        },
                        {
                            $lookup: {
                                from: "invoices",
                                localField: "debit_by",
                                foreignField: "_id",
                                as: "debit_by"
                            }
                        },
                        {
                            $unwind: { path: "$debit_by", preserveNullAndEmptyArrays: true }
                        },
                        
                        // {
                        //     "$match": { 'user.type' : 2 }
                        // }

                    ])
                }
                invoiceModel.aggregate(aggregateOpt)
                    .then(function (result) {
                        resolve(result);
                    })
                    .catch(function (error) {
                        throw error;
                    })
                // invoiceModel.aggregate()
                //     .match(match)
                //     .sort(options.sort)
                //     .skip(options.offset)
                //     .limit(options.limit)
                //     .lookup({
                //         from: "users",
                //         localField: "creator",
                //         foreignField: "_id",
                //         as: "creator"
                //     })
                //     .unwind({ path: "$creator", preserveNullAndEmptyArrays: true })
                //     .lookup({
                //         from: "users",
                //         localField: "user",
                //         foreignField: "_id",
                //         as: "user"
                //     })
                //     .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "prescriptions",
                //     localField: "prescriptions",
                //     foreignField: "_id",
                //     as: "prescription"
                // })
                // .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "paraclinical",
                //     localField: "paraclinical",
                //     foreignField: "_id",
                //     as: "paraclinical"
                // })
                // .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "rooms-chat",
                //     localField: "chat",
                //     foreignField: "_id",
                //     as: "chat"
                // })
                // .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "order",
                //     localField: "service",
                //     foreignField: "_id",
                //     as: "service"
                // })
                // .unwind({ path: "$service", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "appointment",
                //     localField: "appointment",
                //     foreignField: "_id",
                //     as: "appointment"
                // })
                // .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
                // .lookup({
                //     from: "call-history",
                //     localField: "callHistory",
                //     foreignField: "_id",
                //     as: "callHistory"
                // })
                // .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
                // .match(matchSearch)
                // .then(function (result) {
                //     resolve(result);
                // })
                // .catch(function (error) {
                //     throw error;
                // })
            } catch (ex) {
                reject(ex);
            }
        })
    },
    FindById: function (id, options) {
        logModel.funcName = "FindById";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindById!!!", logObj);
        console.log(scriptName + " - FindById ");
        return new Promise(function (resolve, reject) {
            try {

                invoiceModel.aggregate()
                    .match({ _id: mongoose.Types.ObjectId(id), deleted: { $ne: 1 } })
                    .lookup({
                        from: "users",
                        localField: "creator",
                        foreignField: "_id",
                        as: "creator"
                    })
                    .unwind({ path: "$creator", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "user",
                        foreignField: "_id",
                        as: "user"
                    })
                    .unwind({ path: "$user", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "prescriptions",
                        localField: "prescription",
                        foreignField: "_id",
                        as: "prescription"
                    })
                    .unwind({ path: "$prescription", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "prescription.doctor",
                        foreignField: "_id",
                        as: "prescription.doctor"
                    })
                    .unwind({ path: "$prescription.doctor", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "prescription.patient",
                        foreignField: "_id",
                        as: "prescription.patient"
                    })
                    .unwind({ path: "$prescription.patient", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "paraclinical",
                        localField: "paraclinical",
                        foreignField: "_id",
                        as: "paraclinical"
                    })
                    .unwind({ path: "$paraclinical", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "rooms-chat",
                        localField: "chat",
                        foreignField: "_id",
                        as: "chat"
                    })
                    .unwind({ path: "$chat", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "chat.from",
                        foreignField: "_id",
                        as: "chat.from"
                    })
                    .unwind({ path: "$chat.from", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "chat.to",
                        foreignField: "_id",
                        as: "chat.to"
                    })
                    .unwind({ path: "$chat.to", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "order",
                        localField: "order",
                        foreignField: "_id",
                        as: "order"
                    })
                    .unwind({ path: "$order", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "health_service",
                        localField: "order.service",
                        foreignField: "_id",
                        as: "order.service"
                    })
                    .unwind({ path: "$order.service", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "images",
                        localField: "order.service.banner",
                        foreignField: "_id",
                        as: "order.service.banner"
                    })
                    .unwind({ path: "$order.service.banner", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "images",
                        localField: "order.service.service_img",
                        foreignField: "_id",
                        as: "order.service.service_img"
                    })
                    .unwind({ path: "$order.service.service_img", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "appointments",
                        localField: "appointment",
                        foreignField: "_id",
                        as: "appointment"
                    })
                    .unwind({ path: "$appointment", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "appointment.doctor",
                        foreignField: "_id",
                        as: "appointment.doctor"
                    })
                    .unwind({ path: "$appointment.doctor", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "call_history",
                        localField: "callHistory",
                        foreignField: "_id",
                        as: "callHistory"
                    })
                    .unwind({ path: "$callHistory", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "callHistory.from",
                        foreignField: "_id",
                        as: "callHistory.from"
                    })
                    .unwind({ path: "$callHistory.from", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "users",
                        localField: "callHistory.to",
                        foreignField: "_id",
                        as: "callHistory.to"
                    })
                    .unwind({ path: "$callHistory.to", preserveNullAndEmptyArrays: true })
                    .lookup({
                        from: "1pay_payment",
                        localField: "onePay",
                        foreignField: "_id",
                        as: "onePay"
                    })
                    .lookup({
                        from: "schedule_appointments",
                        localField: "schedule_appointment_id",
                        foreignField: "_id",
                        as: "schedule_appointment_id"
                    })
                    .lookup({
                        from: "invoices",
                        localField: "invoiceRefund",
                        foreignField: "_id",
                        as: "invoiceRefund"
                    })
                    .unwind({ path: "$invoiceRefund", preserveNullAndEmptyArrays: true })
                    .unwind({ path: "$schedule_appointment_id", preserveNullAndEmptyArrays: true })
                    .unwind({ path: "$onePay", preserveNullAndEmptyArrays: true })
                    .project({
                        'appointment.doctor.password': 0,
                        'appointment.doctor.token': 0,
                        'appointment.doctor.secret': 0,
                        'prescription.doctor.password': 0,
                        'prescription.doctor.token': 0,
                        'prescription.doctor.secret': 0,
                        'prescription.patient.password': 0,
                        'prescription.patient.token': 0,
                        'prescription.patient.secret': 0
                    })
                    .then(function (docs) {
                        var result = {}
                        docs = docs || [];
                        if (docs.length > 0) result = docs[0];

                        if (result.order && result.order.service) {
                            var url = config.image.url;
                            if (result.order.service.banner && result.order.service.banner.url) {
                                if (result.order.service.banner.url.indexOf(url) == -1) {
                                    result.order.service.banner.url = url + result.order.service.banner.url;
                                }
                            }

                            if (result.order.service.service_img && result.order.service.service_img.url) {
                                if (result.order.service.service_img.url.indexOf(url) == -1) {
                                    result.order.service.service_img.url = url + result.order.service.service_img.url;
                                }
                            }
                        }
                        resolve(result)
                    }).catch(function (error) {
                        throw error;
                    })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    },
    GetReport: async (options) => {
        // logModel.funcName = "GetReport";
        // logObj = Helper.NewObjLogType(logModel);
        // logger.info("call GetListV2!!!", logObj);
        // console.log(scriptName + " - GetListV2")
        return new Promise(function (resolve, reject) {
            try {
                options = Helper.DefaultListOption(options);
                let matchSearch = {};
                let listType = ["one_pay","his_thuho_toathuoc","debit","appointment","paraclinical","oh_foundation","nganluong","call_his","napas","epay_bank","service","prescription","oh_card","schedule_appointment","top-up","chat","lixi","onepay_visa","onepay_atm","epay","sale_prescription","his_thuho_ngoaitru","his_tamung_noitru"];
                let listRefund = ["refund_other","refund_appointment","refund_his_thuho_ngoaitru","refund_service","refund_from_his","refund_prescription","refund_his_thuho_toathuoc","refund_schedule_appointment","refund_his_tamung_noitru"];
                let listCashIn = ["napas","one_pay","top-up","oh_card","epay_bank","nganluong","onepay_atm","onepay_visa"];

                var match = { deleted: { $ne: null } }
                if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
                if (options.status) match.status = options.status;
                if (options.invoiceType && options.invoiceType != 'all') match.invoiceType = { $in: [options.invoiceType] }
                if (options.invoiceType == 'recharge')
                    match.invoiceType = { $in: listCashIn }
                if (options.report_type) {
                    let listFindType = []
                    // Filter status = 'paid'
                    match.status = 'paid';
                    if (options.invoiceType && options.invoiceType != 'all')
                        if (options.report_type == 'all') {
                            if (options.invoiceType != 'all')
                                listFindType.push(options.invoiceType)
                            var refund = InvTypeRefund(options.invoiceType)
                            if (refund != "" && listFindType.indexOf(refund) == -1) {
                                listFindType.push(refund)
                            }
                        } else if (options.report_type == 'refund') {
                            var refund = InvTypeRefund(options.invoiceType)
                            if (refund != "" && listFindType.indexOf(refund) == -1) {
                                listFindType.push(refund)
                            }
                        } else {
                            listFindType.push(options.invoiceType)
                        }
                    else {
                        listType.forEach(item => {
                            if (options.report_type == 'all') {
                                listFindType.push(item)
                                var refund = InvTypeRefund(item)
                                if (refund != "" && listFindType.indexOf(refund) == -1) {
                                    listFindType.push(refund)
                                }
                            } else if (options.report_type == 'refund') {
                                var refund = InvTypeRefund(item)
                                if (refund != "" && listFindType.indexOf(refund) == -1) {
                                    listFindType.push(refund)
                                }
                            }else {
                                listFindType.push(item)
                            }
                        })
                    }

                    if (options.invoiceType  == 'all_recharge'){
                        listFindType =[ ... listCashIn ] ;
                        listFindType.push('debit');
                    }

                    if (listFindType.length > 0)
                        match.invoiceType = { $in: listFindType }

                    if (options.invoiceType === 'recharge')
                        match.invoiceType = { $in : listCashIn }
    
                }
                if (options.payment && options.payment != 'all') {
                    match.payment = options.payment;
                }

                if (options.from) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        })
                    } else {
                        match["$and"] = [{
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        }]
                    }
                }

                if (options.to) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $lte: new Date(options.to)
                            }
                        })
                    } else {
                        {
                            match["$and"] = [{
                                'created_time': {
                                    $lte: new Date(options.to)
                                }
                            }]
                        }
                    }
                }

                if (options.code) {
                    match.code = options.code;
                }

                if (options.creator) {
                    match.creator = options.creator;
                }

                if (options.user) {
                    match.user = options.user;
                }

                if (options.isAccounting) {
                    if (options.isAccounting === "true") {
                        match.isAccounting = true;
                    }else if(options.isAccounting === "false"){
                        match.isAccounting = { $in : [null,false] };
                    }
                }

                if (options.hasOwnProperty("debit_returned")) {
                    if (options.debit_returned == "true") {
                        match['debit_info.transfer.isReturned'] = { $in : [true, "true"] };
                    }else if(options.debit_returned == "false"){
                        match['debit_info.transfer.isReturned'] = { $in : [null,false] };
                    }
                }

                if (options.payment_method) {
                    match['debit_info.payment_method'] = options.payment_method;
                }


                // const today = new Date();
                // const startTime = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0));
                // const endTime = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999))
                // if (match["$and"]) {
                //     match["$and"].push({
                //         'created_time': {
                //             $gte: startTime
                //         }
                //     }, {
                //             'created_time': {
                //                 $lte: endTime
                //             }
                //         })
                // } else {
                //     match["$and"] = [{
                //         'created_time': {
                //             $gte: startTime
                //         }
                //     }, {
                //         'created_time': {
                //             $lte: endTime
                //         }
                //     }]
                // }

                if(options.debit_type){
                    match['debit_info.type'] = options.debit_type
                }

                if(options.debit_serial){
                    match['debit_info.serial'] = options.debit_serial;
                }

                if (options.search && options.search != "") {
                    const searchTemplate = {
                        $regex: `.*${options.search}.*`,
                        $options: 's'
                    };
                    matchSearch["$or"] = [
                        {code: searchTemplate}, 
                        {"creator.username": searchTemplate}, 
                        {"user.username": searchTemplate}, 
                        {"creator.first_name": searchTemplate}, 
                        {"creator.last_name": searchTemplate}, 
                        {"user.first_name": searchTemplate}, 
                        {"user.last_name": searchTemplate},
                        // {
                        //     "$match": { 'user.type' : 2 }
                        // }
                    ];
                }

                if (options.cash_in_source){
                    match['cash_in_source'] = options.cash_in_source;
                }
                
                if (options.creators) {
                    match.creator = { $in : options.creators };
                }

                let aggregate = [{ $match: match }];

                if (options.group) {
                    aggregate.push = {'$match' : { '$user.group' : options.group }};
                }

                if(options.withdraw_gr_by_creator == true || options.withdraw_gr_by_creator == 'true'){
                    if(typeof aggregate.push === 'object'){
                        aggregate.push['$group'] = {
                            _id: "$creator" ,
                            status: { $first : "$status" },
                            totalCredit: { $sum : "$totalCredit" },
                            payment: { $first : "$payment" },
                            paymentSystem: { $first : "$paymentSystem" },
                            invoiceType: { $first : "$invoiceType" },
                            cashType: { $first : "$cashType" },
                            totalInvoice: {$sum: 1}
                          }
                    }else{
                        aggregate.push({
                            $group: {
                              _id: "$creator" ,
                              status: { $first : "$status" },
                              totalCredit: { $sum : "$totalCredit" },
                              payment: { $first : "$payment" },
                              paymentSystem: { $first : "$paymentSystem" },
                              invoiceType: { $first : "$invoiceType" },
                              cashType: { $first : "$cashType" },
                              totalInvoice: {$sum: 1}
                            }
                          });
                    }
                }

                // console.log('match GetReport==',JSON.stringify(match));
                invoiceModel.aggregate(aggregate).then(function (result) {
                    const {totalPaidInvoice, totalCredit, totalParaclinical, totalService} = result.reduce((rs, currentItem) => {
                        if(currentItem && currentItem.status === 'paid'){
                            rs['totalPaidInvoice']++;
                        }
                        rs['totalCredit'] += (currentItem.totalCredit || 0);
                        rs['totalParaclinical'] += (currentItem.invoiceType === 'paraclinical' ? 1 : 0)
                        rs['totalService'] += (currentItem.invoiceType === 'service' ? 1 : 0)
                        return rs;   
                    }, {
                        totalPaidInvoice: 0,
                        totalCredit: 0,
                        totalParaclinical: 0,
                        totalService: 0
                    })
                    const totalNewInvoice = result.length - totalPaidInvoice;
                    let totalCashIn = 0;
                    let totalPayMoney = 0;
                    let totalPayCredit = 0
                    let totalRefund = 0
                    let totalInvoice = result.length;
                    let totalKeepMoney = 0;
                    let totalReturnMoney = 0;

                    result.forEach(item => {
                        if (listCashIn.indexOf(item.invoiceType) > -1 && item.status == 'paid') {
                            totalCashIn += item.totalCredit;
                        }

                        if (listType.indexOf(item.invoiceType) > -1 && item.status == 'paid') {
                            if (item.payment == 'prepay' && item.cashType === "out") {
                                // Payment credit 
                                totalPayCredit += item.totalCredit
                            } else {
                                // Payment money
                                totalPayMoney += item.totalCredit
                            }

                        }

                        if (listRefund.indexOf(item.invoiceType) > -1 && item.status == 'paid') {
                            totalRefund += item.totalCredit;
                        }
                        //Nếu rút tiền
                        if(item.invoiceType == "debit" && item.keep_draw_money){
                            totalKeepMoney += item.keep_draw_money.keep_amount || 0;
                            totalReturnMoney += item.keep_draw_money.return_amount || 0;
                        }
                        
                    })
                    resolve({ 
                        totalPaidInvoice, 
                        totalNewInvoice, 
                        totalCredit, 
                        totalParaclinical, 
                        totalService, 
                        totalCashIn, 
                        totalPayCredit, 
                        totalPayMoney, 
                        totalRefund, 
                        totalInvoice,
                        totalKeepMoney,
                        totalReturnMoney
                    })
                }).catch(function (error) { throw error; })
                
            } catch (ex) {
                reject(ex);
            }
        })
    },
    GetReportRecharge: async (options) => {
        return new Promise(async function (resolve, reject) {
            try {
                options = Helper.DefaultListOption(options);
                let matchSearch = {};
                let listCashIn = ["napas","one_pay","top-up","oh_card","epay_bank","nganluong","onepay_atm","onepay_visa"]

                var match = {  status : 'paid',deleted: { $ne: null } }
                if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
                if (options.status) match.status = options.status;
                if(options.invoiceType)
                    if (options.invoiceType == 'all_recharge'){
                        let listFindType = [ ...listCashIn]
                        listFindType.push('debit')
                        match['invoiceType'] =  { $in : listFindType }
                    }
                    else 
                        match['invoiceType'] = options.invoiceType
                if (options.from) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        })
                    } else {
                        match["$and"] = [{
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        }]
                    }
                }

                if (options.to) {
                    if (match["$and"]) {
                        match["$and"].push({
                            'created_time': {
                                $lte: new Date(options.to)
                            }
                        })
                    } else {
                        {
                            match["$and"] = [{
                                'created_time': {
                                    $lte: new Date(options.to)
                                }
                            }]
                        }
                    }
                }

                if(options.code){
                    match.code = options.code;
                }

                // if (options.creator){
                //     match.creator = options.creator;
                // }

                if (options.user){
                    match.user = options.user;
                }

                if (options.search && options.search != "") {
                    const searchTemplate = {$regex: `.*${options.search}.*`,$options: 's'};
                    
                    matchSearch["$or"] = [
                        { code: searchTemplate },
                        { "creator.username": searchTemplate },
                        { "user.username": searchTemplate },
                        { "creator.first_name": searchTemplate },
                        { "creator.last_name": searchTemplate },
                        { "user.first_name": searchTemplate },
                        { "user.last_name": searchTemplate }
                    ];
                }

                if (options.cash_in_source){
                    match['cash_in_source'] = options.cash_in_source;
                }

                if (options.creators) {
                    match.creator = { $in : options.creators };
                }

                if (options.isAccounting) {
                    if (options.isAccounting === "true") {
                        match.isAccounting = true;
                    }else if(options.isAccounting === "false"){
                        match.isAccounting = { $in : [null,false] };
                    }
                }

                if (options.sources && options.sources.length !== 0) {
                    match.cash_in_source = {$in : options.sources};
                }

                if (options.debit_sources && options.debit_sources.length !== 0) {
                    match["debit_info.payment_method"] = {$in : options.debit_sources};
                }

                let aggregate = [
                    { $match: match },
                    {
                        $lookup: {
                            from: "invoices",
                            localField: "debit_by",
                            foreignField: "_id",
                            as: "debit_by"
                        }
                    },
                    {
                        $unwind: { path: "$debit_by", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $group : {
                            _id: null,
                            total: {$sum : 1},
                            napas: { $sum: { $cond: [{ $eq: ["$invoiceType", "napas"] }, "$totalCredit", 0] } },
                            one_pay: { $sum: { $cond: [{ $eq: ["$invoiceType", "one_pay"] }, "$totalCredit", 0] } },
                            top_up: { $sum: { $cond: [{ $eq: ["$invoiceType", "top-up"] }, "$totalCredit", 0] } },
                            oh_card: { $sum: { $cond: [{ $eq: ["$invoiceType", "oh_card"] }, "$totalCredit", 0] } },
                            epay_bank: { $sum: { $cond: [{ $eq: ["$invoiceType", "epay_bank"] }, "$totalCredit", 0] } },
                            nganluong: { $sum: { $cond: [{ $eq: ["$invoiceType", "nganluong"] }, "$totalCredit", 0] } },
                            onepay_atm: { $sum: { $cond: [{ $eq: ["$invoiceType", "onepay_atm"] }, "$totalCredit", 0] } },
                            onepay_visa: { $sum: { $cond: [{ $eq: ["$invoiceType", "onepay_visa"] }, "$totalCredit", 0] } },
                            debit: {
                                $sum : { 
                                    $cond : [
                                        { 
                                            $eq : [
                                                "$debit_by.invoiceType",
                                                "debit"
                                            ]
                                        },
                                        "$debit_by.totalCredit",0
                                    ]
                                }
                            },
                            cash: { $sum: { $cond: [{ $eq: ["$cash_in_source", "in_cash"] }, 1, 0] } },
                            transfer: { $sum: { $cond: [{ $eq: ["$cash_in_source", "transfer"] }, 1, 0] } }
                        }
                    }
                ]
               

                console.log('match GetReportRecharge  ==',JSON.stringify(match));
                var result = await invoiceModel.aggregate(aggregate);

                resolve(result);
                
            } catch (ex) {
                console.error(ex);
                reject(ex);
            }
        })
    },
    GetInvoiceByUser: (options)=> {
        let match = { 
            status : 'paid',
            // invoiceType: { $in: ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "oh_foundation", "schedule_appointment"] } 
        };
        let aggregate = [];

        options = Helper.DefaultListOption(options);
        
        if (options.export) { delete options.limit }

        if (options.userid){ match.user = mongoose.Types.ObjectId(options.userid) };
        
        if (options.from) {
            if (match["$and"]) {
                match["$and"].push({ 'created_time': { $gte: new Date(options.from) } });
            } else {
                match["$and"] = [{ 'created_time': { $gte: new Date(options.from) } }]
            }
        }

        if (options.to) {
            if (match["$and"]) {
                match["$and"].push({ 'created_time': { $lte: new Date(options.to) } })
            } else {
                { match["$and"] = [{ 'created_time': { $lte: new Date(options.to) } }] }
            }
        }

        aggregate.push({$match : match});

        if (options.limit) {
            aggregate.push({ $skip : options.offset } , { $limit : options.limit })
        }

        aggregate.push(
            { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
            { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
            { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "users" } },
            { $unwind: { path: "$users", preserveNullAndEmptyArrays: true } }
        )

        aggregate.push(
            { $sort : options.sort },
            {
                $project : {
                    _id : 1,
                    username : '$users.username',
                    name : { $concat : ["$users.last_name", " ", "$users.first_name"] },
                    created_time : { $dateToString: { format: "%d/%m/%Y", date: '$created_time' } },
                    code : 1,
                    invoiceType : 1,
                    totalCredit : 1,
                    payment : 1,
                    invoiceRefund : 1
                }
            }
        );
        
        return aggregate;
    },
    GetInvoiceByUserCount: (options)=> {
        let match = { 
            status : 'paid',
            // invoiceType: { $in: ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "oh_foundation", "schedule_appointment"] } 
        };
        let aggregate = [];

        if (options.userid){ match.user = mongoose.Types.ObjectId(options.userid) };
        
        if (options.from) {
            if (match["$and"]) {
                match["$and"].push({ 'created_time': { $gte: new Date(options.from) } });
            } else {
                match["$and"] = [{ 'created_time': { $gte: new Date(options.from) } }]
            }
        }

        if (options.to) {
            if (match["$and"]) {
                match["$and"].push({ 'created_time': { $lte: new Date(options.to) } })
            } else {
                { match["$and"] = [{ 'created_time': { $lte: new Date(options.to) } }] }
            }
        }

        aggregate.push({$match : match});

        aggregate.push(
            { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
            { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: 0,
                    count: { $sum: 1 },
                    totalCredit: { $sum: { $cond: [{ $ne: ["$invoiceRefund", null] }, "$totalCredit", 0] } }
                }
            }
        )

        // aggregate.push({ $sort : options.sort });
        
        return aggregate;
    }
};

function InvTypeRefund(invType) {
    switch (invType) {
        case 'presctiption':
            return 'refund_prescription';
        case 'paraclinical':
            return 'refund_paraclinical';
        case 'appointment':
            return 'refund_appointment';
        case 'schedule_appointment':
            return 'refund_schedule_appointment';
        case 'service':
            return 'refund_service';
        case "his_thuho_ngoaitru":
            return 'refund_his_thuho_ngoaitru';
        case "his_tamung_noitru":  
            return 'refund_his_tamung_noitru'; 
        case "his_thuho_toathuoc":     
            return 'refund_his_thuho_toathuoc';
        
    }

    return "";
}
