/**
 * Created by Admin on 3/24/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var FirebaseTokenModel = require('../models/firebase_token');
var UserModel = require('../models/user');
var UserService = require('../service/user');
var logger = require('../helper/logger');
var PushNotification = require("../helper/push_notification");
var logController = {
    funcName: "",
    fileName: "firebase_token",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var iosPatientUpdateURl = "https://itunes.apple.com/vn/app/droh/id1264916712?mt=8"
var iosDoctorUpdateURl = "https://itunes.apple.com/vn/app/droh-for-doctor/id1265359295?mt=8"
var androidPatientUpdateURl = "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp"
var androidDoctorUpdateURl = "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHDoctorApp"
var FirebaseToken = {
    GetAll: function (req, res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!", logObj);
        Helper.ConsoleLog("getAll - Firebase Token Controller", req.headers, req.body);
        try {
            FirebaseTokenModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    Create: function (req, res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!", logObj);
        Helper.ConsoleLog("Create - Firebase Token Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var firebaseToken = body.one_health_msg.firebase_token;
            var valid = Validator.ValidFirebaseToken(firebaseToken);

            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }
            //Check User exist
            UserModel.GetOneByID(firebaseToken.user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F003", "User is not exsited"));
                    return;
                }

                var userInfo = result[0];
                firebaseToken.user = result[0]._id;
                // Check Existed token
                FirebaseTokenModel.FindOneByUserOrToken(result[0]._id, firebaseToken.token, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        // if true
                        FirebaseTokenModel.Create(firebaseToken, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true, result);
                        })
                    } else {
                        var condition = { $or: [{ user: firebaseToken.user }, { token: firebaseToken.token }] }
                        FirebaseTokenModel.DeleteByOption(condition, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            FirebaseTokenModel.Create(firebaseToken, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true, {});
                            })
                        });
                    }
                })
            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    CreateWithDeviceID: function (req, res) {
        logController.funcName = "CreateWithDeviceID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CreateWithDeviceID!!!", logObj);
        Helper.ConsoleLog("CreateWithDeviceID - Firebase Token Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var firebaseToken = body.one_health_msg.firebase_token;
            var valid = Validator.ValidFirebaseToken(firebaseToken);

            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            if (!firebaseToken.device_id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;

            }
            //Check User exist
            UserModel.GetOneByID(firebaseToken.user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F003", "User is not exsited"));
                    return;
                }

                var userInfo = result[0];
                firebaseToken.user = result[0]._id;
            
                // Update Device ID first
                UserService.UpdateDeviceIDByID(userInfo._id, firebaseToken.device_id, function (err, result, app_err) {
                    if (err) {
                        //Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (app_err) {
                        //Helper.ResponseFormat(res, false, {}, app_err);
                        return;
                    }


                })

                // Check Existed token
                FirebaseTokenModel.FindOneByUserOrToken(userInfo._id, firebaseToken.token, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    delete firebaseToken.device_id;
                    console.log("FindOneByUserOrToken ", result)
                    if (result.length == 0) {
                        // if true
                        FirebaseTokenModel.Create(firebaseToken, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true, result);
                        })
                    } else {
                        var condition = { $or: [{ user: firebaseToken.user }, { token: firebaseToken.token }] }
                        FirebaseTokenModel.DeleteByOption(condition, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            FirebaseTokenModel.Create(firebaseToken, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true, {});
                            })
                        });
                    }
                })

            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    }
    ,
    UpdateByID: function (req, res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("callUpdateByID!!!", logObj);
        Helper.ConsoleLog("UpdateByID - Firebase Token Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var token = body.one_health_msg.token;
            var id = req.param("id")
            if (Validator.isEmpty(token)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("F002", "token can not be empty"));
                return
            }

            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("F004", "id firebase invalid"));
                return
            }

            FirebaseTokenModel.UpdateByID(id, token, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (!result) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                if (result.n == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F005", "id firebase is not existed"));
                    return
                }

                Helper.ResponseFormat(res, true, {});
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    DeleteByID: function (req, res) {
        logController.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteByID!!!", logObj);
        Helper.ConsoleLog("DeleteByID - Firebase Token Controller", req.headers, req.body);
        try {
            var id = req.param("id");
            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("F004", "id firebase invalid"));
                return
            }

            FirebaseTokenModel.DeleteByID(id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.n == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F005", "id firebase is not existed"));
                    return
                }

                Helper.ResponseFormat(res, true, {});
            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    SendNotification: function (req, res) {
        logController.funcName = "SendNotification";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call SendNotification!!!", logObj);
        Helper.ConsoleLog("SendNotification - Firebase Token Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var to = body.one_health_msg.to;
            // Check Phone Toke
            FirebaseTokenModel.FindOneByPhone(to, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
                    return;
                }

                if (!result || !result.token) {
                    return Helper.ResponseFormat(res, false, {}, Error.GetError("F006", "phone is not register token."));
                }

                var token = result.token;
                data.os = result.os;
                PushNotification.SendNotification(data, token, function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
                        return;
                    }

                    Helper.ConsoleLog(result);
                    Helper.ResponseFormat(res, true, result);
                });
            })

        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByPhone: function (req, res) {
        logController.funcName = "FindByPhone";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByPhone!!!", logObj);
        try {
            var phone = req.param("phone");
            FirebaseTokenModel.FindOneByPhone(phone, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    PushNotificationByListPhone: function (req, res) {
        logController.funcName = "PushNotiByListPhone";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PushNotiByListPhone!!!", logObj);
        try {
            var query = req.query;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidPushNotiByListPhone(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            var options = {
                feild: "_id"
            }
            // Find list token by phone

            var condition = {
                type: 3
            }

            if (query) {
                if (query.to) {
                    switch (query.to.toString().toLowerCase()) {
                        case 'patient':
                            condition = {
                                type: 3
                            }
                            break;
                        case 'doctor':
                            condition = {
                                type: 2
                            }
                            break;
                        case 'all':
                            condition = {
                                $or: [
                                    { type: 2 },
                                    { type: 3 }
                                ]
                            }
                            break
                        default:
                            if (data.phones && data.phones.length > 0) {
                                condition = {
                                    username: {
                                        $in: data.phones
                                    }
                                }
                            }
                    }
                }

                if (query.platform) {

                }
            }

            UserModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F006", "phone is not register token."));
                    return
                }

                // Get firebase token list
                var firebaseCond = {
                    user: { $in: result }
                }

                FirebaseTokenModel.FindByOption(firebaseCond, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("F006", "phone is not register token."));
                        return
                    }

                    console.log('check result find', result.length)
                    result.forEach((element, index) => {
                        if (index > 3000) {
                            setTimeout(function () {
                                console.log('index', index)
                                nextLoop(element)
                            }, 2000)
                        } else
                            nextLoop(element)

                    }, this);

                    Helper.ResponseFormat(res, true, {})
                })
                function nextLoop(element) {
                    var notificationData = {
                        title: data.title,
                        body: data.body,
                        extra: {}
                    }
                    if (data.extra) {
                        notificationData.extra = data.extra;
                    }
                    if (data.type == 1) {
                        notificationData.extra.data = {
                            body: data.body
                        }
                    }
                    notificationData.type = data.type;
                    notificationData.os = "android";
                    if (element.os && element.os.toString().toUpperCase() == "IOS") {
                        notificationData.os = element.os;
                    }
                    Helper.ConsoleLog(notificationData.os);
                    PushNotification.SendNotification(notificationData, element.token, function (err, result) { })
                }
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    PushNotificationUpdateApp: function (req, res) {
        logController.funcName = "PushNotificationUpdateApp";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PushNotificationUpdateApp!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var query = req.query;

            if (!data || !data.role) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"));
                return;
            }

            var role = 3;
            var platform = "ios";
            switch (data.role.toString().toLowerCase()) {
                case "doctor":
                    role = 2;
                    break;
                case "patient":
                    role = 3
                    break
            }

            if (query) {
                if (query.platform) {
                    platform = query.platform;
                }
            }
            var condition = {
                type: role
            }
            if (!role) {
                condition = {
                    $or: [
                        {
                            type: 2
                        },
                        {
                            type: 3
                        }
                    ]
                }
            }


            var options = {
                feild: "_id"
            }
            // Find list token by phone

            UserModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("F006", "phone is not register token."));
                    return
                }

                // Get firebase token list
                var firebaseCond = {
                    user: { $in: result },
                    os: platform
                }

                FirebaseTokenModel.FindByOption(firebaseCond, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("F006", "phone is not register token."));
                        return
                    }

                    var notificationData = {
                        title: "DrOH có phiên bản cập nhật mới.",
                        body: "Hãy tải bản cập nhập mới để trải nghiệm nhiều tính năng hữu ích và an toàn cho sức khỏe của bạn!",
                    }
                    if (notification_message.update_app) {
                        var notidata = notification_message.update_app
                        notificationData.title = notidata.title;
                        notificationData.body = notidata.body;
                    }

                    notificationData.extra = {}
                    notificationData.extra.data = {
                        body: notificationData.body
                    }

                    notificationData.type = 1;
                    switch (platform) {
                        case "android":
                            if (role == 3) {
                                notificationData.extra.url = androidPatientUpdateURl
                            } else if (role == 2) {
                                notificationData.extra.url = androidDoctorUpdateURl
                            }
                            break;
                        case "ios":
                            if (role == 3) {
                                notificationData.extra.url = iosPatientUpdateURl
                            } else if (role == 2) {
                                notificationData.extra.url = iosDoctorUpdateURl
                            }
                            break;
                    }

                    PushNotification.PushListNotification(result, notificationData, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res, true, {})
                    })
                })
            }, options)
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
}

module.exports = FirebaseToken;