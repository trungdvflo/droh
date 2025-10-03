// call_history controller
var Helper = require('../helper/helper')
var Error = require('../helper/error')
var chatHistoryModel = require('../models/chat_history');
var userModel = require('../models/user');
var messageModel = require('../models/messenger');
var mongoose = require('mongoose')
var logger = require('../helper/logger')
var ErrUtil = require('../error_code');
var moment = require('moment');
var logDebug = require('../helper/log_winston');

var logController = {
    funcName: "",
    fileName: "call_history",
    type: "Controller"
}
var logObj = "";
var chatController = {
    getList(req, res) {
        return (req.body.isNotReply || false) && (!req.body.status || req.body.status !== 3) ? chatController.FindByOption(req, res) : chatController.getNotReply(req, res)
    },
    GetPageCountByOption(req, res) {
        try {
            var options = chatController._getOption(req, false);
            console.log('chatController._getOption 1', options)
            chatHistoryModel.GetPageCountByOption(options.condition, (err, result) => {
                if (err)
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
                Helper.ResponseFormat(res, true, result)
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj)
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    FindByOption(req, res) {
        try {
            var options = chatController._getOption(req, true)
            console.log('chatController._getOption 2', options)
            chatHistoryModel.FindLookup(options.condition, (err, result) => {
                if (err)
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
                Helper.ResponseFormat(res, true, result)
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj)
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    getNotReply(req, res) {
        var options = chatController._getOption(req, true)
        console.log('chatController._getOption 3', options)
        chatHistoryModel.getNotReply(options, (err, result) => {
            Helper.ResponseFormat(res, true, result)
        })
    },
    Print(req, res) {
        try {
            var options = chatController._getOption(req, false)
            var myFunc = (req.body.isNotReply || false) ?
                chatHistoryModel.FindLookup : chatHistoryModel.getNotReply
            myFunc(options.condition, (err, result) => {
                if (err)
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
                Helper.ResponseFormat(res, true, result)
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex)
            logger.error(ex, logObj)
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    Export(req, res) {
        var options = chatController._getOption(req, false)
        var myFunc = (req.body.isNotReply || false) ?
            chatHistoryModel.FindLookup : chatHistoryModel.getNotReply
        myFunc(options.condition, (err, list) => {
            chatHistoryModel.Export(list.list, result => {
                Helper.ResponseFormat(res, true, result)
            })
        }, options)
    },
    Count(req, res) {
        var options = chatController._getOption(req, false)
        chatHistoryModel.Count(options, result => {
            Helper.ResponseFormat(res, true, result)
        })
    },
    GetByStatus(res) {
        chatHistoryModel.GetByStatus(result => {
            Helper.ResponseFormat(res, true, result)
        })
    },
    _getOption(request, getPage) {
        var search = request.body
        var page = search.page || 1
        var sort = search.sort || null
        var searchObj = {};

        console.log('????request.headers', request.headers, search)

        if (!search)
            return {}
        if (search.name) {
            var regex = new RegExp(search.name, 'i')
            searchObj.$or = [{
                from: {
                    $elemMatch: {
                        $or: [{
                            first_name: {
                                $regex: regex
                            }
                        },
                        {
                            last_name: {
                                $regex: regex
                            }
                        }
                        ]
                    }
                }
            },
            {
                to: {
                    $elemMatch: {
                        $or: [{
                            first_name: {
                                $regex: regex
                            }
                        },
                        {
                            last_name: {
                                $regex: regex
                            }
                        }
                        ]
                    }
                }
            }
            ]
        }
        //console.log('====================',JSON.stringify(searchObj))
        if (search.from) {
            if (!searchObj["$and"])
                searchObj["$and"] = []
            searchObj["$and"].push({
                'created_time': {
                    $gte: new Date(search.from)
                }
            })
        }
        if (search.to) {
            if (!searchObj["$and"])
                searchObj["$and"] = []
            searchObj["$and"].push({
                'created_time': {
                    $lte: new Date(search.to)
                }
            })
        }

        if (search.status)
            searchObj.status = search.status

        var returnValue = {
            condition: searchObj,
            haveLimit: getPage,
            status: searchObj.status,
            fake: request.body.fake
        }

        if (getPage)
            returnValue.page = page || 1

        if (sort) {
            if (sort.field == 'from') {
                returnValue.sort = {
                    from: {
                        first_name: sort.direction
                    }
                }
            }
            if (sort.field == 'to') {
                returnValue.sort = {
                    to: {
                        first_name: sort.direction
                    }
                }
            } else {
                returnValue.sort = {}
                returnValue.sort[sort.field] = sort.direction
            }
        }

        if (request.body.fake || (request.headers && request.headers.fake)) {
            returnValue.condition['from.fake'] = true
        } else {
            returnValue.condition['from.fake'] = {
                $exists: false
            }
        }


        return returnValue
    },
    ListV2: async function (req, res) {
        try {
            var query = req.query || {};
            query = Helper.DefaultListOption(query);
            var condition = {}
            // No reply if last_message_time > 24h 
            var lastday = moment().add(-1, 'days')
            if (query.no_reply) {
                condition.status = 1,
                    condition.lastMessage = { $lte: new Date(lastday) }
            }

            if (query.type ){
                condition.type = query.type
            }   

            if (query.from) {
                if (!condition["$and"]) {
                    condition["$and"] = [];
                }
                condition["$and"].push({
                    created_time: { $gte: new Date(query.from) }
                });
            }

            if (query.to) {
                if (!condition["$and"]) {
                    condition["$and"] = [];
                }
                condition["$and"].push({
                    created_time: { $lte: new Date(query.to) }
                });
            }

            if (query.after_duration){
                var offsetDate = moment().add(-parseInt(query.after_duration),'h');
                condition.last_message_time = { $lte : new Date(offsetDate) } 
            }

            if (query.username_doctor){
                var doctor = await userModel.Model.findOne({ username : query.username_doctor , type : 2 })
                if (!doctor)
                    return Helper.successHandler(res,false,500,ErrUtil('ProblemData','vi','Tài khoản bác sĩ không đúng.'))

                condition.to = doctor._id
            }

            if (query.username_patient){
                var patient = await userModel.Model.findOne({ username : query.username_patient , type : 3 })
                if (!patient)
                    return Helper.successHandler(res,false,500,ErrUtil('ProblemData','vi','Tài khoản bệnh nhân không đúng không đúng.'))

                condition.from = patient._id
            }

            if (query.status){
                condition.status = parseInt(query.status);
            }

            console.log("DEBUG ListV2 ",condition);

            var list = await chatHistoryModel.Model.aggregate([
                {
                    $match: condition
                },
                {
                    $sort: query.sort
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
                        localField: "from",
                        foreignField: "_id",
                        as: "from"
                    }
                },
                {
                    $unwind: { path: "$from", preserveNullAndEmptyArrays: true }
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
                    $project : {
                        _id : 1,
                        room : 1,
                        status : 1,
                        created_time : 1,
                        type : 1,
                        'to.username' : 1,
                        'to._id' : 1,
                        'to.last_name' : 1,
                        'to.first_name' : 1,
                        'to.type' : 1,
                        'from.username' : 1,
                        'from._id' : 1,
                        'from.last_name' : 1,
                        'from.first_name' : 1,
                        'from.type' : 1,
                        'last_message_time' : 1
                    }
                }
            ])

            var count = await chatHistoryModel.Model.count(condition);
            var report =  await chatHistoryModel.Model.aggregate([
                {
                    $match : condition
                },
                {
                    $group : {
                        _id : null,
                        open : { 
                            $sum : {
                                $cond : [ 
                                    {
                                        $eq : ["$status",1]
                                    },
                                    1,
                                    0
                                ]
                            } 
                        },
                        close :  { 
                            $sum : {
                                $cond : [ 
                                    {
                                        $eq : ["$status",2]
                                    },
                                    1,
                                    0
                                ]
                            } 
                        }
                    }
                }
            ])
            // count message 
            var listIdsRoom = [];
            list.forEach(item => {
                listIdsRoom.push(mongoose.Types.ObjectId(item._id));
            })
            var countMessage = await messageModel.Model.aggregate([
                {
                    $match: {
                        room: { $in: listIdsRoom }
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "sender",
                        foreignField: "_id",
                        as: "sender"
                    }
                },
                {
                    $unwind: { path: "$sender", preserveNullAndEmptyArrays: true }
                },
                {
                    $group: {
                        _id: "$room",
                        count_creator_room: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$sender.type', 3]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        count_doctor: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$sender.type', 2]
                                    },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ])

            var lastMessage = await messageModel.Model.aggregate([
                {
                    $match: {
                        room: { $in: listIdsRoom }
                    }
                },
                {
                    $sort: { created_time: -1 }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "sender",
                        foreignField: "_id",
                        as: "sender"
                    }
                },
                {
                    $unwind: { path: "$sender", preserveNullAndEmptyArrays: true }
                },
                {
                    $project: {
                        message: 1,
                        status: 1,
                        room: 1,
                        'sender.username': 1,
                        'sender.type': 1,
                        'sender.first_name': 1,
                        'sender.last_name': 1,
                        'created_time': 1
                    }
                }
            ])

            list = JSON.parse(JSON.stringify(list));
            list.forEach(item => {
                item.report = countMessage.filter(ele => {
                    return ele._id.toString() == item._id.toString()
                })

                if (item.report.length > 0)
                    item.report = item.report[0]
                else
                    item.report = {}

                item.last_message = lastMessage.filter(ele => {
                    return ele.room.toString() == item._id.toString()
                })

                if (item.last_message.length > 0)
                    item.last_message = item.last_message[0]
                else
                    item.last_message = {}
            })


            var reportResp = {
                open : 0,
                close : 0
            }

            if (report && report.length > 0){
                reportResp.open = report[0].open;
                reportResp.close = report[0].close;
            }

            Helper.successHandler(res, true, 200, {
                list: list,
                count: count,
                report : reportResp
                // countMessage  : countMessage 
            })
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    }
}

// Auto change chat doctor and patient 
async function AutoVerifyChat(){
    try{
        console.log("AutoVerifyChat")
        logDebug.debug('AutoVerifyChat Run',{ meta : { service : 'ChatRoom' } })
        var lastDate = (new Date()).getTime() - 1000*60*60*24*6; // sync last day
        var condition = {
            type : { $eq : null },
            modified_time : { $gte : new Date(lastDate) ,$lte : new Date((new Date()).getTime() - 1000*60) }
        } 
        logDebug.debug(' AutoVerifyChat',condition ,{ meta : { service : 'ChatRoom' } })

        var list = await chatHistoryModel.Model.aggregate([
            {
                $match : condition
            },
            {
                $lookup : {
                    from: 'users',
                    localField: 'to',
                    foreignField: '_id',
                    as: 'to'
                }
            },
            {
                $unwind : {
                    path : "$to",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $project : {
                    _id : 1,
                    'to.type' : 1,
                    'type' : 1
                }
            }
        ])

        logDebug.debug((list && list.length) ? list.length : 0,{ meta : { service : 'ChatRoom' } })
        if (list && list.length > 0){
            for(var i =0; i < list.length;i++){
                let strType = "patient";
                if (list[i].to && list[i].to.type   && list[i].to.type  == 2){
                    strType = "doctor";
                }
                let update = await chatHistoryModel.Model.update({ _id : list[i]._id, type : { $eq : null } },{
                    $set : {
                        modified_time : new Date(),
                        type : strType
                    }
                })
                console.log('AutoVerifyChat update' ,update)
            }
            
        }
    }catch(ex){
        console.error(ex);
        
    }
}

setInterval(function(){
    if (global && global.isMaster) {
        AutoVerifyChat().then(suc => {}).catch(ex =>{})
    }

  
},1000*60) // 5 min
module.exports = chatController