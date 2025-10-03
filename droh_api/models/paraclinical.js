/**
 * Created by Admin on 4/27/2017.
 */
try {
    var randomstring = require('randomstring');
    var Config = require('../config/config.json')
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName: "",
        fileName: "paraclinical",
        type: "model"
    }
    var limit = (Config.paging_option && Config.paging_option.limit) ? parseInt(Config.paging_option.limit) : 25;
    var logObj = "";
    var mongoose = require('mongoose');
    var moment = require('moment');
    const Q = require('q');
    try {
        var paraclinicalModel = require('../schema/index')["paraclinical"];
        //console.log(UserModelDB)
        var InvoiceModel = require("./invoice");
        var InvoiceItemModel = require('../schema/index')["invoice_item"]
        //console.log(InvoiceModel)

    } catch (ex) {
        console.log(ex);
    }
    var Paraclinical = {
        Model: paraclinicalModel,
        GetAll: function (callback, options) {
            logModel.funcName = "GetAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetAll!!!", logObj);
            try {
                if (options.status) {
                    condition.status = parseInt(options.status)
                }

                if (options.from){
                    var date = options.from;
                    if(options.from.length <= 10){
                        date = moment(options.from, "DD/MM/YYYY");
                    }
                    date =  new Date(date);
                    if (!condition["$and"])
                        condition["$and"] = [];
                    condition["$and"].push({
                        created_time : { $gte : date }
                    })
                }

                if (options.to){
                    var date = options.to;
                    if(options.to.length <= 10){
                        date = moment(options.from, "DD/MM/YYYY");
                    }

                    var date = moment(date).add(1,'days');
                    date = new Date(date);
                    if (!condition["$and"])
                        condition["$and"] = [];
                    condition["$and"].push({
                        created_time : { $lte : date }
                    })
                }

                var condition = {
                    deleted: { $ne: 1 }
                }
                var query = paraclinicalModel.find(condition).sort({
                    created_time: -1
                })
                    .populate([{
                        path: 'doctor'
                    },
                    {
                        path: 'patient'
                    },
                    {
                        path: 'call_history',
                        select: ["room"]
                    },
                    {
                        path: 'room',
                        select: ["room"]
                    }
                    ])
                query.select('-services.pac_result.risData.images.url');
                query.select('-services.pac_result.risData.reportUrl.url');
                query.exec(function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        FindOneByID: function (id, callback) {
            logModel.funcName = "FindOneByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByID!!!", logObj);
            try {
                var query = paraclinicalModel.find({
                    _id: id
                }).populate([{
                    path: 'doctor',
                    select: ["first_name", "last_name", "sex", "avatar"]
                },
                {
                    path: 'patient',
                    select: ["first_name", "last_name", "sex", "avatar", 'birthday', "province", 'district', 'ward', 'address']
                },
                {
                    path: 'call_history',
                    select: ["room"]
                },
                {
                    path: 'room',
                    select: ["room"]
                }
                ])
                query.select('-services.pac_result.risData.images.url');
                query.select('-services.pac_result.risData.reportUrl.url');
                query.exec(function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        Create: function (paraclinical, callback) {
            logModel.funcName = "FindOneByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindOneByID!!!", logObj);
            try {
                paraclinicalModel.create(paraclinical, function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        UpdateByID: function (id, paraclinical, callback) {
            logModel.funcName = "UpdateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByID!!!", logObj);
            try {
                paraclinicalModel.update({
                    _id: id
                }, {
                        $set: paraclinical
                    }, function (err, result) {
                        if (err) {
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            callback(err);
                            return;
                        }

                        callback(null, result);
                    })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        DeleteByID: function (id, callback) {
            logModel.funcName = "DeleteByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call DeleteByID!!!", logObj);
            try {
                paraclinicalModel.remove({
                    _id: id
                }, function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        FindByOption: function (condition, callback, options) {
            logModel.funcName = "FindByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByOption!!!", logObj);
            try {
                options = options || {};
                var showAllDetail = false;
                var limitRecords = limit || 25;
                var offset = 0;
                limitRecords = options.limit ? parseInt(options.limit) : limitRecords;
                offset = (options.page && options.page > 1) ? (parseInt(options.page) - 1) * limitRecords : 0;
                limitRecords = options.all ? 1000 : limitRecords;
                if (options) {
                    if (options.showAllDetail) {
                        showAllDetail = true
                    }
                }

                var justGetID = true;
                if (!condition.status) {
                    condition.status = {
                        $ne: -9
                    }
                }

                console.log("conditon ==",condition);
                var query = paraclinicalModel.find(condition)
                if (options && options.justShowID) {
                    var query = paraclinicalModel.find(condition)
                }

                query.sort({
                    created_time: -1
                })
                query.skip(offset)
                query.limit(limitRecords);

                /*if (justGetID){
                    query =  paraclinicalModel.find(condition,"_id")
                }*/

                var fieldUser = ["username", "last_name", "first_name", "sex", "his_info", "birthday"]
                var listPopulate = []
                listPopulate.push({
                    path: 'doctor',
                    select: fieldUser
                });
                listPopulate.push({
                    path: 'patient',
                    select: fieldUser
                });
                if (showAllDetail) {
                    listPopulate.push({
                        path: 'call_history'
                    });
                    listPopulate.push({
                        path: 'room'
                    });
                }

                query.select('-services.pac_result.risData.images.url');
                query.select('-services.pac_result.risData.reportUrl.url');
                query.populate(listPopulate)
                query.exec(function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    Helper.ConsoleLog(result);
                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        FindByOptionV2: function (condition, options) {
            logModel.funcName = "FindByOptionV2";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByOptionV2!!!", logObj);
            return new Promise(function (resolve, reject) {
                try {
                    var showAllDetail = false;
                    if (options) {
                        if (options.showAllDetail) {
                            showAllDetail = true
                        }
                    }

                    var justGetID = true;
                    if (!condition.status) {
                        condition.status = {
                            $ne: -9
                        }
                    }

                    var query = paraclinicalModel.find(condition)
                    if (options && options.justShowID) {
                        var query = paraclinicalModel.find(condition)
                    }
                    /*if (justGetID){
                        query =  paraclinicalModel.find(condition,"_id")
                    }*/

                    var fieldUser = ["username", "last_name", "first_name", "sex", "his_info", "birthday"]
                    var listPopulate = []
                    listPopulate.push({
                        path: 'doctor',
                        select: fieldUser
                    });
                    listPopulate.push({
                        path: 'patient',
                        select: fieldUser
                    });
                    if (showAllDetail) {
                        listPopulate.push({
                            path: 'call_history'
                        });
                        listPopulate.push({
                            path: 'room'
                        });
                    }

                    query.select('-services.pac_result.risData.images.url');
                    query.select('-services.pac_result.risData.reportUrl.url');
                    query.populate(listPopulate)
                    query.then(function (result) {
                        resolve(result);
                    }).catch(function (err) {
                        throw err;
                    })
                } catch (ex) {
                    Helper.ConsoleLog(ex);
                    logger.error(ex, logObj);
                    reject(ex);
                }
            })

        },

        FindNewCode: function (callback) {
            logModel.funcName = "FindNewCode";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindNewCode!!!", logObj);
            try {
                var query = paraclinicalModel.find({
                    simple_code: {
                        $exists: true,
                        $ne: null,
                        $ne: ""
                    }
                }, {
                        simple_code: 1
                    }).limit(1).sort({
                        created_time: -1
                    })
                query.exec(function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        CreateSimpleCode: async function () {
            try {
                var paraclinicalNewest = await paraclinicalModel.find({}, {
                    seq: 1
                }).sort({
                    seq: -1
                }).limit(1);
                if (!paraclinicalNewest || paraclinicalNewest.length < 0)
                    return false;

                //console.log(paraclinicalNewest)
                // code = random string + seq
                var code_random = randomstring.generate({
                    length: 4,
                    charset: 'alphabetic',
                    capitalization: "uppercase"
                })
                var strSeq = paraclinicalNewest[0].seq + 1;

                while (strSeq.length < 5)
                    strSeq = "0" + strSeq;
                var code = code_random + strSeq;
                //console.log('simple code == ',code)
                return code;
            } catch (ex) {
                console.log(ex);
                return false;
            }
        },
        LookupCondition: function (condition, callback) {
            logModel.funcName = "LookupCondition";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call LookupCondition!!!", logObj);
            try {

            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        UpdateByOption: function (condition, updateInfo, callback) {
            logModel.funcName = "UpdateByOption";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateByOption!!!", logObj);
            try {
                condition.status = {
                    $ne: -9
                }
                paraclinicalModel.update(condition, {
                    $set: updateInfo
                }, {
                        multi: true
                    }, function (err, result) {
                        if (err) {
                            callback(err);
                            logger.error(err);
                            Helper.ConsoleLog(err);
                            return;
                        }

                        callback(null, result);
                    })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        FindByIDURL: function (id, callback) {
            logModel.funcName = "FindByIDURL";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindByIDURL!!!", logObj);
            try {
                id = parseFloat(id);
                var query = paraclinicalModel.find({
                    'services.pac_result.risData.images.id': id
                });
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
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        FindReportPACByID: function (id, callback) {
            logModel.funcName = "FindReportPACByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call FindReportPACByID!!!", logObj);
            try {
                id = parseFloat(id);
                var query = paraclinicalModel.find({
                    $or: [{
                        'services.pac_result.risData.reportUrl.id': id
                    }, {
                        'services.pac_result.labData.reportUrl.id': id
                    }]
                });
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
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        GetPaymentInfoByParaclinicalID: function (condition, callback) {
            logModel.funcName = "GetPaymentInfoByParaclinicalID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call GetPaymentInfoByParaclinicalID!!!", logObj);
            try {
                paraclinicalModel.aggregate([{
                    $match: condition
                },
                {
                    $lookup: {
                        from: "payment_his",
                        localField: "_id",
                        foreignField: "cash_out.paraclinical",
                        as: "payment"
                    }
                },
                {
                    $unwind: {
                        path: "$payment",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "patient",
                        foreignField: "_id",
                        as: "patient"
                    }
                },
                {
                    $unwind: {
                        path: "$patient",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "doctor",
                        foreignField: "_id",
                        as: "doctor"
                    }
                },
                {
                    $unwind: {
                        path: "$doctor",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $project: {
                        "patient._id": 1,
                        "patient.username": 1,
                        "patient.first_name": 1,
                        "patient.last_name": 1,
                        "patient.sex": 1,
                        "patient.birthday": 1,
                        "patient.his_info": 1,
                        "doctor._id": 1,
                        "doctor.username": 1,
                        "doctor.first_name": 1,
                        "doctor.last_name": 1,
                        "doctor.sex": 1,
                        "doctor.birthday": 1,
                        "status": 1,
                        "total": 1,
                        "payment.transaction": 1,
                        "services": 1,

                    }
                }
                ], function (err, result) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    callback(null, result);
                })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        UpdateServiceFromHis: function (status, condition, callback) {
            logModel.funcName = "UpdateServiceFromHis";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call UpdateServiceFromHis!!!", logObj);
            try {
                paraclinicalModel.update(condition, {
                    $set: {
                        status: status
                    }
                }, {
                        multi: true
                    }, function (err, result) {
                        if (err) {
                            callback(err);
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                        }

                        callback(null, result);
                    })
            } catch (ex) {
                Helper.ConsoleLog(ex);
                logger.error(ex, logObj);
                callback(ex);
            }
        },
        CreateWhenRegisterAgain: function (data, invoiceId, oldparaclinicalID) {
            return Q.Promise(function (resolve, reject) {
                paraclinicalModel.create(data).then(function (result) {
                    InvoiceItemModel.findOne({
                        paraclinical: oldparaclinicalID
                    }).then(async function (inv_item) {
                        var newIvITem = JSON.parse(JSON.stringify(inv_item))
                        delete newIvITem._id;
                        newIvITem.invoice = invoiceId;
                        newIvITem.paraclinical = result._id;
                        await InvoiceItemModel.create(newIvITem);
                        resolve(result)
                    })
                })
            })
        }
    }

    module.exports = Paraclinical;
} catch (ex) {
    console.error(ex);
}