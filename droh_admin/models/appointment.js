var Helper = require('../helper/helper')
var logger = require('../helper/logger')
var ExportHelper = require("../helper/export_helper")
var common = require("../service/common")

var logModel = {
    funcName: "",
    fileName: "appointment",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var appointmentSchema = new Schema({
    description: String,
    doctor: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    patient: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    phone: String,
    location: {
        address: String,
        province: new Schema({
            province_id: Number,
            code: {
                type: String
            },
            vi_name: String,
            en_name: String
        }, {_id: false}),
        district: new Schema({
            district_id: Number,
            vi_name: String,
            en_name: String
        }, {_id: false}),
        ward: new Schema({
            ward_id: Number,
            auto_suggest_code: String,
            vi_name: String,
            en_name: String
        }, {_id: false}),
    },
    reason: String,
    note: String,
    status: {
        type: Number,
        default: 1
    },
    deleted: Number,
    payment_type: Number,
    amount: Number,
    discount: Number,
    total: Number,
    total_credit: Number,
    money_per_credit: Number,
    seq: Number,
    code: String,
    appointment_time: {
        type: Date,
        required: true
    },
    end_time: Date,
    created_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    modified_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    doctor_refer: {
        speciality: {
            type: Schema.Types.ObjectId,
            ref: "Speciality"
        },
        note: String
    }
})

var nconf = require('nconf')
nconf.argv().env().file({file: appRoot + '/config/config.json'})
var limit = 25
if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option')
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}

//var appointmentModel = mongoose.model('Appointment', appointmentSchema, 'appointments')
try{
    var appointmentModel = require('../schema')['appointment']
}catch(ex){
    console.log(ex);
}
//var userModel = require('./user')
var Appointment = {
    Model : appointmentModel,
    GetList(callback, options) {
        var myOption = Appointment._getOption(options, null, true)
        function selectDoctor(callback) {
            var condition = {
                deleted: {$ne: 1},
                type: 2,
                $or: [
                    {first_name: new RegExp(options.search, 'i')},
                    {last_name: new RegExp(options.search, 'i')}
                ]
            }
            userModel.searchCondition(condition, results => {
                if (results.length == 0)
                    return callback([])
                var arr_ids = []
                for (var i in results) {
                    arr_ids.push(mongoose.Types.ObjectId(results[i]._id))
                }
                myOption = Appointment._getOption(options, arr_ids, true)
                var condition = myOption.findOption
                condition.doctor = {$in: arr_ids}
                appointmentModel.count(condition, (err, total) => {
                    var returnValue = {
                        total: total,
                        pages: Math.ceil(total / limit),
                        page_size: limit,
                        list: []
                    }
                    if (total == 0)
                        return callback(returnValue)
                    appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                        if (err) {
                            callback(returnValue)
                            logger.error(err, logObj)
                            return Helper.ConsoleLog(err)
                        }
                        returnValue.list = result
                        return callback(null, returnValue)
                    })
                })
            })
        }

        function doQuery(callback) {
            appointmentModel.count(myOption.findOption).exec((err, total) => {
                var returnValue = {
                    total: total,
                    pages: Math.ceil(total / limit),
                    page_size: limit,
                    list: []
                }
                if (total == 0)
                    return selectDoctor(callback)
                appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                    if (err) {
                        callback(returnValue)
                        logger.error(err, logObj)
                        return Helper.ConsoleLog(err)
                    }
                    returnValue.list = result
                    return callback(null, returnValue)
                })
            })
        }

        doQuery((err, result) => {
            if (err)
                callback(err)
            if (result)
                return callback(null, result)
            selectDoctor(callback)
        })
    },
    Print(callback, options) {
        var myOption = Appointment._getOption(options, null, false)
        function selectDoctor(callback) {
            var condition = {
                deleted: {$ne: 1},
                type: 2,
                $or: [
                    {first_name: new RegExp(options.search, 'i')},
                    {last_name: new RegExp(options.search, 'i')}
                ]
            }
            userModel.searchCondition(condition, results => {
                if (results.length == 0)
                    return callback([])
                var arr_ids = []
                for (var i in results) {
                    arr_ids.push(mongoose.Types.ObjectId(results[i]._id))
                }
                myOption = Appointment._getOption(options, arr_ids, false)
                var condition = myOption.findOption
                condition.doctor = {$in: arr_ids}
                appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                    if (err) {
                        callback({list:[]})
                        logger.error(err, logObj)
                        return Helper.ConsoleLog(err)
                    }
                    return callback(null, {list : result})
                })
            })
        }
        function doQuery(callback) {
            appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                if (err) {
                    callback({list:[]})
                    logger.error(err, logObj)
                    return Helper.ConsoleLog(err)
                }
                return callback(null, {list : result})
            })
        }
        doQuery((err, result) => {
            if (err)
                return callback(err)
            if (result)
                return callback(null, result)
            selectDoctor(callback)
        })
    },
    Export(callback, options) {
        var status = [
            '',
            'Chờ xác nhận',
            'Chờ khám',
            'Hủy',
            'Hoàn thành',
            'Bác sĩ refer'
        ]
        var myOption = Appointment._getOption(options, null, false)
        function exportFile(list) {
            var listCall = []
            var numberformat = new Intl.NumberFormat("vi-VN")
            for(var i=0; i<list.length; i++) {
                listCall.push({
                    'Mã đăt khám': list[i].code,
                    'Tài khoản': list[i].patient.username,
                    'Bác sĩ': list[i].doctor.first_name + " " + list[i].doctor.last_name,
                    'Ngày khám': common.toDatetime(list[i].appointment_time),
                    'Ngày đặt': common.toDatetime(list[i].created_time),
                    'Giá tiền': numberformat.format(list[i].total),
                    'Trạng thái': status[list[i].status]
                })
            }
            ExportHelper.writeExcel(listCall, 'danhsach_lichkham', (err, result) => {
                callback([listCall.length])
            })
        }
        function selectDoctor(callback) {
            var condition = {
                deleted: {$ne: 1},
                type: 2,
                $or: [
                    {first_name: new RegExp(options.search, 'i')},
                    {last_name: new RegExp(options.search, 'i')}
                ]
            }
            userModel.searchCondition(condition, results => {
                if (results.length == 0)
                    return callback([])
                var arr_ids = []
                for (var i in results) {
                    arr_ids.push(mongoose.Types.ObjectId(results[i]._id))
                }
                myOption = Appointment._getOption(options, arr_ids, false)
                var condition = myOption.findOption
                condition.doctor = {$in: arr_ids}
                appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                    if (err) {
                        callback({list:[]})
                        logger.error(err, logObj)
                        return Helper.ConsoleLog(err)
                    }
                    exportFile(result)
                })
            })
        }
        function doQuery(callback) {
            appointmentModel.aggregate(myOption.aggregateOption).exec((err, result) => {
                if (err) {
                    callback({list:[]})
                    logger.error(err, logObj)
                    return Helper.ConsoleLog(err)
                }
                exportFile(result)
            })
        }
        doQuery((err, result) => {
            if (err)
                return callback({list:[]})
            if (result)
                return callback(null, result)
            selectDoctor(callback)
        })
    },
    _getOption(options, doctors=false, haveLimit=true) {
        var offset = 0
        var condition = { deleted: { $ne : 1 } }
        var findOption = { deleted: { $ne : 1 } }
        var sort = { created_time : -1 }
        
        if (options) {
            if (options.page && options.page > 1)
                offset = (options.page - 1) * limit
            if (options.status) {
                condition.status = parseInt(options.status)
                findOption.status = parseInt(options.status)
            }
            if (options.from) {
                if (!condition["$and"])
                    condition["$and"] = []
                condition["$and"].push({'created_time': {$gte: new Date(options.from)}})
                findOption.created_time = {$gte: new Date(options.from)}
            }
            if (options.to) {
                if (!condition["$and"])
                    condition["$and"] = []
                condition["$and"].push({'created_time': {$lte: new Date(options.to)}})
                findOption.created_time = {$lte: new Date(options.to)}
            }
            if (doctors)
                condition["doctor._id"] = { $in : doctors }
            if (options.search && !doctors) {
                var sOption = [
                    { code : new RegExp(options.search, 'i') },
                    { phone : new RegExp(options.search, 'i') }
                ]
                condition.$or = sOption
                findOption.$or = sOption
            }
        }

        var fields = {
            "_id": 1,
            "phone": 1,
            "note": 1,
            "appointment_time": 1,
            "created_time": 1,
            "status": 1,
            "payment_type": 1,
            "amount": 1,
            "discount": 1,
            "code": 1,
            "total": 1,
            "location": 1,
            "patient._id": 1,
            "patient.username": 1,
            "patient.avatar._id": 1,
            "patient.first_name": 1,
            "patient.last_name": 1,
            "doctor._id": 1,
            "doctor.avatar._id": 1,
            "doctor.username": 1,
            "doctor.first_name": 1,
            "doctor.last_name": 1,
            "doctor.doctor_profile.specialities._id": 1,
            "doctor.doctor_profile.specialities.name": 1
        }

        var returnValue = {
            condition: condition,
            findOption: findOption,
            aggregateOption: [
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
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "specialities",
                        localField: "doctor.doctor_profile.specialities",
                        foreignField: "_id",
                        as: "doctor.doctor_profile.specialities"
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "doctor.avatar",
                        foreignField: "_id",
                        as: "doctor.avatar"
                    }
                },
                {
                    $unwind: {
                        path: "$doctor.avatar",
                        preserveNullAndEmptyArrays: true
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
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "patient.avatar",
                        foreignField: "_id",
                        as: "patient.avatar"
                    }
                },
                {
                    $unwind: {
                        path: "$patient.avatar",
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
                    $project: fields
                }
            ]
        }
        if( haveLimit )
            returnValue.aggregateOption.push( {$limit: limit} )
        return returnValue
    },
    FindOneByID(id, callback) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            var condition = {
                _id: mongoose.Types.ObjectId(id),
                deleted: {$ne: 1}
            }
            var query = appointmentModel.aggregate([
                {
                    $lookup: {
                        from: "users",
                        localField: "doctor",
                        foreignField: "_id",
                        as: "doctor"
                    }
                },
                {
                    $unwind:
                            {
                                path: "$doctor",
                                preserveNullAndEmptyArrays: true
                            }
                },
                {
                    $lookup: {
                        from: "specialities",
                        localField: "doctor.doctor_profile.specialities",
                        foreignField: "_id",
                        as: "doctor.doctor_profile.specialities"
                    }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "doctor.avatar",
                        foreignField: "_id",
                        as: "doctor.avatar"
                    }
                },
                {
                    $unwind:
                            {
                                path: "$doctor.avatar",
                                preserveNullAndEmptyArrays: true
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
                    $unwind:
                            {
                                path: "$patient",
                                preserveNullAndEmptyArrays: true
                            }
                },
                {
                    $lookup: {
                        from: "images",
                        localField: "patient.avatar",
                        foreignField: "_id",
                        as: "patient.avatar"
                    }
                },
                {
                    $unwind:
                            {
                                path: "$patient.avatar",
                                preserveNullAndEmptyArrays: true
                            }
                },
                {
                    $match: condition
                }
            ], function (err, result) {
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
    UpdateByID(condition, updateInfo, callback) {
        logModel.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByID!!!", logObj);
        try {
            appointmentModel.update(condition, {$set: updateInfo}, {multi: true}, function (err, result) {
                if (err) {
                    callback(err);
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    Create(appointment, callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!", logObj);
        try {
            appointmentModel.create(appointment, function (err, result) {
                if (err) {
                    callback(err);
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    GetDistrict(callback, options) {
        logModel.funcName = "GetDistrict";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetDistrict!!!", logObj);
        try {
            var condition = {
                deleted: {$ne: 1},
                "location.district.district_id": {$ne: null}
            }

            appointmentModel.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: "$location.district.district_id",
                        district_id: {$last: "$location.district.district_id"},
                        vi_name: {$last: "$location.district.vi_name"},
                        en_name: {$last: "$location.district.en_name"}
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
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    GetPageCount(callback, options) {
        myOption = Appointment._getOption(myOption)
        appointmentModel.count(myOption.condition).exec((err, total) => {
            var returnValue = {
                total: total,
                pages: Math.ceil(total / limit),
                page_size: limit
            }
            if (total == 0) {
                if (myOption.doctor)
                    Appointment.GetPageCountDoctor(callback, options)
            } else {
                callback(returnValue)
            }
        })
    },
    GetPageCountDoctor(callback, options) {
        myOption = Appointment._getOption(myOption)
        appointmentModel.count(myOption.condition).exec((err, total) => {
            var returnValue = {
                total: total,
                pages: Math.ceil(total / limit),
                page_size: limit
            }
            /*if(err){
             callback(returnValue)
             logger.error(err,logObj)
             return Helper.ConsoleLog(err)
             }*/
            if (total == 0)
                callback(returnValue)
        })
    }
}

module.exports = Appointment