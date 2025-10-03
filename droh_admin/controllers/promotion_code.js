var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var ExportHelper = require('../helper/export_helper')
var promotionCodeModel = require('../models/promotion_code');
var firebaseModel = require('../models/firebase_token')
var accountModel = require('../models/account');
var db = require('../models/db');
var userModel = require('../models/user');
var Transaction = require('../helper/transaction');
var PushNotification = require('../helper/push_notification')

var logController = {
    funcName: "",
    fileName: "promotion_code",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

var PromotionCodeController = {
    GetAll: function (req, res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!", logObj);
        Helper.ConsoleLog("GetAll - Rate Controller", req.headers, req.body);
        try {
            var query = req.query;
            var options = {}

            if (query) {
                if (query.page) {
                    options.page = query.page;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.status) {
                    options.status = query.status;
                }
            }
            promotionCodeModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    CashInByPromotionCode: function (req, res) {
        logController.funcName = "CashInByPromotionCode";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashInByPromotionCode!!!", logObj);
        Helper.ConsoleLog("CashInByPromotionCode - Promotion Code Controller", req.headers, req.body)
        try {
            var body = Helper.RequestFormatBody(req);
            var cash = body.one_health_msg.cash;
            var valid = Validator.ValidCashPromotionCode(cash);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return
            }
            // Check User
            userModel.GetOneByID(cash.user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U003"));
                    return;
                }

                var condition = {
                    code: cash.promotion_code.code,
                    users: { $ne: cash.user.id }
                }


                promotionCodeModel.FindByOption(condition, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PC001"));
                        return;
                    }

                    var currentDate = Helper.GetCurrentDate();
                    var promotionInfo = result[0];
                    if (currentDate > promotionInfo.expired_time) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PC002"));
                        return;
                    }

                    if (promotionInfo.status == 2) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PC003"));
                        return
                    }

                    if (promotionInfo.limit <= promotionInfo.users.length) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PC004"));
                        return
                    }

                    accountModel.FindOneByUserID(cash.user.id, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A001"));
                            return;
                        }

                        // 6 : promotion code
                        var cash_in = {
                            cash: {
                                type: 6,
                                promotion_code: promotionInfo.code
                            },
                            value: promotionInfo.credit
                        }

                        var tran_id = (new Date).getTime();
                        Transaction.CashInOut(result[0]._id, cash_in, "in", tran_id, 1, function (err, result) {
                            if (err) {
                                Helper.ConsoleLog("Cash In fail !!!");
                                Helper.ConsoleLog(err);
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                                return;
                            }

                            Helper.ConsoleLog(result);
                            if (!result) {
                                Helper.ResponseFormat(res, false, Error.GetError("T002"));
                                Helper.ConsoleLog("Cash In fail please check data !!!");
                                return;
                            }

                            promotionCodeModel.PushUserByID(promotionInfo._id, cash.user.id, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true, {});
                            })

                            firebaseModel.FindOneByUser(cash.user.id, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("User have not firebase token");
                                    return
                                }

                                var data = {
                                    title: "Bạn nạp tiền thành công",
                                    body: "Bạn đã nạp thành công " + promotionInfo.credit + " thông qua mã khuyến mãi"
                                }

                                if (nconf.get('notification_message')) {
                                    var notification_message = nconf.get('notification_message')
                                    if (notification_message.cash_promotion_code) {
                                        data = notification_message.cash_promotion_code
                                        data.title = data.title
                                        data.body = data.body.replace("@value@", promotionInfo.credit)
                                    }

                                }
                                data.type = 7 //
                                data.extra = { credit: promotionInfo.credit }
                                data.os = result[0].os;
                                Helper.ConsoleLog(JSON.stringify(data));
                                PushNotification.SendNotification(data, result[0].token, function (err, result) {
                                    if (err) {
                                        Helper.ConsoleLog(err);
                                        logger.error(err, logObj);
                                        return;
                                    }

                                    Helper.ConsoleLog(result);
                                })
                            })

                        })
                    })

                })
            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    FindOneByID: function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        try {
            var param = req.params;
            var options = {}
            if (!param && !param.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
                return;
            }
            promotionCodeModel.FindOneByID(param.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    GetPageCount: function (req, res) {
        logController.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCount!!!", logObj);
        try {
            var query = req.query;
            var options = {}

            if (query) {
                if (query.page) {
                    options.page = query.page;
                }

                if (query.search) {
                    options.search = query.search;
                }

                if (query.status) {
                    options.status = query.status;
                }
            }
            promotionCodeModel.GetPageCount(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    create: function (request, response) {
        var data = request.body;
        console.log('request.body', request.body)
        if (data.other_action && data.other_action.free_chat && Validator.isDate(data.other_action.free_chat.start_time) && Validator.isDate(data.other_action.free_chat.end_time)) {
            data.other_action.free_chat.start_time = new Date(data.other_action.free_chat.start_time);
            data.other_action.free_chat.end_time = new Date(data.other_action.free_chat.end_time);
        } else {
            if (data.other_action) {
                delete data.other_action.free_chat;
            }
        }

        if (data.other_action && data.other_action.free_video_call && Validator.isDate(data.other_action.free_video_call.start_time) && Validator.isDate(data.other_action.free_video_call.end_time)) {
            data.other_action.free_video_call.start_time = new Date(data.other_action.free_video_call.start_time);
            data.other_action.free_video_call.end_time = new Date(data.other_action.free_video_call.end_time);
        } else {
            if (data.other_action) {
                delete data.other_action.free_video_call;
            }
        }

        if (data.start_time && Validator.isDate(data.start_time)) {
            data.start_time = new Date(data.start_time);
        } else {
            data.start_time = new Date();
        }

        if (data.expired_time && Validator.isDate(data.expired_time)) {
            data.expired_time = new Date(data.expired_time);
        } else {
            data.expired_time = new Date();
        }


        return promotionCodeModel.create(data, function (result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    update: function (request, response) {
        logController.funcName = "update";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call update!!", logObj);
        try {
            var body = Helper.RequestFormatBody(request);
            var data = body.one_health_msg;
            var tmpvalue = {};
            tmpvalue.finditem = { _id: data._id }
            console.log("Validator ", Validator.isDate(data.other_action.free_chat.start_time))
            if (data.free_chat && Validator.isDate(data.other_action.free_chat.start_time) && Validator.isDate(data.other_action.free_chat.end_time)) {
                data.other_action.free_chat.start_time = new Date(data.other_action.free_chat.start_time);
                data.other_action.free_chat.end_time = new Date(data.other_action.free_chat.end_time);
            } else {
                if (data.other_action) {
                    delete data.other_action.free_chat;
                }
            }

            if (data.free_video_call && Validator.isDate(data.other_action.free_video_call.start_time) && Validator.isDate(data.other_action.free_video_call.end_time)) {
                data.other_action.free_video_call.start_time = new Date(data.other_action.free_video_call.start_time);
                data.other_action.free_video_call.end_time = new Date(data.other_action.free_video_call.end_time);
            } else {
                if (data.other_action) {
                    delete data.other_action.free_video_call;
                }
            }

            if (data.start_time && Validator.isDate(data.start_time)) {
                data.start_time = new Date(data.start_time);
            } else {
                data.start_time = new Date();
            }

            if (data.expired_time && Validator.isDate(data.expired_time)) {
                data.expired_time = new Date(data.expired_time);
            } else {
                data.expired_time = new Date();
            }


            tmpvalue.updateitem = data;
            //console.log('tmplvalue', tmpvalue);
            return promotionCodeModel.update(tmpvalue, function (result) {
                Helper.ResponseFormat(response, true, result);
            });
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    remove: function (request, response) {
        var id = request.params.id;
        return promotionCodeModel.remove({ id: id }, function (result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    ExportExcelByID: function (req, res) {
        logController.funcName = "ExportExcelByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcelByID!!", logObj);
        try {
            var params = req.params;
            if (!params.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            promotionCodeModel.FindOneByID(params.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ConsoleLog("ID not found !!!");
                    Helper.ResponseFormat(res, false, {});
                    return;
                }

                var promotionCode = result[0] || {};

                var listData = []
                if (promotionCode.users && promotionCode.users.length > 0) {
                    for (var i = 0; i < promotionCode.users.length; i++) {
                        var user = promotionCode.users[i];
                        var objData = {}
                        objData["Code"] = promotionCode.code;
                        objData["Ngày bắt đầu"] = Helper.ConvertDateToJavaISO(promotionCode.start_time);
                        objData["Ngày kết thúc"] = Helper.ConvertDateToJavaISO(promotionCode.expired_time);
                        if (promotionCode.created_time) {
                            promotionCode.created_time = new Date(promotionCode.created_time);
                            objData["Ngày tạo code"] = Helper.ConvertDateToJavaISO(promotionCode.created_time);
                        } else {
                            objData["Ngày tạo code"] = "";
                        }

                        if (promotionCode.status) {
                            switch (parseInt(promotionCode.status)) {
                                case 1:
                                    objData["Trạng thái"] = "Đang họat động"
                                    break;
                                case 2:
                                    objData["Trạng thái"] = "Không họat động"
                                    break;
                            }
                        }

                        objData["email"] = user.email;
                        objData["Họ"] = user.last_name;
                        objData["Tên"] = user.first_name;
                        objData["Số điện"] = user.username;
                        objData["Ngày tạo tài khoản"] = Helper.ConvertDateToJavaISO(user.created_time);
                        objData["IP"] = user.ref_ip;
                        objData["Mã giới thiệu"] = user.ref_code;
                        var province = ""
                        if (user.province && user.province.vi_name) {
                            province = user.province.vi_name
                        }

                        var ward = ""
                        if (user.ward && user.ward.vi_name) {
                            ward = user.ward.vi_name
                        }

                        var district = ""
                        if (user.district && user.district.vi_name) {
                            district = user.district.vi_name
                        }

                        objData["Địa chỉ"] = ""
                        if (user.address) {
                            objData["Địa chỉ"] = user.address;
                        }

                        objData["Địa chỉ"] += district + "," + ward + "," + province;
                        listData.push(objData);
                    }

                } else {
                    var objData = {}
                    objData["Code"] = promotionCode.code;
                    objData["Ngày bắt đầu"] = Helper.ConvertDateToJavaISO(promotionCode.start_time);
                    objData["Ngày kết thúc"] = Helper.ConvertDateToJavaISO(promotionCode.expired_time);
                    if (promotionCode.created_time) {
                        promotionCode.created_time = new Date(promotionCode.created_time);
                        objData["Ngày tạo code"] = Helper.ConvertDateToJavaISO(promotionCode.created_time);
                    } else {
                        objData["Ngày tạo code"] = "";
                    }

                    if (promotionCode.status) {
                        switch (parseInt(promotionCode.status)) {
                            case 1:
                                objData["Trạng thái"] = "Đang họat động"
                                break;
                            case 2:
                                objData["Trạng thái"] = "Không họat động"
                                break;
                        }
                    }

                    listData.push(objData);
                }

                if (listData.length > 0) {
                    ExportHelper.writeExcel(listData, "nguoinapma", function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }


                        res.sendFile(appRoot + "/out_export/nguoinapma.xlsx");
                    })
                } else {
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res, false, {});
                }
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    },
    ExportExcel: function (req, res) {
        logController.funcName = "ExportExcel";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ExportExcelByID!!", logObj);
        try {
            var query = req.query;
            var options = {}
            if (query) {
                if (query.search) {
                    options.search = query.search;
                }

                if (query.status) {
                    options.status = query.status;
                }
            }

            options.showAll = true;

            promotionCodeModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                var listCode = result;
                var listData = []

                for (var i = 0; i < listCode.length; i++) {
                    var promotionCode = listCode[i];
                    var objData = {}
                    objData["Code"] = promotionCode.code;
                    objData["Ngày bắt đầu"] = ""
                    console.log(promotionCode.start_time);
                    if (promotionCode.start_time && Validator.isDate(promotionCode.start_time)) {
                        objData["Ngày bắt đầu"] = Helper.ConvertDateToJavaISO(promotionCode.start_time);
                    }

                    objData["Ngày kết thúc"] = ""
                    if (promotionCode.expired_time && Validator.isDate(promotionCode.expired_time)) {
                        objData["Ngày kết thúc"] = Helper.ConvertDateToJavaISO(promotionCode.expired_time);
                    }

                    if (promotionCode.created_time) {
                        promotionCode.created_time = new Date(promotionCode.created_time);
                        objData["Ngày tạo code"] = Helper.ConvertDateToJavaISO(promotionCode.created_time);
                    } else {
                        objData["Ngày tạo code"] = "";
                    }

                    if (promotionCode.status) {
                        switch (parseInt(promotionCode.status)) {
                            case 1:
                                objData["Trạng thái"] = "Đang họat động"
                                break;
                            case 2:
                                objData["Trạng thái"] = "Không họat động"
                                break;
                        }
                    }

                    objData["Giới hạn"] = promotionCode.limit;
                    objData["Đã nạp"] = 0;
                    if (promotionCode.users) {
                        objData["Đã nạp"] = promotionCode.users.length;
                    }

                    if (promotionCode.once_work && promotionCode.once_work == 1) {
                        objData["Nạp chồng"] = "Không";
                    } else {
                        objData["Nạp chồng"] = "Có";
                    }

                    objData["Free Chat"] = "Không";
                    objData["Free Video"] = "Không";
                    if (promotionCode.other_action) {
                        if (promotionCode.other_action.free_chat) {
                            objData["Free Chat"] = "Có";
                        }

                        if (promotionCode.other_action.free_video_call) {
                            objData["Free Video"] = "Có";
                        }
                    }

                    objData["Event"] = promotionCode.event;

                    listData.push(objData);
                }

                if (listData.length > 0) {
                    ExportHelper.writeExcel(listData, "lismakhuyemmai", function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }

                        res.sendFile(appRoot + "/out_export/lismakhuyemmai.xlsx");
                    })
                } else {
                    Helper.ConsoleLog("Parse Data fail");
                    Helper.ResponseFormat(res, false, {});
                }

            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
        }
    }
}

module.exports = PromotionCodeController;