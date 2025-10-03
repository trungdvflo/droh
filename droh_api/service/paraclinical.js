/**
 * Created by Admin on 6/14/2017.
 */
var mongoose = require('mongoose');
var dateFormat = require('date-format')
var UserModel = require('../models/user');
var RequestOtherSystemModel = require('../models/request_other_system');
var ParaclinicalModel = require('../models/paraclinical');
var FireBaseModel = require('../models/firebase_token');
var PushNotification = require('../helper/push_notification');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var request = require('request');
var FirebaseService = require('../service/firebase');
var Validator = require('../helper/validator');
var TokenSecurity = require('../helper/token_security');
var ConstApp = require('../contants');
var logModel = {
    funcName: "",
    fileName: "paraclinical",
    type: "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
// DEV
// var ConfigNewPac = {
//     server: 'http://192.168.1.233:8380',
//     key: 'UVv82EnMP008LB7h',
//     secret: 'd9737d97efe1fdd7446156b69ce4b3a0c21c86'
// }

// LIVE
var ConfigNewPac = {
    server: 'http://192.168.1.134:8380',
    secret: "d9737d97efe1fdd7446156b69ce4b3a0c21c86",
    key: "UVv82EnMP008LB7h"
}
var ParaclinicalService = {
    GennerateCode: function (callback) {
        logModel.funcName = "GennerateCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GennerateCode!!!", logObj);
        try {
            // Get new code genner rate
            var code_number = 0;
            var code_success = ""

            ParaclinicalModel.FindNewCode(function (err, result) {
                if (err) {
                    callback(null, null, Error.GetError("002", "problem with data"));
                    return;
                }


                if (result.length == 0) {
                    var code_random = randomstring.generate({
                        length: 4,
                        charset: 'alphabetic',
                        capitalization: "uppercase"
                    })

                    code_success = code_random + seq;
                    callback(null, code_success, null);
                    return;
                }

                Helper.ConsoleLog(result)
                if (result[0].simple_code.length >= 5) {
                    var code_str = ""
                    code_str = result[0].simple_code.substring(4, result[0].simple_code.length);
                    code_number = parseInt(code_str);
                    code_number += 1;
                    var code_temp = code_number.toString();
                    /*while (code_temp.length < 5){
                        code_temp = "0" + code_temp;
                    }*/
                    var code_random = randomstring.generate({
                        length: 4,
                        charset: 'alphabetic',
                        capitalization: "uppercase"
                    })
                    code_success = code_random + code_temp;
                    callback(null, code_success, null);
                    return;
                }

                var code_random = randomstring.generate({
                    length: 4,
                    charset: 'alphabetic',
                    capitalization: "uppercase"
                })

                code_success = code_random + "00001";
                callback(null, code_success, null);
                return;
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ConfrimWithHis: function (patient_id, services, callback) {
        logModel.funcName = "ConfrimWithHis";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ConfrimWithHis!!!", logObj);
        try {
            var listObj = services.map(function (id) {
                return ObjectId(id)
            })
            var condition = {
                patient: patient_id.toString(),
                services: {
                    $elemMatch: { _id: { $in: listObj } }
                }
            }
            Helper.ConsoleLog(condition);
            ParaclinicalModel.FindByOption(condition, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                if (result.length == 0) {
                    callback(null, null, Error.GetError("SV001", "Service are invalid."));
                    return;
                }

                ParaclinicalModel.UpdateByOption(condition, { status: 4 }, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    callback(null, result);
                })
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateStatusPasByListServiceID: function (listService, callback) {
        logModel.funcName = "UpdateStatusByServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateStatusByServiceID!!!", logObj);
        try {
            // Status
            var listSchedule = []; // status_pac : 1
            var listInProgess = []; // status_pac : 2
            var listSuspended = []; // status_pac : 3
            var listCompleted = []; // status_pac : 4
            var listDisconnected = []; // status_pac : 5
            var listServiceID = [];
            for (var i = 0; i < listService.length; i++) {
                if (listService[i] && listService[i].status && listService[i].id) {
                    listService[i].id = new ObjectId(listService[i].id)
                    Helper.ConsoleLog(listService[i]);
                    switch (listService[i].status) {
                        case "1":
                            listSchedule.push(listService[i].id)
                            break;
                        case "2":
                            listInProgess.push(listService[i].id)
                            break;
                        case "3":
                            listSuspended.push(listService[i].id)
                            break;
                        case "4":
                            listCompleted.push(listService[i].id)
                            break;
                        case "5":
                            listDisconnected.push(listService[i].id)
                            break;
                    }

                    listServiceID.push(listService[i].id);
                }
            }

            // Helper.ConsoleLog("listSchedule")
            // Helper.ConsoleLog(listSchedule)
            // Helper.ConsoleLog("listInProgess")
            // Helper.ConsoleLog(listInProgess)
            // Helper.ConsoleLog("listSuspended")
            // Helper.ConsoleLog(listSuspended)
            // Helper.ConsoleLog("listCompleted")
            // Helper.ConsoleLog(listCompleted)
            // Helper.ConsoleLog("listDisconnected")
            // Helper.ConsoleLog(listDisconnected)


            //Update List Schedure
            ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listSchedule } }, { "services.$.status_pac": 1 }, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                // Update List In Progess
                ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listInProgess } }, { "services.$.status_pac": 2 }, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    // Update List  Suspended
                    ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listSuspended } }, { "services.$.status_pac": 3 }, function (err, result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        // Update list Completed
                        
                        ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listCompleted } }, { status : 5 , paraclinical_status : 'done' , "services.$.status_pac": 4 }, function (err, result) {
                            if (err) {
                                callback(err);
                                return;
                            }

                            // Update list lDisconnected
                            ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listDisconnected } }, { "services.$.status_pac": 5 }, function (err, result) {
                                if (err) {
                                    callback(err);
                                    return;
                                }

                                Helper.ConsoleLog(result);

                                ParaclinicalModel.FindByOption({ 'services._id': { $in: listServiceID } }, function (err, result) {
                                    if (err) {
                                        callback(err);
                                        return
                                    }

                                    if (result.lenght == 0) {
                                        callback(null, null, Error.GetError("PR001", "Paraclinical is not existed."));
                                        return;
                                    }

                                    var services = []
                                    for (var i = 0; i < result.length; i++) {
                                        if (result[i].services && result[i].services.length > 0) {
                                            var ObjService = {
                                                _id: result[i].services[0]._id,
                                                status_pac: result[i].services[0].status_pac,
                                                paraclinical_id: result[i]._id,
                                                doctor: result[i].doctor,
                                                patient: result[i].patient
                                            }
                                            services.push(ObjService)
                                        }
                                    }

                                    callback(null, services);
                                })
                            })
                        })
                    })
                })
            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetResultParaclinicalFromPac: function (arrServiceID, callback, idTest) {
        logModel.funcName = "GetResultParaclinicalFromPac";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetResultParaclinicalFromPac!!!", logObj);
        try {
            var url = pac_server.url
            //var path = "/api/getOrderInfo?"
            // version 2
            var path = "/api/getOrderByMobile?"
            var key = pac_server.key
            var secret = pac_server.secret
            var full_url = url + path + "key=" + key + "&" + "secret=" + secret
            for (var i = 0; i < arrServiceID.length; i++) {
                //var servicePath = "&ids=" + arrServiceID[i]._id;
                var servicePath = "&id=" + arrServiceID[i]._id;
                var url_service = full_url + servicePath;
                logger.info(url_service, logObj);
                Helper.ConsoleLog(url_service);
                //Helper.ConsoleLog(full_url);
                request({
                    url: url_service,
                    timeout: 1000 * 60 * 5,
                    json: true
                }, function (err, res, body) {
                    if (err) {
                        callback(err);
                        Helper.ConsoleLog(err);
                        return;
                    }

                    var result = JSON.parse(body);
                    console.log("response from cls ", body);
                    //Helper.ConsoleLog(result);
                    if (!result || !result.data) {
                        callback("Fail request pac");
                        Helper.ConsoleLog("Fail request pac")
                        return;
                    }

                    if (result.status != "OK") {
                        callback(result.message);
                        Helper.ConsoleLog(result.message)
                        return;
                    }

                    for (var i = 0; i < result.data.length; i++) {
                        var clsFromPac = result.data[i];
                        // test
                        if (arrServiceID[i]) {
                            for (var j = 0; j < arrServiceID.length; j++) {
                                if (clsFromPac.mobileId == arrServiceID[j]._id) {
                                    if (clsFromPac.risData) {
                                        if (clsFromPac.risData.reportUrl) {
                                            var currentTime = Helper.GetCurrentDate().getTime()
                                            clsFromPac.risData.reportUrl = {
                                                url: clsFromPac.risData.reportUrl,
                                                id: currentTime,
                                                url_mobile: "paraclinical/pac/result/report/" + currentTime
                                            }
                                        }

                                        if (clsFromPac.risData.images) {
                                            var imageList = []
                                            for (var k = 0; k < clsFromPac.risData.images.length; k++) {
                                                var currentTime = Helper.GetCurrentDate().getTime();
                                                currentTime += k;
                                                var imageObj = {
                                                    url: clsFromPac.risData.images[k],
                                                    id: currentTime,
                                                    url_mobile: "paraclinical/pac/result/url/" + currentTime
                                                }
                                                imageList.push(imageObj)
                                            }
                                            clsFromPac.risData.images = imageList;
                                        }
                                    }

                                    if (clsFromPac.labData) {
                                        Helper.ConsoleLog("LAb")
                                        if (clsFromPac.labData.reportUrl) {
                                            var currentTime = Helper.GetCurrentDate().getTime()
                                            clsFromPac.labData.reportUrl = {
                                                url: clsFromPac.labData.reportUrl,
                                                id: currentTime,
                                                url_mobile: "paraclinical/pac/result/report/" + currentTime
                                            }
                                        }

                                    }

                                    if (arrServiceID[j]) {
                                        ParaclinicalService.UpdateResultAndSendNoti(arrServiceID[j], clsFromPac, function (err, result) {
                                            if (err) {
                                                callback(err);
                                            }

                                            Helper.ConsoleLog(result);
                                        })

                                        // arrServiceID.slice(j,1);
                                        // break;
                                        //Helper.ConsoleLog(arrServiceID[j])
                                        /* var condition = {
                                         'services._id' : arrServiceID[j]._id
                                         }
                                         var updateInfo = {
                                         'services.$.pac_result' : clsFromPac,
                                         'status' : 5
                                         }
                                         Helper.ConsoleLog(arrServiceID[j])
                                         var ParaclinicalOjb = arrServiceID[j]
                                         ParaclinicalModel.UpdateByOption(condition,updateInfo,function (err,result) {
                                         if(err){
                                         Helper.ConsoleLog(err);
                                         return;
                                         }
                                         Helper.ConsoleLog(result);

                                         })

                                         if( arrServiceID[j].doctor && arrServiceID[j].doctor._id){
                                         var dataNoti = {
                                         title : "Kết quả cận lâm sàng.",
                                         body :"Bạn vừa nhận được kết quả cận lâm sàng."
                                         }

                                         if (notification_message){
                                         if (notification_message.paraclinical_result){
                                         data = notification_message.paraclinical_result
                                         dataNoti.title = data.title
                                         dataNoti.body = data.body
                                         }
                                         }
                                         dataNoti.type = 16 // paraclinical
                                         dataNoti.extra = { paraclinical : { id : arrServiceID[j].paraclinical_id } }
                                         Helper.ConsoleLog(JSON.stringify(dataNoti));
                                         FirebaseService.SendNotiByUserID(arrServiceID[j].doctor._id,dataNoti,function (err,result) {
                                         if(err){
                                         Helper.ConsoleLog(err);
                                         return;
                                         }




                                         PushNotification.SendNotification(dataNoti,result[0].token,function (err,result) {
                                         if(err){
                                         Helper.ConsoleLog(err);
                                         logger.error(err,logObj);
                                         return;
                                         }

                                         Helper.ConsoleLog("send noti");
                                         })
                                         })
                                         }*/
                                    }



                                }
                            }
                        }

                        callback(null, {});
                    }

                })
            }


        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ReturnURLImagePAC: function (id, callback) {
        logModel.funcName = "ReturnURLReportPAC";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReturnURLReportPAC!!!", logObj);
        try {
            ParaclinicalModel.FindByIDURL(id, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                if (result.length == 0) {
                    callback(null, null, Error.GetError("IM001", "URL is not existed"))
                    return;
                }

                var imageObj = {}

                for (var i = 0; i < result[0].services[0].pac_result.risData.images.length; i++) {
                    if (result[0].services[0].pac_result.risData.images[i].id == id) {
                        imageObj = result[0].services[0].pac_result.risData.images[i];
                        break;
                    }
                }

                var dataResult;
                TokenSecurity.JavaCrypto(pac_server.secret, result[0].services[0]._id, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    var url = pac_server.url + imageObj.url + "?key=" + pac_server.key
                        + "&token=" + result.token;
                    Helper.ConsoleLog(url);
                    dataResult = {
                        url: url
                    }
                    callback(null, dataResult);
                })

            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ReturnURLImagePACWithPromise: function (id, callback) {
        logModel.funcName = "ReturnURLImagePACWithPromise";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReturnURLImagePACWithPromise!!!", logObj);
        try {
            ParaclinicalModel.FindByIDURL(id, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                if (result.length == 0) {
                    callback(null, null, Error.GetError("IM001", "URL is not existed"))
                    return;
                }

                var imageObj = {}

                for (var i = 0; i < result[0].services[0].pac_result.risData.images.length; i++) {
                    if (result[0].services[0].pac_result.risData.images[i].id == id) {
                        imageObj = result[0].services[0].pac_result.risData.images[i];
                        break;
                    }
                }

                var dataResult;
                TokenSecurity.JavaCrypto(pac_server.secret, result[0].services[0]._id, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    var url = pac_server.url + imageObj.url + "?key=" + pac_server.key
                        + "&token=" + result.token;
                    Helper.ConsoleLog(url);
                    dataResult = {
                        url: url
                    }
                    callback(null, dataResult);
                })

            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ReturnURLReportPAC: function (id, callback) {
        logModel.funcName = "ReturnURLReportPAC";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReturnURLReportPAC!!!", logObj);
        try {
            ParaclinicalModel.FindReportPACByID(id, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                if (result.length == 0) {
                    callback(null, null, Error.GetError("RP001", "URL Report is not existed"))
                    return;
                }

                if (result[0].services[0].pac_result.risData) {
                    var report_path = result[0].services[0].pac_result.risData.reportUrl.url
                    var paraclinicalInfo = result[0]
                    TokenSecurity.JavaCrypto(pac_server.secret, result[0].services[0]._id, function (err, result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        var dataResult;
                        var url = pac_server.url + report_path + "?key=" + pac_server.key + "&secret=" + pac_server.secret
                            + "&token=" + result.token;
                        Helper.ConsoleLog(url);
                        dataResult = {
                            url: url
                        }

                        callback(null, dataResult);
                    })
                } else {
                    var report_path = result[0].services[0].pac_result.labData.reportUrl.url
                    var paraclinicalInfo = result[0]
                    TokenSecurity.JavaCrypto(pac_server.secret, result[0].services[0]._id, function (err, result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        var dataResult;
                        var url = pac_server.url + report_path + "?key=" + pac_server.key + "&secret=" + pac_server.secret
                            + "&token=" + result.token;
                        Helper.ConsoleLog(url);
                        dataResult = {
                            url: url
                        }

                        callback(null, dataResult);
                    })
                }



            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateResultAndSendNoti: function (param, Pac_result, callback) {
        logModel.funcName = "GetResultParaclinicalFromPac";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetResultParaclinicalFromPac!!!", logObj);
        try {
            /* format data
            data = {
                  paraclinical_id : "ParaclinicalID",
                  _id : "Service ID",
                  doctor : {
                      id : "doctor id"
                  },
                  patient : {
                      id : "patient id"
                  }
              }
              */
            var condition = {
                'services._id': param._id
            }
            var updateInfo = {
                'services.$.pac_result': Pac_result,
                'status': 5
            }

            ParaclinicalModel.UpdateByOption(condition, updateInfo, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                callback(result);
                Helper.ConsoleLog(result);
                var dataNoti = {
                    title: "Kết quả cận lâm sàng.",
                    body: "Bạn vừa nhận được kết quả cận lâm sàng."
                }

                if (notification_message) {
                    if (notification_message.paraclinical_result) {
                        data = notification_message.paraclinical_result
                        dataNoti.title = data.title
                        dataNoti.body = data.body
                    }
                }
                dataNoti.type = 16 // paraclinical
                dataNoti.extra = { paraclinical: { id: param.paraclinical_id } }
                if (param.patient && param.patient._id) {
                    dataNoti.extra.patient = {
                        id: param.patient._id
                    }
                }
                Helper.ConsoleLog(JSON.stringify(dataNoti));
                if (param.doctor)
                    FirebaseService.SendNotiByUserID(param.doctor._id, dataNoti, function (err, result) {
                        if (err) {
                            Helper.ConsoleLog(err);
                            return;
                        }

                        PushNotification.SendNotification(dataNoti, result[0].token, function (err, result) {
                            if (err) {
                                Helper.ConsoleLog(err);
                                logger.error(err, logObj);
                                return;
                            }

                            Helper.ConsoleLog("send noti");
                        })
                    })
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    RegisterServiceToHis: function (paraclinical_id, callback) {
        logModel.funcName = "RegisterServiceToHis";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call RegisterServiceToHis!!!", logObj);
        try {
            ParaclinicalModel.FindOneByID(paraclinical_id, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                if (result.length == 0) {
                    callback(null, null, Error.GetError("PR001", "Paraclinical is not existed."));
                    return;
                }

                var paraclinicalInfo = result[0];

                if (paraclinicalInfo.status != 2) {
                    callback(null, null, Error.GetError("PR004", "You must pay before resgister his."));
                    return;
                }
                var requestHis = {
                    request_code: "HIS-" + Helper.GetCurrentDate().getTime(),
                    type: 1
                }
                Helper.ConsoleLog("RequestOtherSystemModel - Create")
                RequestOtherSystemModel.Create(requestHis, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    var requestInfo = result;
                    paraclinicalInfo.patient.his_info = [{ his_id: 222639 }]
                    Helper.ConsoleLog(paraclinicalInfo.patient)
                    if (!paraclinicalInfo.patient.his_info || paraclinicalInfo.patient.his_info.length == 0) {
                        // Register patient with his
                        Helper.ConsoleLog("Register patient with his");
                    } else {
                        var registerServiceWithHis = {
                            doctor_code: "",
                            appointment_date: paraclinicalInfo.appointment_date,
                            services: [
                                {
                                    droh_appointment_item_id: paraclinicalInfo._id,
                                    droh_bill_code: paraclinicalInfo.services[0]._id,
                                    service_code: paraclinicalInfo.services[0].code,
                                    price: paraclinicalInfo.total,
                                    paid: 1
                                }
                            ],
                            request_id: requestInfo.request_code,
                            request_date: requestInfo.created_time

                        }

                        var header = {
                            'X-OH-TOKEN': "WcNKg2TVBEt9URAot856lCBUw9xzZVLgv"
                        }


                        var url = "https://dev-api.hongduchospital.vn"
                        var his_id = 222639
                        var path = "/patients/" + his_id + "/services"
                        url += path;
                        Helper.ConsoleLog(url)
                        callback(null, registerServiceWithHis)
                        request({
                            url: url,
                            method: "POST",
                            body: JSON.stringify(registerServiceWithHis),
                            rejectUnhauthorized: false,
                            headers: header,
                            auth: {
                                'user': 'dev',
                                'pass': 'cntt2020',
                                'sendImmediately': false
                            }
                        }, function (err, httpResponse, body) {
                            if (err) {
                                callback(err);
                                Helper.ConsoleLog(err);
                                logger.error(err, logObj);
                                return
                            }


                            Helper.ConsoleLog(body);
                            var resultService = null;
                            try {
                                resultService = JSON.parse(body);
                            } catch (exOH) {
                                callback(ex);
                                return;
                            }

                            if (!resultService) {
                                callback("Request Register Service problem");
                                return;
                            }

                            if (resultService.success.toString() != "true") {
                                callback(resultService.errMsg);
                                Helper.ConsoleLog(resultService.errMsg);
                                logger.error(resultService.errMsg)
                                return;
                            }

                            ParaclinicalModel.UpdateByID(paraclinicalInfo._id, { status: 4, his_ticket_item_id: resultService.data.his_ticket_item_id }, function (err, result) {
                                if (err) {
                                    callback(err);
                                    return;
                                }

                                var his_ticket_item_id = resultService.data.his_ticket_item_id
                                RequestOtherSystemModel.UpdateByID(requestInfo._id, { status: 2 }, function (err, result) {
                                    if (err) {
                                        callback(err);
                                        return;
                                    }

                                    callback(null, { his_ticket_item_id: his_ticket_item_id })
                                })
                            })

                        });
                    }
                })
            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetResultParaclinicalFromPacV2: async function (arrServiceID) {
        try {
            // Default 
            let url = ConfigNewPac.server || pac_server.url
            //var path = "/api/getOrderInfo?"
            // version 2
            var path = "/api/getOrderByMobile?"
            let key = ConfigNewPac.key || pac_server.key
            let secret = ConfigNewPac.secret || pac_server.secret;
            let full_url = url + path + "key=" + key + "&" + "secret=" + secret
            // Lab 
            for (var i = 0; i < arrServiceID.length; i++) {
                //var servicePath = "&ids=" + arrServiceID[i]._id;
                var servicePath = "&id=" + arrServiceID[i]._id;
                if (arrServiceID[i].source == 'drkhoa'){
                    var source = arrServiceID[i].source
                    var pacApiCf = ConstApp.PAC_API[source]
                    url = pacApiCf.url;
                    key = pacApiCf.key 
                    secret = pacApiCf.secret 
                    full_url = url + path + "key=" + key + "&" + "secret=" + secret
                }else{
                    url = ConfigNewPac.server || pac_server.url
                    //var path = "/api/getOrderInfo?"
                    // version 2
                    key = ConfigNewPac.key || pac_server.key
                    secret = ConfigNewPac.secret || pac_server.secret;
                    full_url = url + path + "key=" + key + "&" + "secret=" + secret
                }

                var url_service = full_url + servicePath;
                var result = await Helper.RequestPromise({
                    url: url_service,
                    method: 'GET',
                    json: true,
                    timeout: 1000 * 90 // 90s time out 
                })

                if (!result)
                    return {
                        message: 'Request pac fail.',
                        status: false
                    }

                if (result.status != "OK")
                    return {
                        message: result.message,
                        status: false
                    }

                console.log("BEGIN RESULT NEW PAC ===")
                //console.log(JSON.stringify(result))
                console.log("END RESULT NEW PAC ===")
                //console.log('result',result)
                if (result.data && result.data.length > 0 && result.data[0].mobileId == arrServiceID[i]._id.toString()) {
                    result = result.data[0]
                    // ris Data 
                    if (result.modality == 'LAB') {
                        var currentTime = GennerateID();
                        
                        result.labData = {
                            conclusion: result.conclusion,
                            description: result.description,
                            reportUrl: {
                                url: result.result.reportUrl,
                                id: currentTime,
                                url_mobile: "paraclinical/pac/v2/result/report/" + currentTime
                            }
                        }

                        if (result.result.images && result.result.images.length > 0) {
                            var imageList = []
                            for (var k = 0; k < result.result.images.length; k++) {
                                currentTime = GennerateID();
                                currentTime += k;
                                var imageObj = {
                                    url: result.result.images[k],
                                    id: currentTime,
                                    url_mobile: "paraclinical/pac/v2/result/url/" + currentTime
                                }
                                imageList.push(imageObj)
                            }

                            if (!result.labData)
                                result.labData = {
                                    conclusion: result.conclusion,
                                    description: result.description,
                                    images: imageList
                                }
                            else
                                result.labData['images'] = imageList
                                
                        }

                    } else {
                        // ris Data 
                        var currentTime = GennerateID();
                        
                        if (result.result.reportUrl)
                            result.risData = {
                                conclusion: result.conclusion,
                                description: result.description,
                                reportUrl: {
                                    url: result.result.reportUrl,
                                    id: currentTime,
                                    url_mobile: "paraclinical/pac/v2/result/report/" + currentTime
                                }
                            }

                        if (result.result.images && result.result.images.length > 0) {
                            var imageList = []
                            for (var k = 0; k < result.result.images.length; k++) {
                                var currentTime = GennerateID();
                                currentTime += k;
                                var imageObj = {
                                    url: result.result.images[k],
                                    id: currentTime,
                                    url_mobile: "paraclinical/pac/v2/result/url/" + currentTime
                                }
                                imageList.push(imageObj)
                            }

                            if (!result.risData)
                                result.risData = {
                                    conclusion: result.conclusion,
                                    description: result.description,
                                    images: imageList
                                }
                            else
                                result.risData['images'] = imageList
                        }


                    }

                    console.log("BEGIN FORMAT ===")
                    //console.log((result && result.pac_result_v2) ? result.pac_result_v2 : 'data pac_result_v2');
                    console.log("END FORMAT ====")


                    let updatePara = await ParaclinicalModel.Model.findOneAndUpdate({ 'services._id': arrServiceID[i]._id },
                        {
                            $set: { status : 5 , paraclinical_status : 'done' ,pac_result_v2: result }
                        }, { new: true })
                    return updatePara;
                    if (updatePara.pac_result_v2)
                        SendNoti().then(suc => { })
                }

            }

        } catch (ex) {
            console.error(ex);
            return false;
        }
    },
    UpdateStatusPasByListServiceIDV2 : UpdateStatusPasByListServiceIDV2
}

async function SendNoti() {
    try {
        var dataNoti = {
            title: "Kết quả cận lâm sàng.",
            body: "Bạn vừa nhận được kết quả cận lâm sàng."
        }

        if (notification_message) {
            if (notification_message.paraclinical_result) {
                data = notification_message.paraclinical_result
                dataNoti.title = data.title
                dataNoti.body = data.body
            }
        }
        dataNoti.type = 16 // paraclinical
        dataNoti.extra = { paraclinical: { id: para._id } }
        if (para.patient && para.patient._id) {
            dataNoti.extra.patient = {
                id: para.patient._id
            }
        }

        if (para.doctor)
            FirebaseService.SendNotiByUserID(para.doctor._id, dataNoti, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    return;
                }

                PushNotification.SendNotification(dataNoti, result[0].token, function (err, result) {
                    if (err) {
                        Helper.ConsoleLog(err);
                        logger.error(err, logObj);
                        return;
                    }

                    Helper.ConsoleLog("send noti");
                })
            })

        return true;
    } catch (ex) {
        console.error(ex)
        return false

    }



    // 
}

function GennerateID(){
    var code_random = randomstring.generate({
        length: 5,
        charset: 'numeric'
    })
    var currentTime = new Date().getTime()
    currentTime = code_random + currentTime 
    currentTime = parseFloat(currentTime)

    return currentTime
}

async function  UpdateStatusPasByListServiceIDV2 (params, callback) {
    logModel.funcName = "UpdateStatusByServiceID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call UpdateStatusByServiceID!!!", logObj);
    try {
        var listService = params.list_service;
        var key = params.key;
        let pacAPI = ConstApp.PAC_API;
        let configPac = null;
       
        for ( let k in pacAPI){
            if (pacAPI[k].key == key){
                configPac = pacAPI[k],
                configPac.source = k;
            }
        }
        // Status
        var listSchedule = []; // status_pac : 1
        var listInProgess = []; // status_pac : 2
        var listSuspended = []; // status_pac : 3
        var listCompleted = []; // status_pac : 4
        var listDisconnected = []; // status_pac : 5
        var listServiceID = [];
        for (var i = 0; i < listService.length; i++) {
            if (listService[i] && listService[i].status && listService[i].id) {
                listService[i].id = new ObjectId(listService[i].id)
                Helper.ConsoleLog(listService[i]);
                switch (listService[i].status) {
                    case "1":
                        listSchedule.push(listService[i].id)
                        break;
                    case "2":
                        listInProgess.push(listService[i].id)
                        break;
                    case "3":
                        listSuspended.push(listService[i].id)
                        break;
                    case "4":
                        listCompleted.push(listService[i].id)
                        break;
                    case "5":
                        listDisconnected.push(listService[i].id)
                        break;
                }

                listServiceID.push(listService[i].id);
            }
        }

        // Helper.ConsoleLog("listSchedule")
        // Helper.ConsoleLog(listSchedule)
        // Helper.ConsoleLog("listInProgess")
        // Helper.ConsoleLog(listInProgess)
        // Helper.ConsoleLog("listSuspended")
        // Helper.ConsoleLog(listSuspended)
        // Helper.ConsoleLog("listCompleted")
        // Helper.ConsoleLog(listCompleted)
        // Helper.ConsoleLog("listDisconnected")
        // Helper.ConsoleLog(listDisconnected)


        //Update List Schedure
        ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listSchedule } }, { "services.$.status_pac": 1 }, function (err, result) {
            if (err) {
                callback(err);
                return;
            }

            // Update List In Progess
            ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listInProgess } }, { "services.$.status_pac": 2 }, function (err, result) {
                if (err) {
                    callback(err);
                    return;
                }

                // Update List  Suspended
                ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listSuspended } }, { "services.$.status_pac": 3 }, function (err, result) {
                    if (err) {
                        callback(err);
                        return;
                    }

                    // Update list Completed
                    var updateDone = { 
                        status : 5 , 
                        paraclinical_status : 'done' , 
                        "services.$.status_pac": 4,
                        // source : configPac.source
                    }

                    console.log("test ageg ",updateDone)
                    console.log("test ageg ",listCompleted)

                    ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listCompleted } },updateDone, function (err, result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        // Update list lDisconnected
                        ParaclinicalModel.UpdateByOption({ 'services._id': { $in: listDisconnected } }, { "services.$.status_pac": 5 }, function (err, result) {
                            if (err) {
                                callback(err);
                                return;
                            }

                            Helper.ConsoleLog(result);

                            ParaclinicalModel.FindByOption({ 'services._id': { $in: listServiceID } }, function (err, result) {
                                if (err) {
                                    callback(err);
                                    return
                                }

                                if (result.lenght == 0) {
                                    callback(null, null, Error.GetError("PR001", "Paraclinical is not existed."));
                                    return;
                                }

                                var services = []
                                for (var i = 0; i < result.length; i++) {
                                    if (result[i].services && result[i].services.length > 0) {
                                        var ObjService = {
                                            _id: result[i].services[0]._id,
                                            status_pac: result[i].services[0].status_pac,
                                            paraclinical_id: result[i]._id,
                                            doctor: result[i].doctor,
                                            patient: result[i].patient
                                        }
                                        services.push(ObjService)
                                    }
                                }

                                callback(null, services);
                            })
                        })
                    })
                })
            })
        })

    } catch (ex) {
        Helper.ConsoleLog(ex);
        callback(ex, null);
        logger.error(ex, logObj);
    }
}

// for test sv 

setTimeout(async function () {
    console.log('FOR TEST NEW PARA')
    // GetResultParaclinicalFromPacV2(['5c4ad4253441cb7708da76da']).then(suc => {
    //     console.log('FOR TEST NEW PARA END')
    // })
}, 1000 * 90)



module.exports = ParaclinicalService;