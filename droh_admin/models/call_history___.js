/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger')
var common = require('../service/common')
var ExportHelper = require("../helper/export_helper")

var logModel = {
    funcName: "",
    fileName: "call_history",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose')

var Schema = mongoose.Schema;
var callHistorySchema = new Schema({
    from: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    to: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    start_time: Date,
    end_time: Date,
    duration: Number,
    created_time: Date,
    modified_time: Date
}, {_v: false});

//var callHistoryModel = mongoose.model("CallHistory", callHistorySchema, "call_history")
try{
    var callHistoryModel = require('../schema')['call_history']
}catch(ex){
    console.log(ex);
}
var nconf = require('nconf')
nconf.argv().env().file({file: appRoot + '/config/config.json'})
var imageConf = nconf.get('image')
var separateFolder = "\\"
if (nconf.get('separateFolder'))
    separateFolder = nconf.get('separateFolder')
var url = "localhost/"
var physical_path = "C:" + separateFolder + "inetpub" + separateFolder + "wwwroot" + separateFolder

var limit = 25
if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option')
    if (paging_option.limit)
        limit = paging_option.limit
}
if (imageConf) {
    if (imageConf.url) 
        url = imageConf.url
    if (imageConf.physical_path)
        physical_path = imageConf.physical_path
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
                if (options.user)
                    user = options.user
            }
            
            var query = (user) ? callHistoryModel.find({$or: [{from: user}, {to: user}]}) : callHistoryModel.find({})
            if (!options.isPrint)
                query.limit(limit).skip(offset)
            query.sort({created_time: -1})
            query.populate([
                {path: "from", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]},
                {path: "to", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]}
            ])
            query.exec(function (err, result) {
                if (err) {
                    callback(err, null)
                    return logger.error(err, logObj)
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
                callback(null, result)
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
            var query = callHistoryModel.find({_id: id})
            query.populate([
                {path: "from", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]},
                {path: "to", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]}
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
            callHistoryModel.update({_id: id}, {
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
            callHistoryModel.delete({_id: id}, function (err, result) {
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
            callHistoryModel.aggregate([{$lookup:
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
                {path: "from", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]},
                {path: "to", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]}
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
    GetPageCountByOption(condition, callback) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!", logObj);
        
        var myoption = CallHistory._getOption(condition)
        myoption.push({
            $count: "records"
        })
        try {
            var query = callHistoryModel.aggregate(myoption)
            query.exec((err, result) => {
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
    FindLookup(condition, callback, options) {
        logModel.funcName = "getAll"
        logObj = Helper.NewObjLogType(logModel)
        logger.info("call get all!!!", logObj)
        try {
            var page = null;
            var offset = 0;
            var user = null;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page;
                    offset = (page - 1) * limit
                }
                if (options.user)
                    user = options.user
            }
            
            var query = callHistoryModel.find( condition )
            //console.log('condition===========================', condition)
            if (!options.isPrint)
                query.limit(limit).skip(offset)
            query.sort({created_time: -1})
            query.populate([
                {path: "from", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]},
                {path: "to", populate: {
                        path: 'avatar',
                        model: 'Image'
                    }, select: ["username", "first_name", "last_name", "avatar"]}
            ])
            query.exec(function (err, result) {
                if (err) {
                    callback(err, null)
                    return logger.error(err, logObj)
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
                callback(null, result)
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    Print(condition, callback, options) {
        var query = callHistoryModel.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
                }
            }, {
                $lookup: {
                    from: "users",
                    localField: "to",
                    foreignField: "_id",
                    as: "to"
                }
            }, 
            { $match: condition }, 
            { $unwind: "$from" }, 
            { $unwind: "$to" }
        ])
        query.exec((err, result) => {
            if (err) {
                Helper.ConsoleLog(err)
                callback(err)
                return logger.error(err)
            }
            callback(null, result)
        })
    },
    Export(condition, callback, options) {
        var status = [
            '',
            'Thực hiện cuộc gọi',
            'Thành công',
            'Người gọi bận'
        ]
        var query = callHistoryModel.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
                }
            }, {
                $lookup: {
                    from: "users",
                    localField: "to",
                    foreignField: "_id",
                    as: "to"
                }
            }, 
            { $match: condition }, 
            { $unwind: "$from" }, 
            { $unwind: "$to" }
        ])
        query.exec((err, list) => {
            if (err) {
                Helper.ConsoleLog(err)
                callback(err)
                return logger.error(err)
            }
            var listCall = [];
            for(var i=0; i<list.length; i++) {
                listCall.push({
                    'Người gọi': list[i].from.first_name + " " + list[i].from.last_name,
                    'Người nhận': list[i].to.first_name + " " + list[i].to.last_name,
                    'Bắt đầu': common.toDatetime(list[i].start_time),
                    'Kết Thúc': common.toDatetime(list[i].end_time),
                    'Trạng thái': status[list[i].status],
                    'Thời gian(sec)': list[i].duration
                })                    
            }
            options.filename = 'call_history'
            ExportHelper.writeExcel(listCall, options.filename, (err,result) => {
                callback(listCall)
            })
        })
    },
    ReportCallHistoryByOption(condition, callback, options) {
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

                callback(null, {count: result});
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    GetTop5DoctorHaveManyCall(callback) {
        logModel.funcName = "GetTop5DoctorHaveManyCall";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetTop5DoctorHaveManyCall!!!", logObj);
        try {
            callHistoryModel.aggregate([
                {
                    $group: {
                        _id: '$to',
                        to: {$last: "$to"},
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
                    $unwind: {path: "$to", preserveNullAndEmptyArrays: true}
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
                    $unwind: {path: "$to.avatar", preserveNullAndEmptyArrays: true}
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
                {$sort: {count: -1}},
                {$limit: 5}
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
    Count(callback) {
        var myoption = CallHistory._getOption({})
        myoption.push({
            $count: "records"
        })
        var query = callHistoryModel.aggregate(myoption)
        query.exec((err, all) => {
            var all = all[0] ? all[0].records : 0
            var start = new Date()
            start.setHours(0, 0, 0, 0)
            todayIs = {start_time: {$gte: start}}
            callHistoryModel.count(todayIs, (err, today) => {
                todayIs.status = 1
                callHistoryModel.count(todayIs, (err, todayOpening) => {
                    callback({all, today, todayOpening})
                })
            })
        })
    },
    _getOption(condition) {
        //console.log('condition===================================', condition)
        return [
            {
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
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
                $match: condition
            },
            {
                $unwind: "$from"
            },
            {
                $unwind: "$to"
            }
        ]
    }
}

module.exports = CallHistory