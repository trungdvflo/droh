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
var TokenSecurity = require('../helper/token_security')
var logModel = {
    funcName : "",
    fileName : "paraclinical",
    type : "service"
}
var logObj = "";
var ObjectId = require('mongoose').Types.ObjectId;
var ParaclinicalService = {
    GennerateCode : function (callback) {
        logModel.funcName = "GennerateCode";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GennerateCode!!!",logObj);
        try{
            // Get new code genner rate
            var code_number = 0;
            var code_success = ""
            ParaclinicalModel.FindNewCode(function (err,result) {
                if (err){
                    callback(null,null,Error.GetError("002", "problem with data"));
                    return;
                }

                if(result.length == 0 ){
                    var code_random = randomstring.generate({
                        length: 4,
                        charset : 'alphabetic',
                        capitalization : "uppercase"
                    })

                    code_success = code_random + "00001";
                    callback(null,code_success,null);
                    return;
                }

                Helper.ConsoleLog( result)
                if (result[0].simple_code.length  >= 9){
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
                        charset : 'alphabetic',
                        capitalization : "uppercase"
                    })
                    code_success = code_random + code_temp;
                    callback(null,code_success,null);
                    return;
                }

                var code_random = randomstring.generate({
                    length: 4,
                    charset : 'alphabetic',
                    capitalization : "uppercase"
                })

                code_success = code_random + "00001";
                callback(null,code_success,null);
                return;
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    ConfrimWithHis : function (patient_id,services,callback) {
        logModel.funcName = "ConfrimWithHis";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ConfrimWithHis!!!",logObj);
        try{
            var listObj = services.map(function (id) {
                return ObjectId(id)
            })
            var condition = {
                patient :patient_id.toString(),
                services : {
                    $elemMatch : { _id : { $in :  listObj }  }
                }
            }
            Helper.ConsoleLog(condition);
            ParaclinicalModel.FindByOption(condition,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if (result.length == 0 ){
                    callback(null,null,Error.GetError("SV001","Service are invalid."));
                    return;
                }

                ParaclinicalModel.UpdateByOption(condition,{ status : 5 },function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    callback(null,result);
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateStatusPasByListServiceID : function (listService,callback) {
        logModel.funcName = "UpdateStatusByServiceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateStatusByServiceID!!!",logObj);
        try{
            // Status
            var listSchedule = []; // status_pac : 1
            var listInProgess = []; // status_pac : 2
            var listSuspended = []; // status_pac : 3
            var listCompleted =[]; // status_pac : 4
            var listDisconnected = []; // status_pac : 5
            var listServiceID  = [];
            for(var i =0;i < listService.length; i++){
                if (listService[i] && listService[i].status && listService[i].id){
                    listService[i].id = new ObjectId(listService[i].id)
                    Helper.ConsoleLog(listService[i]);
                    switch (listService[i].status){
                        case 1:
                            listSchedule.push(listService[i].id)
                            break;
                        case 2:
                            listInProgess.push(listService[i].id)
                            break;
                        case 3:
                            listSuspended.push(listService[i].id)
                            break;
                        case 4:
                            listCompleted.push(listService[i].id)
                            break;
                        case 5:
                            listDisconnected.push(listService[i].id)
                            break;
                    }

                    listServiceID.push(listService[i].id);
                }
            }

            Helper.ConsoleLog("listSchedule")
            Helper.ConsoleLog(listSchedule)
            Helper.ConsoleLog("listInProgess")
            Helper.ConsoleLog(listInProgess)
            Helper.ConsoleLog("listSuspended")
            Helper.ConsoleLog(listSuspended)
            Helper.ConsoleLog("listCompleted")
            Helper.ConsoleLog(listCompleted)
            Helper.ConsoleLog("listDisconnected")
            Helper.ConsoleLog(listDisconnected)


            //Update List Schedure
            ParaclinicalModel.UpdateByOption({'services._id' : {$in : listSchedule} },{ "services.$.status_pac" : 1 },function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                // Update List In Progess
                ParaclinicalModel.UpdateByOption({'services._id' : {$in : listInProgess} },{ "services.$.status_pac" : 2 },function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    // Update List  Suspended
                    ParaclinicalModel.UpdateByOption({'services._id' : {$in : listSuspended} },{ "services.$.status_pac" : 3 },function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        // Update list Completed
                        ParaclinicalModel.UpdateByOption({'services._id' : {$in : listCompleted} },{ "services.$.status_pac" : 4 },function (err,result) {
                            if(err){
                                callback(err);
                                return;
                            }

                            // Update list lDisconnected
                            ParaclinicalModel.UpdateByOption({'services._id' : {$in : listDisconnected} },{ "services.$.status_pac" : 5 },function (err,result) {
                                if(err){
                                    callback(err);
                                    return;
                                }

                                Helper.ConsoleLog(result);

                                ParaclinicalModel.FindByOption({'services._id' : {$in : listServiceID} },function (err,result) {
                                    if(err){
                                        callback(err);
                                        return
                                    }

                                    if(result.lenght ==0){
                                        callback(null,null,Error.GetError("PR001","Paraclinical is not existed."));
                                        return;
                                    }

                                    var services = []
                                    for(var i =0; i < result.length;i++){
                                        if(result[i].services && result[i].services.length >0 ){
                                            var ObjService = {
                                                _id : result[i].services[0]._id,
                                                status_pac  :  result[i].services[0].status_pac,
                                                paraclinical_id  : result[i]._id,
                                                doctor : result[i].doctor,
                                                patient : result[i].patient
                                            }
                                            services.push(ObjService)
                                        }
                                    }

                                    callback(null,services);
                                })
                            })
                        })
                    })
                })
            })



        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    GetResultParaclinicalFromPac : function (arrServiceID,callback,idTest) {
        logModel.funcName = "GetResultParaclinicalFromPac";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetResultParaclinicalFromPac!!!",logObj);
        try{
            var url = pac_server.url
            var path = "/api/getOrderInfo?"
            var key =  pac_server.key
            var secret =  pac_server.secret
            var full_url = url + path + "key=" +key +"&" +"secret="+secret
            for(var i=0; i < arrServiceID.length; i++){
                full_url += "&ids=" + arrServiceID[i]._id;
            }

            Helper.ConsoleLog(full_url);
            request(full_url,function (err,res,body) {
                if(err){
                    callback(err);
                    Helper.ConsoleLog(err);
                    return;
                }

                var result = JSON.parse(body)
                //Helper.ConsoleLog(result);
                if(!result || !result.data){
                    callback("Fail request pac");
                    Helper.ConsoleLog("Fail request pac")
                    return;
                }

                if(result.status != "OK" ){
                    callback(result.message);
                    Helper.ConsoleLog(result.message)
                    return;
                }

                for(var i =0 ; i < result.data.length;i++){
                    var clsFromPac = result.data[i];
                    // test
                    if (idTest[i] && arrServiceID[i]){
                        clsFromPac.mobileId = idTest[i]._id;
                        for (var j = 0; j < arrServiceID.length ;j++){
                            if (clsFromPac.mobileId == arrServiceID[j]._id){
                                if (clsFromPac.risData){
                                    if(clsFromPac.risData.reportUrl){
                                        var currentTime = Helper.GetCurrentDate().getTime()
                                        clsFromPac.risData.reportUrl = {
                                            url  : clsFromPac.risData.reportUrl,
                                            id : currentTime,
                                            url_mobile : "paraclinical/pac/result/report/" +currentTime
                                        }
                                    }

                                    if(clsFromPac.risData.images){
                                        var imageList = []
                                        for (var k =0; k < clsFromPac.risData.images.length;k++){
                                            var currentTime = Helper.GetCurrentDate().getTime()
                                            var imageObj = {
                                                url : clsFromPac.risData.images[k],
                                                id : currentTime,
                                                url_mobile : "paraclinical/pac/result/url/"+currentTime
                                            }
                                            imageList.push(imageObj)
                                        }
                                        clsFromPac.risData.images = imageList;
                                    }
                                }

                                if (clsFromPac.labData){
                                    Helper.ConsoleLog("LAb")
                                    if(clsFromPac.labData.reportUrl){
                                        var currentTime = Helper.GetCurrentDate().getTime()
                                        clsFromPac.labData.reportUrl = {
                                            url  : clsFromPac.labData.reportUrl,
                                            id : currentTime,
                                            url_mobile : "paraclinical/pac/result/report/" + currentTime
                                        }
                                    }

                                }

                                if (arrServiceID[j]){
                                    ParaclinicalService.UpdateResultAndSendNoti(arrServiceID[j],clsFromPac,function (err,result) {
                                        if(err){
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

                    callback(null,{});
                }

            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    ReturnURLImagePAC : function (id,callback) {
        logModel.funcName = "ReturnURLReportPAC";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReturnURLReportPAC!!!",logObj);
        try{
            ParaclinicalModel.FindByIDURL(id,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length == 0){
                    callback(null,null,Error.GetError("IM001","URL is not existed"))
                    return;
                }

                var imageObj = {}

                for(var i =0;i < result[0].services[0].pac_result.risData.images.length;i++){
                    if(result[0].services[0].pac_result.risData.images[i].id == id){
                        imageObj = result[0].services[0].pac_result.risData.images[i];
                        break;
                    }
                }

                var dataResult;
                TokenSecurity.JavaCrypto( pac_server.secret , result[0].services[0]._id,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    var url = pac_server.url + imageObj.url + "?key=" + pac_server.key
                        + "&token=" +result.token;
                    Helper.ConsoleLog(url);
                    dataResult = {
                        url : url
                    }
                    callback(null,dataResult);
                })

            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    ReturnURLReportPAC : function (id,callback) {
        logModel.funcName = "ReturnURLReportPAC";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReturnURLReportPAC!!!",logObj);
        try{
            ParaclinicalModel.FindReportPACByID(id,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length == 0){
                    callback(null,null,Error.GetError("RP001","URL Report is not existed"))
                    return;
                }

                if (result[0].services[0].pac_result.risData){
                    var report_path = result[0].services[0].pac_result.risData.reportUrl.url
                    var paraclinicalInfo = result[0]
                    TokenSecurity.JavaCrypto( pac_server.secret , result[0].services[0]._id,function (err,result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        var dataResult;
                        var url = pac_server.url +  report_path + "?key=" + pac_server.key + "&secret=" + pac_server.secret
                            + "&token=" + result.token;
                        Helper.ConsoleLog(url);
                        dataResult = {
                            url : url
                        }

                        callback(null,dataResult);
                    })
                }else{
                    var report_path = result[0].services[0].pac_result.labData.reportUrl.url
                    var paraclinicalInfo = result[0]
                    TokenSecurity.JavaCrypto( pac_server.secret , result[0].services[0]._id,function (err,result) {
                        if (err) {
                            callback(err);
                            return;
                        }

                        var dataResult;
                        var url = pac_server.url +  report_path + "?key=" + pac_server.key + "&secret=" + pac_server.secret
                            + "&token=" + result.token;
                        Helper.ConsoleLog(url);
                        dataResult = {
                            url : url
                        }

                        callback(null,dataResult);
                    })
                }



            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    UpdateResultAndSendNoti : function (param,Pac_result,callback) {
        logModel.funcName = "GetResultParaclinicalFromPac";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetResultParaclinicalFromPac!!!",logObj);
        try{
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
                'services._id' : param._id
            }
            var updateInfo = {
                'services.$.pac_result' : Pac_result,
                'status' : 5
            }

            ParaclinicalModel.UpdateByOption(condition,updateInfo,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                callback(result);
                Helper.ConsoleLog(result);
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
                dataNoti.extra = { paraclinical : { id : param.paraclinical_id } }
                Helper.ConsoleLog(JSON.stringify(dataNoti));
                FirebaseService.SendNotiByUserID(param.doctor._id,dataNoti,function (err,result) {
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
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    RegisterServiceToHis : function (paraclinical_id,callback) {
        logModel.funcName = "RegisterServiceToHis";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call RegisterServiceToHis!!!",logObj);
        try{
                ParaclinicalModel.FindOneByID(paraclinical_id,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    if(result.length ==0){
                        callback(null,null,Error.GetError("PR001","Paraclinical is not existed."));
                        return;
                    }

                    var paraclinicalInfo = result[0];

                    if(paraclinicalInfo.status != 2){
                        callback(null,null,Error.GetError("PR004","You must pay before resgister his."));
                        return;
                    }
                    var requestHis = {
                        request_code : "HIS-" + Helper.GetCurrentDate().getTime(),
                        type : 1
                    }
                    Helper.ConsoleLog("RequestOtherSystemModel - Create")
                    RequestOtherSystemModel.Create(requestHis,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        var requestInfo = result;
                        paraclinicalInfo.patient.his_info = [{ his_id : 222639 }]
                        Helper.ConsoleLog(paraclinicalInfo.patient)
                        if(!paraclinicalInfo.patient.his_info || paraclinicalInfo.patient.his_info.length == 0){
                            // Register patient with his
                            Helper.ConsoleLog("Register patient with his");
                        }else{
                            var registerServiceWithHis = {
                                doctor_code : "",
                                appointment_date : paraclinicalInfo.appointment_date,
                                services : [
                                    {
                                        droh_appointment_item_id : paraclinicalInfo._id,
                                        droh_bill_code : paraclinicalInfo.services[0]._id,
                                        service_code :  paraclinicalInfo.services[0].code,
                                        price : paraclinicalInfo.total,
                                        paid : 1
                                    }
                                ],
                                request_id  : requestInfo.request_code,
                                request_date : requestInfo.created_time

                            }

                            var header = {
                                'X-OH-TOKEN' : "WcNKg2TVBEt9URAot856lCBUw9xzZVLgv"
                            }


                            var url = "https://dev-api.hongduchospital.vn"
                            var his_id = 222639
                            var path = "/patients/" + his_id + "/services"
                            url += path;
                            Helper.ConsoleLog(url)
                            callback(null ,registerServiceWithHis)
                            request({
                                url:url,
                                method : "POST",
                                body : JSON.stringify(registerServiceWithHis),
                                rejectUnhauthorized : false,
                                headers : header,
                                auth : {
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

                                ParaclinicalModel.UpdateByID(paraclinicalInfo._id,{ status :4,his_ticket_item_id : resultService.data.his_ticket_item_id },function (err,result) {
                                    if(err){
                                        callback(err);
                                        return;
                                    }

                                    var his_ticket_item_id =  resultService.data.his_ticket_item_id
                                    RequestOtherSystemModel.UpdateByID(requestInfo._id,{ status : 2 },function (err,result) {
                                        if(err){
                                            callback(err);
                                            return;
                                        }

                                        callback(null , { his_ticket_item_id : his_ticket_item_id  })

                                    })
                                })

                            });
                        }
                    })
                })

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    }
}

module.exports = ParaclinicalService;