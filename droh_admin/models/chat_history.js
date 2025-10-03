/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger')
var common = require('../service/common')
var ExportHelper = require("../helper/export_helper")
var mongoose = require('mongoose')

var logModel = {
    funcName: "",
    fileName: "call_history",
    type: "model"
}
var logObj = "";
var Schema = mongoose.Schema

var chatHistorySchema = new Schema({
    from: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    to: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    room: Number,
    status: Number,
    last_message_time: Date,
    created_time: Date,
    modified_time: Date
}, {
    _v: false
})

//var chatHistoryModel = mongoose.model("ChatHistory", chatHistorySchema, "rooms-chat")
try {
    var chatHistoryModel = require('../schema')['room-list']
} catch (ex) {
    console.log(ex);
}

var nconf = require('nconf')
nconf.argv().env().file({
    file: appRoot + '/config/config.json'
})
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
var ChatHistory = {
    Model: chatHistoryModel,
    GetAll(callback, options) {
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

            //var params = (user) ? {$or: [{from: user}, {to: user}]} : {}
            var query = (user) ? chatHistoryModel.find({
                $or: [{
                    from: user
                }, {
                    to: user
                }]
            }) : chatHistoryModel.find({})
            if (!options.isPrint)
                query.limit(limit).skip(offset)
            query.sort({
                created_time: -1
            })
            query.populate([{
                    path: "from",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_name", "avatar", "fake"]
                },
                {
                    path: "to",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_   name", "avatar"]
                }
            ])
            query.exec(function (err, _r) {
                if (err) {
                    callback(err, null)
                    return logger.error(err, logObj)
                };
                if (options.fake) {
                    var result = _r.map(e => {
                        if (e.from && e.from.fake) {
                            return e
                        }
                    })
                } else
                    var result = JSON.parse(JSON.stringify(_r))
                console.log('check result', result)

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
    FindOneByID(id, callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            Helper.ConsoleLog(id);
            var query = chatHistoryModel.find({
                _id: id
            })
            query.populate([{
                    path: "from",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_name", "avatar"]
                },
                {
                    path: "to",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_name", "avatar"]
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
    Create(callhistory, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            callhistory.created_time = Helper.GetCurrentDate();
            callhistory.modified_time = Helper.GetCurrentDate();
            chatHistoryModel.create(callhistory, function (err, result) {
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
    UpdateByID(id, callhitory, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            chatHistoryModel.update({
                _id: id
            }, {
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
    DeleteByID(id, callback) {
        logModel.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call DeleteByID!!!", logObj);
        try {
            chatHistoryModel.delete({
                _id: id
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
    GetTest(callback) {
        try {
            chatHistoryModel.aggregate([{
                $lookup: {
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
    FindByOption(condition, callback, options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!", logObj);
        try {
            var page = null
            var offset = 0
            //var user = null;
            if (options) {
                if (options.page && options.page > 1) {
                    page = options.page
                    offset = (page - 1) * limit
                }
            }
            var query = chatHistoryModel.find(condition)
            query.limit(limit).skip(offset)
            query.populate([{
                    path: "from",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_name", "avatar", "fake"]
                },
                {
                    path: "to",
                    populate: {
                        path: 'avatar',
                        model: 'Image'
                    },
                    select: ["username", "first_name", "last_name", "avatar"]
                }
            ])
            query.exec(function (err, _r) {
                if (err) {
                    Helper.ConsoleLog(err)
                    callback(err, null)
                    return logger.error(err, logObj)
                };

                if (options.fake) {
                    var result = _r.map(e => {
                        if (e && e.from && e.from.fake) {
                            return e
                        }
                    })
                } else
                    var result = JSON.parse(JSON.stringify(_r))

                for (var i = 0; i < result.length; i++) {
                    if (result[i].from && result[i].from.avatar) {
                        if (result[i].from.avatar.url.indexOf(url) == -1)
                            result[i].from.avatar.url = url + result[i].from.avatar.url
                        result[i].from.physical_path = physical_path + result[i].from.physical_path
                    }
                    if (result[i].to && result[i].to.avatar) {
                        if (result[i].to.avatar.url.indexOf(url) == -1)
                            result[i].to.avatar.url = url + result[i].to.avatar.url
                        result[i].to.physical_path = physical_path + result[i].to.physical_path
                    }
                }
                callback(null, result)
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    notReplyOption() {
        return [{
                $lookup: {
                    from: "messenger",
                    localField: "_id",
                    foreignField: "room",
                    as: "chat"
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
                }
            },
            {
                $unwind: {
                    path: "$from",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    'from.type': 3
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
                $unwind: {
                    path: "$to",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    'to.type': 2
                }
            },
            {
                $project: {
                    _id: 1,
                    "sizeChat": {
                        $size: "$chat"
                    },
                    status: 1,
                    "from": 1,
                    "to": 1,
                    "last_message_time": "$created_time"
                }
            },
            {
                $match: {
                    sizeChat: 1
                }
            },
            {
                $project: {
                    _id: 1,
                    "status": 1,
                    "from.username": 1,
                    "from.type": 1,
                    "from.last_name": 1,
                    "from.first_name": 1,
                    "from.fake": 1,
                    "to.username": 1,
                    "to.type": 1,
                    "to.last_name": 1,
                    "to.first_name": 1,
                    "last_message_time": 1
                }
            }
        ]
    },
    GetPageCountByOption(condition, callback) {
        logModel.funcName = "GetPageCountByOption"
        logObj = Helper.NewObjLogType(logModel)
        logger.info("call GetPageCountByOption!!!", logObj)
        try {
            var query = chatHistoryModel.aggregate([{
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
    FindLookup(condition, callback, options) {
        var page = null
        var offset = 0
        if (options) {
            if (options.page && options.page > 1) {
                page = options.page;
                offset = (page - 1) * limit
            }
        }
        var params = [{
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
                $unwind: {
                    path: "$from",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$to",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    'from.type': 3,
                    'to.type': 2
                }
            }
        ];

        if (options.fake) {
            params.push({
                $match: {
                    "from.fake": true
                }
            })
        };



        console.log('hereeeeeeeeeeeeeee', params)

        var query = chatHistoryModel.aggregate(params)
        if (options.sort)
            query.sort(options.sort)
        if (options.haveLimit)
            query.skip(offset).limit(limit)

        var countParam = params
        countParam.push({
            $count: 'total'
        })
        chatHistoryModel.aggregate(countParam, (err, result) => {
            var total = result[0] ? result[0].total : 0
            var returnValue = common.paging.getParams(total, limit)
            if (total == 0)
                return callback(err, returnValue)
            query.exec((err, result) => {
                if (err) {
                    Helper.ConsoleLog(err)
                    callback(null, returnValue)
                    return logger.error(err)
                }
                returnValue.list = result
                callback(null, returnValue)
            })
        })
    },
    Print(condition, callback, options) {
        ChatHistory.FindByOption(condition, (err, result) => {}, options)
    },
    Export(list, callback) {
        var status = [
            "",
            "Chưa đóng",
            "Chưa được phản hồi",
            "Không thành công"
        ]

        var listCall = []
        for (var i = 0; i < list.length; i++) {
            var mystatus = (list[i].status == false) ? 'Không thành công' : ''
            listCall.push({
                'Người gọi': list[i].from.first_name + " " + list[i].from.last_name,
                'Người nhận': list[i].to.first_name + " " + list[i].to.last_name,
                'Thời điểm': common.toDatetime(list[i].last_message_time),
                'Trạng thái': mystatus
            })
        }
        ExportHelper.writeExcel(listCall, 'danhsach_chat', (err, result) => {
            callback(listCall)
        })
    },
    ReportCallHistoryByOption(condition, callback, options) {
        logModel.funcName = "ReportCallHistoryByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportCallHistoryByOption!!!", logObj);
        try {
            chatHistoryModel.count(condition, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, {
                    count: result
                });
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
            chatHistoryModel.aggregate([{
                    $group: {
                        _id: '$to',
                        to: {
                            $last: "$to"
                        },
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
                    $unwind: {
                        path: "$to",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "to.avatar",
                        foreignField: "_id",
                        as: "to.avatar"
                    }
                },
                {
                    $unwind: {
                        path: "$to.avatar",
                        preserveNullAndEmptyArrays: true
                    }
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
                {
                    $sort: {
                        count: -1
                    }
                },
                {
                    $limit: 5
                }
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
    Count(options, callback) {

        var countWithFrom = [{
                $lookup: {
                    from: "users",
                    localField: "from",
                    foreignField: "_id",
                    as: "from"
                }
            },
            {
                $unwind: {
                    path: "$from",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    'from.type': 3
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
                $unwind: {
                    path: "$to",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    'to.type': 2
                }
            }
        ]
        console.log('options.condition count', options)
        if (options.condition['from.fake'] == true) {
            countWithFrom.push({
                $match: {
                    'from.fake': true
                }

            })
        } else {
            countWithFrom.push({
                $match: {
                    'from.fake': {
                        $exists: false
                    }
                }
            })
        }

        countWithFrom.push({
            $count: "total"
        })

        console.log('????countWithFrom', countWithFrom)

        chatHistoryModel.aggregate(countWithFrom, (err, all) => {
            console.log('ALLL', all)

            all = getTotal(all);
            var todayQuery = JSON.parse(JSON.stringify(countWithFrom))
            var today = new Date()
            var startDay = today.setHours(0, 0, 0, 1);
            var endDay = today.setHours(23, 59, 59, 0)
            var todayIs = {
                created_time: {
                    $gte: startDay,
                    $lte: endDay
                }
            };
            todayQuery.push({
                $match: todayIs
            })

            chatHistoryModel.aggregate(todayQuery, (err, today) => {
                console.log('ALLL 2', today)
                today = getTotal(today)
                todayIs.status = 1;

                var todayOpeningQuery = JSON.parse(JSON.stringify(countWithFrom));

                todayOpeningQuery.push({
                    $match: todayIs
                })
                chatHistoryModel.aggregate(todayOpeningQuery, (err, todayOpening) => {
                    console.log('ALLL 3', todayOpening)
                    todayOpening = getTotal(todayOpening)
                    var notReplyOption = ChatHistory.notReplyOption();

                    if (options.condition['from.fake'] == true) {
                        notReplyOption.push({
                            $match: {
                                'from.fake': true
                            }
                        })
                    } else {
                        notReplyOption.push({
                            $match: {
                                'from.fake': {
                                    $exists: false
                                }
                            }
                        })
                    }

                    notReplyOption.push({
                        $count: "total"
                    })


                    chatHistoryModel.aggregate(notReplyOption, (err, totalNotReply) => {
                        totalNotReply = getTotal(totalNotReply)
                        callback({
                            all,
                            today,
                            todayOpening,
                            totalNotReply
                        })
                    })
                })
            })
        });

        function getTotal(data) {
            if (data.length && data[0].total)
                return data[0].total
            else return 0
        }

    },
    getNotReply(options, callback) {

        var countOption = ChatHistory.notReplyOption()
        if (options.fake) {
            console.log('$$$$$$in herer')
            countOption.push({
                $match: {
                    "from.fake": true

                }
            })
        } else {
            countOption.push({
                $match: {
                    "from.fake": {
                        $exists: false
                    }
                }
            })
        };
        countOption.push({
            $count: "total"
        });

        chatHistoryModel.aggregate(countOption, (err, result) => {
            var total = result[0] ? result[0].total : 0;
            console.log('$$$$$$in herer total', total)
            var returnValue = common.paging.getParams(total, limit)
            if (total == 0)
                return callback(err, returnValue)
            var notReplyOption = ChatHistory.notReplyOption()
            if (options.fake) {
                console.log('$$$$$$in herer')
                notReplyOption.push({
                    $match: {
                        "from.fake": true
                    }
                })
            } else {
                notReplyOption.push({
                    $match: {
                        "from.fake": {
                            $exists: false
                        }
                    }
                })
            }

            var query = chatHistoryModel.aggregate(notReplyOption)
            var offset = 0
            if (options) {
                if (options.page && options.page > 1)
                    offset = (options.page - 1) * limit
            }
            if (options.sort)
                query.sort(options.sort)
            if (options.haveLimit)
                query.skip(offset).limit(limit)
            query.exec((err, resultList) => {
                returnValue.list = resultList
                callback(null, returnValue)
            })
        })
    }
}
module.exports = ChatHistory