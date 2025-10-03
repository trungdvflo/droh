/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "call_history",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
//var callHistoryModel = mongoose.model("CallHistory",callHistorySchema,"call_history")
try {
    var callHistoryModel = require('../schema/index')["call_history"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder')) {
    separateFolder = nconf.get('separateFolder')
}
var url = "localhost/";
var physical_path = "C:" + separateFolder + "inetpub" + separateFolder + "wwwroot" + separateFolder;

var limit = 25;
if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}
if (imageConf) {
    if (imageConf.url) {
        url = imageConf.url;
    }

    if (imageConf.physical_path) {
        physical_path = imageConf.physical_path
    }
}
var CallHistory = {
    Model : callHistoryModel,
    GetAll: function (callback, options) {
        logModel.funcName = "getAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call get all!!!", logObj);
        try {
            var page = null;
            var offset = 0;
            var user = null;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }

                if (options.user) {
                    user = options.user;
                }
            }
            var query = callHistoryModel.find({})
            if (user) {
                Helper.ConsoleLog(user);
                query = callHistoryModel.find({ $or: [{ from: user }, { to: user }] })
            }

            query.limit(limit).skip(offset).sort({ created_time: -1 })

            query.populate([
                {
                    path: "from", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                },
                {
                    path: "to", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                }
            ])

            query.exec(function (err, result) {
                if (err) {
                    callback(err, null);
                    logger.error(err, logObj);
                    return;
                }
                for (var i = 0; i < result.length; i++) {
                    if (result[i].from && result[i].from.avatar) {
                        if (result[i].from.avatar.url.indexOf(url) == -1) {
                            result[i].from.avatar.url = url + result[i].from.avatar.url;
                        }
                        result[i].from.physical_path = physical_path + result[i].from.physical_path;
                    }

                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1) {
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                        result[i].to.physical_path = physical_path + result[i].to.physical_path;
                    }
                }


                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneByID: function (id, callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            Helper.ConsoleLog(id);
            var query = callHistoryModel.find({ _id: id })
            query.populate([
                {
                    path: "from", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                },
                {
                    path: "to", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                }
            ])
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err, null);
                    logger.error(err, logObj);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].from && result[i].from.avatar) {
                        if (result[i].from.avatar.url.indexOf(url) == -1) {
                            result[i].from.avatar.url = url + result[i].from.avatar.url;
                        }
                        result[i].from.physical_path = physical_path + result[i].from.physical_path;
                    }

                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1) {
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                        result[i].to.physical_path = physical_path + result[i].to.physical_path;
                    }
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneByIDV2: function (id) {
        logModel.funcName = "FindOneByIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByIDV2!!!",logObj);
        console.log("FindOneByIDV2")
        return new Promise(function (resolve, reject) {
            try {
                var query = callHistoryModel.find({ _id: id })
                query.populate([
                    {
                        path: "from", populate: {
                            path: 'avatar',
                            model: 'image'
                        }, select: ["username", "first_name", "last_name", "avatar"]
                    },
                    {
                        path: "to", populate: {
                            path: 'avatar',
                            model: 'image'
                        }, select: ["username", "first_name", "last_name", "avatar"]
                    }
                ]).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })


            } catch (ex) {
                console.log(ex);
                reject(ex)
            }
        })
    },
    Create: function (callhistory, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            callhistory.created_time = Helper.GetCurrentDate();
            callhistory.modified_time = Helper.GetCurrentDate();
            callHistoryModel.create(callhistory, function (err, result) {
                if (err) {
                    callback(err, null);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateByID: function (id, callhitory, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            callHistoryModel.update({ _id: id }, {
                $set: {
                    start_time: callhitory.start_time,
                    end_time: callhitory.end_time,
                    duration: callhitory.duration
                }
            }, function (err, result) {
                if (err) {
                    callback(err, null);
                    log.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    DeleteByID: function (id, callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!", logObj);
        try {
            callHistoryModel.update({ _id: id }, { $set: { deleted: 1 } }, function (err, result) {
                if (err) {
                    callback(err, null);
                    log.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetTest: function (callback) {
        try {
            callHistoryModel.aggregate([{
                $lookup:
                    {
                        from: "payment_his",
                        localField: "cash_out.call_history",
                        foreignField: "_id",
                        as: "call_pay_his_docs"
                    }
            }], function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex);
        }
    },
    FindByOption: function (condition, callback, options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!", logObj);
        try {
            var page = null;
            var offset = 0;
            var user = null;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }
            }
            var query = callHistoryModel.find(condition)
            query.limit(limit).skip(offset)
            query.populate([
                {
                    path: "from", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                },
                {
                    path: "to", populate: {
                        path: 'avatar',
                        model: 'image'
                    }, select: ["username", "first_name", "last_name", "avatar"]
                }
            ])
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err, null);
                    logger.error(err, logObj);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].from && result[i].from.avatar) {
                        if (result[i].from.avatar.url.indexOf(url) == -1) {
                            result[i].from.avatar.url = url + result[i].from.avatar.url;
                        }
                        result[i].from.physical_path = physical_path + result[i].from.physical_path;
                    }

                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1) {
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                        result[i].to.physical_path = physical_path + result[i].to.physical_path;
                    }
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetPageCountByOption1: function (condition, callback) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!", logObj);
        try {
            if (!condition.status) {
                condition.status = { $ne: -9 }
            }
            var query = callHistoryModel.find(condition).count(function (err, count) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }
                var pageCount = Math.ceil(count / limit)
                var result = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex, logObj);
        }
    },
    GetPageCountByOption: function (condition, callback) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!", logObj);
        try {
            var query = callHistoryModel.aggregate([
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "from",
                            foreignField: "_id",
                            as: "from"
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "to",
                            foreignField: "_id",
                            as: "to"
                        }
                },
                {
                    $match: condition
                },
                {
                    $unwind: "$from"
                },
                {
                    $unwind: "$to"
                },
                {
                    $count: "records"
                }
            ])
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj);
                    return;
                }

                var count = 0;
                if (result.length > 0) {
                    count = result[0].records
                }
                var pageCount = Math.ceil(count / limit)
                var result = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex);
            logger.error(ex, logObj);
        }
    },
    FindLookup: function (condition, callback, options) {
        var page = null;
        var offset = 0;

        if (options) {
            if (options.page && options.page > 1) {
                page = options.page;
                offset = (page - 1) * limit
            }
        }
        var query = callHistoryModel.aggregate([
            {
                $lookup:
                    {
                        from: "users",
                        localField: "from",
                        foreignField: "_id",
                        as: "from"
                    }
            },
            {
                $lookup:
                    {
                        from: "users",
                        localField: "to",
                        foreignField: "_id",
                        as: "to"
                    }
            },
            {
                $match: condition
            },
            {
                $unwind: "$from"
            },
            {
                $unwind: "$to"
            }
        ])
        query.limit(limit).skip(offset)
        query.exec(function (err, result) {
            if (err) {
                Helper.ConsoleLog(err);
                callback(err);
                logger.error(err);
                return;
            }

            callback(null, result);
        })
    },
    ReportCallHistoryByOption: function (condition, callback, options) {
        logModel.funcName = "ReportCallHistoryByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportCallHistoryByOption!!!", logObj);
        try {
            callHistoryModel.count(condition, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, { count: result });
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    GetTop5DoctorHaveManyCall: function (callback) {
        logModel.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetTop5DoctorHaveManyCall!!!", logObj);
        try {
            callHistoryModel.aggregate([
                {
                    $group: {
                        _id: '$to',
                        to: { $last: "$to" },
                        count: {
                            $sum: 1
                        }
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "to",
                        foreignField: "_id",
                        as: "to"
                    }
                },
                {
                    $unwind: { path: "$to", preserveNullAndEmptyArrays: true }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "to.avatar",
                            foreignField: "_id",
                            as: "to.avatar"
                        }
                },
                {
                    $unwind: { path: "$to.avatar", preserveNullAndEmptyArrays: true }
                },
                {
                    $project: {
                        "count": 1,
                        "to.username": 1,
                        "to.first_name": 1,
                        "to.last_name": 1,
                        "to.avatar.url": 1,
                        "_id": 1
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1) {
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                    }
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    /*
     * function count video call by user call
     */
    CountVideoByCaller: function (userid, callback) {
        logModel.funcName = "CheckCallFirst";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CheckCallFirst!!!", logObj);
        try {
            userid = mongoose.Types.ObjectId(userid)
            callHistoryModel.aggregate([
                {
                    $match: { from: userid }
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    GetList: function (callback, options) {
        logModel.funcName = "GetList";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetList!!!", logObj);
        try {
            var limitRecord = 100;
            var showAll = false;
            var offset = 0;
            var sort = { created_time: -1 };
            var condition = { deleted: { $ne: 1 } }
            var conditionSearch = {}
            var limitField = {
                "from.username": 1,
                "from.first_name": 1,
                "from.last_name": 1,
                "from.type": 1,
                "from._id": 1,
                "from.avatar.url": 1,
                "to.username": 1,
                "to.first_name": 1,
                "to.last_name": 1,
                "to.type": 1,
                "to._id": 1,
                "to.avatar.url": 1,
                "status": 1,
                "created_time": 1,
                "modified_time": 1,
                "remind": 1,
                "duration": 1,
                "_id": 1,
                "room": 1,
                "start_time": 1,
                "end_time": 1
            }

            if (options) {
                if (options.showAll) {
                    showAll = true;
                }

                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }

                if (options.user) {
                    condition["$or"] = [
                        { "from._id": mongoose.Types.ObjectId(options.user) },
                        { "to._id": mongoose.Types.ObjectId(options.user) }
                    ]
                }

                if (options.status) {
                    condition["status"] = parseInt(options.status);
                }

                if (options.multiStatus) {
                    condition["status"] = { $in: options.multiStatus };
                }

                if (options.from) {
                    condition["from._id"] = mongoose.Types.ObjectId(options.from)
                }

                if (options.to) {
                    condition["to._id"] = mongoose.Types.ObjectId(options.to)
                }

                if (options.limit_minutes) {
                    var convertDate = new Date(new Date - parseInt(options.limit_minutes) * 60 * 1000);
                    if (condition["$and"]) {
                        condition["$and"].psuh({
                            created_time: { $lte: convertDate }
                        })
                    } else {
                        condition["created_time"] = { $lte: convertDate }
                    }
                }

                if (options.reminded || options.reminded == 0) {
                    if (parseInt(options.reminded) == 0) {
                        if (condition["$or"]) {
                            condition["$or"].push({
                                reminded: parseInt(options.remind)
                            })
                            condition["$or"].push({
                                reminded: { $eq: null }
                            })
                        } else {
                            condition["$or"] = [
                                {
                                    reminded: parseInt(options.reminded)
                                },
                                {
                                    reminded: { $eq: null }
                                }
                            ]
                        }
                    } else {
                        condition["reminded"] = parseInt(options.reminded);
                    }

                }
            }

            Helper.ConsoleLog(JSON.stringify(condition));

            if (showAll) {
                limitRecord = 1000;
                offset = 0;
            } else {
                limitRecord = limit;
            }
            callHistoryModel.aggregate([
                {
                    $match: conditionSearch
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "from",
                            foreignField: "_id",
                            as: "from"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$from",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "from.avatar",
                            foreignField: "_id",
                            as: "from.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$from.avatar",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "users",
                            localField: "to",
                            foreignField: "_id",
                            as: "to"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$to",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "to.avatar",
                            foreignField: "_id",
                            as: "to.avatar"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$to.avatar",
                            preserveNullAndEmptyArrays: true
                        }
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
                    $project: limitField
                }
            ], function (err, result) {
                if (err) {
                    callback(err, null);
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].from && result[i].from.avatar) {
                        if (result[i].from.avatar.url.indexOf(url) == -1) {
                            result[i].from.avatar.url = url + result[i].from.avatar.url;
                        }
                        /* result[i].from.physical_path = physical_path + result[i].from.physical_path;*/
                    }

                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1) {
                            result[i].to.avatar.url = url + result[i].to.avatar.url;
                        }
                        /*result[i].to.physical_path = physical_path + result[i].to.physical_path;*/
                    }
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    UpdateByOption: function (condition, updateInfo, callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!", logObj);
        try {
            callHistoryModel.update(condition, {
                $set: updateInfo
            }, {
                    multi: true
                }, function (err, result) {
                    if (err) {
                        callback(err, null);
                        logger.error(err, logObj);
                        Helper.ConsoleLog(err);
                        return;
                    }

                    callback(null, result);
                })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    StatInMonthMinByDoctorIDV2: function (doctor_id) {
        logModel.funcName = "StatInMonthMinByDoctorIDV2";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call StatInMonthMinByDoctorIDV2!!!", logObj);
        return new Promise(function(resolve,reject){
            try {
                var currentDate = Helper.GetCurrentDate();
                var strMonth = Helper.FindDateFromToByType("month",currentDate.getDate(),currentDate.getMonth()+ 1,currentDate.getFullYear())
                Helper.ConsoleLog(strMonth);
                Helper.ConsoleLog(doctor_id);
                callHistoryModel.aggregate([
                    { $match : { to :doctor_id } },
                    { $group : {
                        _id : "$to",
                        "total_sec" : { $sum :  {
                            $cond : [ { $and : [
                                { $gt : ["$modified_time",strMonth.data.fromDate] },
                                { $lt : ["$modified_time",strMonth.data.toDate] }
                            ]
                            }, "$duration",0 ]
                        } }
                    } }
                ]).then(function(result){
                    resolve(result);
                }).catch(function(err){
                    
                })
            }catch (ex){
                logger.error(ex, logObj);
                Helper.ConsoleLog(ex);
                reject(ex);
            }
        })
       
    }
}

module.exports = CallHistory;
