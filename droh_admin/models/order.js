/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "order",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
//var OrderModel = mongoose.model("Order",orderSchema,"order");
try {
    var OrderModel = require('../schema')['order']
} catch (ex) {
    console.log(ex);
}
// config
var limit = 100;
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({
        file: appRoot + '/config/config.json'
    });

if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}

var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder')) {
    separateFolder = nconf.get('separateFolder')
}
var url = "localhost/";
var physical_path = "C:" + separateFolder + "inetpub" + separateFolder + "wwwroot" + separateFolder;

if (imageConf) {
    if (imageConf.url) {
        url = imageConf.url;
    }

    if (imageConf.physical_path) {
        physical_path = imageConf.physical_path
    }
}


var Order = {
    Model: OrderModel,
    GetList: function (callback, options) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!", logObj);
        try {
            var sort = {
                created_time: -1
            }
            var offset = 0;
            var limitRecord = limit || 25;
            var fields = {}
            var condition = {
                categoryType : { $in : ['normal','examination','request_paraclinical'] },
                deleted: {
                    $ne: 1
                }
            }
            var condition3 = {

            }
            var showAll = false;
            var conditionSearch = {}
            if (options) {
                if (options.limit) {
                    limitRecord = parseInt(options.limit);
                }

                if (options.status) {
                    condition["status"] = parseInt(options.status)
                }

                if (options.showAll) {
                    showAll = true;
                }

                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limitRecord;
                }

                if (options.user) {
                    condition["user"] = mongoose.Types.ObjectId(options.user);
                }

                if (options.service) {
                    condition["service"] = mongoose.Types.ObjectId(options.service);
                }

                if (options.from) {
                    if (condition["$and"]) {
                        condition["$and"].push({
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        })
                    } else {
                        condition["$and"] = [{
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        }]
                    }
                }

                if (options.to) {
                    if (condition["$and"]) {
                        condition["$and"].push({
                            'created_time': {
                                $lte: new Date(options.to)
                            }
                        })
                    } else {
                        {
                            condition["$and"] = [{
                                'created_time': {
                                    $lte: new Date(options.to)
                                }
                            }]
                        }
                    }
                }

                if (options.search && options.search != "") {
                    conditionSearch["$text"] = {
                        $search: "\"" + options.search + "\""
                    }
                }

                if(options.list_profile){
                    options.list_profile.forEach(item =>{
                        item = mongoose.Types.ObjectId(item);
                    })

                    var list_profile = [];
                    for(var i=0;i < options.list_profile.length;i++){
                        list_profile.push(mongoose.Types.ObjectId(options.list_profile[i]))
                    }

                    condition["profile"] = {
                        $in : list_profile
                    }
                }

                if(options.serial){
                    condition["serial_exam"] = options.serial
                }
                // if (options.phone) {
                //     condition3['user.username'] = options.phone;
                // }

                // if (options.patient_code)
                //     condition3['profile.his_profile.patient_code'] = options.patient_code;

                // if (options.serial_code)
                //     condition3["serial_exam.code"] = options.serial_code;

                if (options.order_status)
                    condition["order_status"] = options.order_status

                if(options.category_type)
                    condition.categoryType = options.category_type;

                if (options.source)
                    condition.source = options.source
            }

            console.log("condition ==", JSON.stringify(condition));

            Helper.ConsoleLog(JSON.stringify(conditionSearch))

            if (showAll) {
                limitRecord = 1000;
                offset = 0;
            } else {
                limitRecord = limit;
            }

            fields = {
                "user._id": 1,
                "user.username": 1,
                "service._id": 1,
                "service.title": 1,
                "service.code": 1,
                "service.provider": 1,
                "first_name": 1,
                "last_name": 1,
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
                "serial_exam": 1,
                "source" : 1
            };

            OrderModel.aggregate([
                {
                    $match: conditionSearch
                },
                {
                    $match: condition
                },
                {
                    $sort: sort
                },
                {
                    $skip: offset
                },
                {
                    $limit: limitRecord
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
                        from: "series_exam",
                        localField: "serial_exam",
                        foreignField: "_id",
                        as: "serial_exam"
                    }
                },
                {
                    $unwind: {
                        path: "$serial_exam",
                        preserveNullAndEmptyArrays: true
                    }
                },
                // {
                //     $match: condition
                // },
                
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
                        from: "images",
                        localField: "service.service_img",
                        foreignField: "_id",
                        as: "service.service_img"
                    }
                },
                {
                    $unwind: {
                        path: "$service.service_img",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: fields
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    console.error(err);
                    return;
                }

                console.log("count result =",result.length);

                for (var i = 0; i < result.length; i++) {
                    if (result[i].service.service_img && result[i].service.service_img.url) {
                        if (result[i].service.service_img.url.indexOf(url) == -1) {
                            result[i].service.service_img.url = url + result[i].service.service_img.url;
                        }
                    }
                }

                callback(null, result);
            })

        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    FindOneByID: function (id, callback, options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            var fields = {}
            var condition = {
                deleted: {
                    $ne: 1
                },
                _id: mongoose.Types.ObjectId(id)
            }

            fields = {
                "user._id": 1,
                "user.first_name": 1,
                "user.last_name": 1,
                "user.username": 1,
                "service._id": 1,
                "service.title": 1,
                "service.code": 1,
                "service.service_img.url": 1,
                "service.status": 1,
                "user.sex": 1,
                "first_name": 1,
                "payment_type": 1,
                "last_name": 1,
                "phone": 1,
                "location": 1,
                "note": 1,
                "status": 1,
                "code": 1,
                "total_credit": 1,
                "total_money": 1,
                "discount": 1,
                "created_time": 1,
                "modified_time": 1,
                "invoice": 1,
                "categoryType": 1,
                "paraclinicals": 1,
                "order_status": 1,
                "profile": 1,
                "registerAgain": 1,
                "serial_exam": 1,
                "source" : 1
            }

            OrderModel.aggregate([{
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
                        from: "images",
                        localField: "service.service_img",
                        foreignField: "_id",
                        as: "service.service_img"
                    }
                },
                {
                    $unwind: {
                        path: "$service.service_img",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "series_exam",
                        localField: "serial_exam",
                        foreignField: "_id",
                        as: "serial_exam"
                    }
                },
                {
                    $unwind: {
                        path: "$serial_exam",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: condition
                },
                {
                    $project: fields
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].service.service_img && result[i].service.service_img.url) {
                        if (result[i].service.service_img.url.indexOf(url) == -1) {
                            result[i].service.service_img.url = url + result[i].service.service_img.url;
                        }
                    }
                }
                callback(null, result);
            })

        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    Create: function (order, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            OrderModel.create(order, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    UpdateByID: function (id, updateInfo, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            OrderModel.update({
                    _id: id
                }, {
                    $set: updateInfo
                },
                function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }


                    callback(null, result);
                })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    GetPageCount: function (callback, options) {
        logModel.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCount!!!", logObj);
        try {
            var sort = {
                created_time: -1
            }
            var offset = 0;
            var limitRecord = 100;
            var fields = {}
            var condition = {
                deleted: {
                    $ne: 1
                }
            }
            var showAll = false;
            var conditionSearch = {};
            if (options) {
                if (options.status) {
                    condition["status"] = parseInt(options.status)
                }

                if (options.showAll) {
                    showAll = true;
                }

                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit;
                }

                if (options.user) {
                    condition["user._id"] = mongoose.Types.ObjectId(options.user);
                }

                if (options.service) {
                    condition["service._id"] = mongoose.Types.ObjectId(options.service);
                }

                if (options.from) {
                    if (condition["$and"]) {
                        condition["$and"].push({
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        })
                    } else {
                        condition["$and"] = [{
                            'created_time': {
                                $gte: new Date(options.from)
                            }
                        }]
                    }
                }

                if (options.to) {
                    if (condition["$and"]) {
                        condition["$and"].push({
                            'created_time': {
                                $lte: new Date(options.to)
                            }
                        })
                    } else {
                        {
                            condition["$and"] = [{
                                'created_time': {
                                    $lte: new Date(options.to)
                                }
                            }]
                        }
                    }
                }

                if (options.search && options.search != "") {
                    conditionSearch["$text"] = {
                        $search: "\"" + options.search + "\""
                    }
                }

                // if (options.phone) {
                //     condition['user.username'] = options.phone;
                // }

                // if (options.patient_code) {
                //     condition['profile.his_profile.patient_code'] = options.patient_code;
                // }

                // if (options.serial_code)
                //     condition["serial_exam.code"] = options.serial_code

                if(options.list_profile){
                    options.list_profile.forEach(item =>{
                        item = mongoose.Types.ObjectId(item);
                    })

                    var list_profile = [];
                    for(var i=0;i < options.list_profile.length;i++){
                        list_profile.push(mongoose.Types.ObjectId(options.list_profile[i]))
                    }

                    condition["profile"] = {
                        $in : list_profile
                    }
                }

                if(options.serial){
                    condition["serial_exam"] = options.serial
                }

                if (options.order_status)
                    condition["order_status"] = options.order_status;

                if(options.category_type)
                    condition.categoryType = options.category_type;
            }


            OrderModel.count(condition,function(err,count){
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                console.log(count)

                var pageCount = Math.ceil(count / limit)
                var response = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, response)
            })

            // OrderModel.aggregate([{
            //     $match: conditionSearch
            // },
            //     {
            //         $lookup: {
            //             from: "users",
            //             localField: "user",
            //             foreignField: "_id",
            //             as: "user"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$user",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "health_service",
            //             localField: "service",
            //             foreignField: "_id",
            //             as: "service"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$service",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     // {
            //     //     $lookup: {
            //     //         from: "images",
            //     //         localField: "service.service_img",
            //     //         foreignField: "_id",
            //     //         as: "service.service_img"
            //     //     }
            //     // },
            //     // {
            //     //     $unwind: {
            //     //         path: "$service.service_img",
            //     //         preserveNullAndEmptyArrays: true
            //     //     }
            //     // },
            //     {
            //         $lookup: {
            //             from: "profiles",
            //             localField: "profile",
            //             foreignField: "_id",
            //             as: "profile"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$profile",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "series_exam",
            //             localField: "serial_exam",
            //             foreignField: "_id",
            //             as: "serial_exam"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$serial_exam",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $match: condition
            //     },
            //     {
            //         $group: {
            //             _id: null,
            //             count: {
            //                 $sum: 1
            //             }
            //         }
            //     },
            //     {
            //         $project: {
            //             _id: 0,
            //             count: 1
            //         }
            //     }
            // ], function (err, result) {
            //     if (err) {
            //         callback(err);
            //         logger(err, logObj);
            //         Helper.ConsoleLog(err);
            //         return;
            //     }

            //     var count = 0
            //     if (result.length > 0) {
            //         count = result[0].count;
            //     }
            //     var pageCount = Math.ceil(count / limit)
            //     var response = {
            //         total: count,
            //         pages: pageCount,
            //         page_size: limit
            //     }
            //     callback(null, response)
            // })

        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    }
}

module.exports = Order;
