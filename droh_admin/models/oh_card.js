/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper')
var logger = require('../helper/logger')
var OHCardHelper = require('../helper/oh_card')
var ExportHelper = require("../helper/export_helper")
var common = require("../service/common")
var paymentModel = require("./payment_his")
var userModel = require("./user")

var logModel = {
    funcName: "",
    fileName: "config",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var ohCardSchema = new Schema({
    lot_number: {
        type: Number,
        required: true
    },
    lot_code: {
        type: String,
        required: true
    },
    serial: {
        type: String,
        requried: true
    },
    seq: {
        type: Number,
        required: true
    },
    code: {
        type: String,
        required: true
    },
    pin: {
        type: String
    },
    hash: {
        type: String
    },
    money: {
        type: Number
    },
    credit: {
        type: Number
    },
    money_per_credit: {
        type: Number
    },
    status: {
        type: Number
    },
    hashed: {
        type: Number,
        default: 0
    },
    deleted: {
        type: Number
    },
    created_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    modified_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    }
})

//var ohCardModel = mongoose.model("OHCard",ohCardSchema,"oh_card");
try {
    var ohCardModel = require('../schema')['oh_card']
} catch (ex) {
    console.log(ex);
}
// config
var limit = 25;
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}

var OHCard = {
    Model: ohCardModel,
    GetAll(callback, options) {
        var condition = {
            deleted: { $ne: 1 }
        }
        var query = ohCardModel.find(condition)
        query.limit(limit)
        query.exec(function (err, result) {
            if (err) {
                callback(err)
                logger(err, logObj)
                return Helper.ConsoleLog(err)
            }
            callback(null, result)
        })
        return ohCardModel.count(options.condition).exec(function (err, total) {
            if (err)
                return callback(err)
            var returnValue = {
                total: total,
                pages: Math.ceil(total / limit),
                page_size: limit
            }
            //var arrIds = null
            function get(getCallback, moreOption) {
                /*if(moreOption && options.condition.$or) {
                    arrIds = options.patientdoctor.map(function(item){ return mongoose.Types.ObjectId(item._id) })
                    options.condition.$or.push({ doctor : {$in: arrIds }} )
                }*/
                return ohCardModel.find(options.condition)
                    .sort(options.sort)
                    //.populate(options.populate)
                    .select(options.fields || null)
                    .skip(options.offset)
                    .limit(options.limit)
                    .exec(function (err, list) {
                        if (err) {
                            return getCallback(err)
                        }
                        returnValue.list = list
                        getCallback(null, returnValue)
                    })
            }
            get(callback, (options || null))
        })
    },
    GetListAndCount(callback, options) {
        let condition = options.condition || {};
        if (condition.status)
            condition.status = parseInt(condition.status);
        return ohCardModel.count(options.condition).exec((err, total) => {
            if (err)
                return callback(err)
            options = options || {};
            options.offset = options.offset ? options.offset : 0;
            options.limit = options.limit ? options.limit : limit;
            options.sort = options.sort ? options.sort : { created_time: -1 }

            //condition.status = condition.status ? parseInt(condition.status) : null;

            var returnValue = {
                total: total,
                pages: Math.ceil(total / limit),
                page_size: limit
            }
            function get(activeCards, getCallback) {
                var fields = {
                    _id: 1,
                    lot_number: 1,
                    serial: 1,
                    money: 1,
                    credit: 1,
                    status: 1,
                    created_time: 1,
                    'user._id' : 1,
                    'user.username': 1,
                    use_time : 1,
                }

                console.log("condition ", JSON.stringify(condition));
                var queryOtp = [
                    {
                        $match: condition
                    },
                    {
                        $sort: options.sort
                    }]

                if (!options.export || (options.export != "excel" && options.export != 'pdf')) {
                    queryOtp = queryOtp.concat([
                        {
                            $skip: options.offset
                        },
                        {
                            $limit: options.limit
                        }
                    ])
                }

                

                queryOtp = queryOtp.concat([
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
                        $project: fields
                    }
                ])

                console.log('query ', JSON.stringify(queryOtp))
                return ohCardModel.aggregate(queryOtp).exec(async (err, list) => {
                    if (err)
                        return getCallback(err)

                    // if (list.length == 0) {
                    //     OHCard.findByUsernameListCount(options, result => {
                    //         getCallback(null, result)
                    //     })
                    // } else {
                    //     returnValue.list = list.map(obj => {
                    //         obj = common.toJson(obj)
                    //         obj.phonenumber = activeCards[obj.serial] || ''
                    //         return obj
                    //     })
                    //     getCallback(null, returnValue)
                    // }

                    returnValue.total = total;
                    returnValue.list = list;
                    getCallback(null, returnValue)
                })
                return ohCardModel.find(options.condition)
                    .sort(options.sort)
                    .skip(options.offset)
                    .limit(options.limit)
                    .exec((err, list) => {
                        if (err)
                            return getCallback(err)
                        if (list.length == 0) {
                            OHCard.findByUsernameListCount(options, result => {
                                getCallback(null, result)
                            })
                        } else {
                            returnValue.list = list.map(obj => {
                                obj = common.toJson(obj)
                                obj.phonenumber = activeCards[obj.serial] || ''
                                return obj
                            })
                            getCallback(null, returnValue)
                        }
                    })
            }
            OHCard.getActiveCard(listCards => get(listCards, callback), { searchvalue: options.search })
        })
    },
    GetListAndPrint(callback, options) {
        function get(activeCards, getCallback) {
            return ohCardModel.find(options.condition)
                .sort(options.sort)
                .exec((err, list) => {
                    if (err)
                        return getCallback(err)
                    if (list.length == 0) {
                        OHCard.findByUsername(options, result => {
                            getCallback(null, result)
                        })
                    } else {
                        var list = list.map(obj => {
                            obj = common.toJson(obj)
                            obj.phonenumber = activeCards[obj.serial] || ''
                            return obj
                        })
                        getCallback(null, { list: list })
                    }
                })
        }
        OHCard.getActiveCard(listCards => get(listCards, callback))
    },
    ExportExcel(callback, options, response) {
        var status = ['', 'Chưa kích hoạt', 'Đã kích hoạt']
        function get(activeCards, getCallback) {
            return ohCardModel.find(options.condition)
                .sort(options.sort)
                .exec((err, list) => {
                    if (err)
                        return getCallback(err)
                    if (list.length == 0) {
                        OHCard.findByUsername(options, result => {
                            getCallback(null, result)
                        })
                    } else {
                        var list = list.map(obj => {
                            obj = common.toJson(obj)
                            obj.phonenumber = activeCards[obj.serial] || ''
                            return obj
                        })
                        getCallback(null, { list: list })
                    }
                })
        }
        OHCard.getActiveCard(listCards => get(listCards, (err, result) => {
            var l10nVN = new Intl.NumberFormat("vi-VN")
            var listCls = result.list.map(obj => {
                obj = common.toJson(obj)
                return {
                    'Mã GD': obj.code,
                    'Số series': obj.serial,
                    'Mã PIN': (obj.pin ? '*** *****' + (obj.pin).slice(-4) : ''),
                    'Tài khoản': listCards[obj.serial] || '',
                    'Mệnh giá(VNĐ)': l10nVN.format(obj.money),
                    'Ngày nạp': common.toDatetime(obj.modified_time),
                    'Trạng thái': status[obj.status]
                }
            })
            ExportHelper.writeExcel(listCls, options.filename, (err, result) => {
                callback(listCls)
            })
        }))
    },
    CreateByLot(lot_number, quantity, money, callback) {
        logModel.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAll!!!", logObj);
        try {
            var money_per_credit = 1000;
            if (cash_info.money_per_credit) {
                money_per_credit = cash_info.money_per_credit;
            }
            var credit = Math.floor(money / money_per_credit);
            OHCardHelper.CreateOHCardByLot(lot_number, quantity, money, credit, money_per_credit, function (err, result) {
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                if (!result) {
                    callback("Create OH Card Fail.");
                    logger("Create OH Card Fail.", logObj);
                    Helper.ConsoleLog("Create OH Card Fail.");
                    return;
                }

                callback(null, result);
            });

        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    FindByHashNumber(lot_number, callback, options) {
        logModel.funcName = "FindByHashNumber";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByHashNumber!!!", logObj);
        try {
            var condition = {
                deleted: {
                    $ne: 1
                },
                lot_number: lot_number
            }
            ohCardModel.find(condition, function (err, result) {
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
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
    UpdateByOption(condition, updateInfo, callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!", logObj);
        try {
            ohCardModel.update(condition, { $set: updateInfo }, { multi: true }, function (err, result) {
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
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
    FindBySerial(serial, callback) {
        logModel.funcName = "FindBySerial";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindBySerial!!!", logObj);
        try {
            var condition = {
                deleted: {
                    $ne: 1
                },
                serial: serial
            }
            ohCardModel.find(condition, function (err, result) {
                if (err) {
                    callback(err);
                    logger(err, logObj);
                    Helper.ConsoleLog(err);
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
    FindByOption(condition, callback, options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!", logObj);
        try {
            var showAll = false;
            var offset = 0;
            if (options) {
                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit;
                }
            }
            condition.deleted = { $ne: 1 }
            var query = ohCardModel.find(condition)
            if (!showAll) {
                query.limit(limit).skip(offset)
            }
            query.exec(function (err, result) {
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
    getActiveCard(callback, option = null, param = { "cash_in.type": 7 }) {
        paymentModel.FindByCashinType(param, result => {
            var listCards = []
            var serial = null
            for (var i in result) {
                serial = common.toJson(result[i].cash_in)
                listCards[serial.serial] = result[i].user.username || ''
            }
            callback(listCards)
        })
    },
    findByUsernameListCount(options, callback) {
        userModel.FindByOption({ username: new RegExp(options.search, 'i') }, (err, listuser) => {
            if (listuser.length == 0)
                return callback({ list: [] })
            paymentModel.FindByOption({ user: mongoose.Types.ObjectId(listuser[0]._id), "cash_in.type": 7 }, (err, result) => {
                if (result.length == 0)
                    return callback({ list: [] })
                var arrSerial = []
                result = common.toJson(result)
                for (var i in result) {
                    if (arrSerial.indexOf(result[i].cash_in.serial) == -1)
                        arrSerial.push(result[i].cash_in.serial)
                }
                delete options.condition.$or
                options.condition.serial = { $in: arrSerial }
                ohCardModel.count(options.condition).exec((err, total) => {
                    if (err)
                        return callback(err)
                    var returnValue = {
                        total: total,
                        pages: Math.ceil(total / limit),
                        page_size: limit
                    }
                    ohCardModel.find(options.condition)
                        .sort(options.sort)
                        .skip(options.offset)
                        .limit(options.limit)
                        .exec((err, result) => {
                            if (result.length == 0)
                                return callback({ list: [] })
                            returnValue.list = result.map(obj => {
                                obj = common.toJson(obj)
                                obj.phonenumber = listuser[0].username
                                return obj
                            })
                            callback(returnValue)
                        })
                })
            })
        })
    },
    findByUsername(options, callback) {
        userModel.FindByOption({ username: new RegExp(options.search, 'i') }, (err, listuser) => {
            if (listuser.length == 0)
                return callback({ list: [] })
            paymentModel.FindByOption({ user: mongoose.Types.ObjectId(listuser[0]._id), "cash_in.type": 7 }, (err, result) => {
                if (result.length == 0)
                    return callback({ list: [] })
                var arrSerial = []
                result = common.toJson(result)
                for (var i in result) {
                    if (arrSerial.indexOf(result[i].cash_in.serial) == -1)
                        arrSerial.push(result[i].cash_in.serial)
                }
                delete options.condition.$or
                options.condition.serial = { $in: arrSerial }
                ohCardModel.find(options.condition)
                    .sort(options.sort)
                    .exec((err, result) => {
                        if (result.length == 0)
                            return callback({ list: [] })
                        var list = result.map(obj => {
                            obj = common.toJson(obj)
                            obj.phonenumber = listuser[0].username
                            return obj
                        })
                        callback({ list: list })
                    })
            })
        })
    }
}

module.exports = OHCard