/**
 * Created by Admin on 4/23/2017.
 */
var formatCurrency = require('format-currency') 
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var Transaction = require("../helper/transaction");
var PushNotification = require('../helper/push_notification');
var prescriptionModel = require('../models/prescription');
var roomModel = require('../models/room-list');
var callHistoryModel = require('../models/call_history');
var firebaseModel = require('../models/firebase_token');
var userModel = require('../models/user');
var AccountModel = require("../models/account");
var FirebaseModel = require("../models/firebase_token");
var InvoiceModel = require("../models/invoice");
// Service 
var PrescriptionService = require("../service/prescription")
var OtherLog = require('../helper/log_other')
var nconf = require("nconf");
// Contants 
var Contants = require('../contants');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var drug_version = 1
if (nconf.get("drug_version")){
    drug_version = nconf.get("drug_version");
}
var drugModel = null ;
if (drug_version == 2){
    var drugModel  = require("../models/drug").DrugV2;
}else{
    var drugModel  = require("../models/drug").Drug;
}
var accountModel = require('../models/account');
// Service
var DeliveryInfoServie = require('../service/delivery_info');
var PrescriptionService = require('../service/prescription');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "prescription",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var PrescriptionController =  {
    GetAll : function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Prescription Controller", req.headers, req.body);
        try{
            var page = req.query.page;
            var patient = req.query.patient;
            var doctor = req.query.doctor;
            var options = {};
            if (page){
                options.page = page;
            }

            if(patient){
                options.patient = patient;
            }

            if(doctor){
                options.doctor = doctor;
            }
            prescriptionModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Prescription Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            prescriptionModel.FindOneByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    DeleteByID : function (req,res) {
        logController.funcName = "DeleteByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DeleteByID!!!",logObj);
        Helper.ConsoleLog("DeleteByID - Prescription Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"))
                return;
            }

            prescriptionModel.DeleteByID(id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }

    },
    Create : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Prescription Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var prescription = body.one_health_msg.prescription;
            //Valid prescription
            var valid = Validator.ValidPrescriptionCreate(prescription);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }
            //Check id doctor
            userModel.GetOneByID(prescription.doctor.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U020","doctor is not existed"));
                    return;
                }

                var doctor = result[0];
                logger.info(JSON.stringify(doctor),logObj);
               // var data = new Object();
                // Check id patient
                userModel.GetOneByID(prescription.patient.id,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U023","patient is not exsited"));
                        return;
                    }
                    // Check Account
                    accountModel.FindOneByUserID(prescription.patient.id,function (err,result) {
                        if (err) {
                            Helper.ConsoleLog(err);
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A007", "Patient have not account."));
                            return;
                        }

                        var patientAccount = result[0];
                        accountModel.FindOneByUserID(doctor._id,function (err,result) {
                            if(err){
                                Helper.ConsoleLog(err);
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if(result.length ==0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("A006","doctor have not account"));
                                return;
                            }
                            var doctorAccount = result[0];

                            //Check valid drug
                            var drugsCount = prescription.prescription.length;
                            var listDrug = [];
                            for (var i =0; i < prescription.prescription.length;i++){
                                if (prescription.prescription[i].drug){
                                    listDrug.push(prescription.prescription[i].drug);
                                }
                            }

                            if (drugsCount != listDrug.length){
                                Helper.ConsoleLog("drugsCount difference" );
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            drugModel.FindByListDrug(listDrug,function (err,result) {
                                if (err){
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                Helper.ConsoleLog("Drug count : %s",drugsCount);
                                Helper.ConsoleLog("result lenght %s",result.length)
                                // reparse to clear RowDataPacket
                                result = JSON.parse(JSON.stringify(result));
                                var total = 0
                                for (var i =0; i < prescription.prescription.length;i++){
                                    if (prescription.prescription[i].drug ){
                                        for (var j=0;j < result.length;j++){
                                            if (result[j].drug_material_id == prescription.prescription[i].drug){
                                                prescription.prescription[i].drug =  result[j];
                                                //Helper.ConsoleLog( prescription.prescription[i].drug  )
                                                total += result[j].price * prescription.prescription[i].total_quantity;
                                                result.splice(j,1);
                                                break;
                                            }
                                        }
                                    }
                                }

                                if (prescription.type == 1){
                                    var call_condition = {
                                        room : prescription.room
                                    }
                                    callHistoryModel.FindByOption(call_condition,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }

                                        if (result.length == 0){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("C001","Call History invalid"));
                                            return;
                                        }

                                        Helper.ConsoleLog(prescription.prescription)

                                        var new_prescription = {
                                            doctor : prescription.doctor.id,
                                            patient : prescription.patient.id,
                                            diagnose : prescription.diagnose,
                                            summary_note : prescription.summary_note,
                                            status : 1,
                                            created_time : Helper.GetCurrentDate(),
                                            modified_time : Helper.GetCurrentDate(),
                                            prescription : prescription.prescription,
                                            call_history : result[0]._id
                                        }

                                        if (prescription.icd10){
                                            new_prescription.icd10 = prescription.icd10;
                                        }

                                        /* status prescription
                                         1 : doctor complete patient,
                                         2 patient confirm not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                                        // auto update status to 2 -- because wait user trai nghiem
                                        new_prescription.status = 2
                                        new_prescription.total =  total;
                                        var delivery_fee = 0;
                                        if (cash_info.delivery){
                                            delivery_fee = cash_info.delivery;
                                            new_prescription.delivery_fee = delivery_fee;
                                        }
                                        var total_credit = Math.round(total/cash_info.money_per_credit) +delivery_fee;
                                        new_prescription.total_credit = total_credit;
                                        new_prescription.money_per_credit = cash_info.money_per_credit;
                                        new_prescription.delivery_fee = delivery_fee;

                                        PrescriptionService.Create(new_prescription,function (err,result) {
                                        //prescriptionModel.Create(new_prescription,function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }
                                            var newPrescription = JSON.parse(JSON.stringify(result));
                                            Helper.ResponseFormat(res,true,result);

                                            //Send noti
                                            firebaseModel.FindOneByUser(newPrescription.patient,function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return;
                                                }

                                                if(result.length == 0){
                                                    Helper.ConsoleLog("User can not have token");
                                                    logger.error("User can not have token",logObj);
                                                    return;
                                                }

                                                var tokenInfo = result[0];
                                                var data = {
                                                    title : "Bạn có toa thuốc mới.",
                                                    body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                }
                                                if (notification_message){
                                                    if (notification_message.new_prescription){
                                                        var newPrescriptionNoti = notification_message.new_prescription
                                                        data.title = newPrescriptionNoti.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                        data.body = newPrescriptionNoti.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                    }
                                                }

                                                data.type = 5 // prescription
                                                data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                data.os = result[0].os;
                                                Helper.ConsoleLog(JSON.stringify(data));
                                                PushNotification.SendNotification(data,tokenInfo.token,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog(err);
                                                        logger.error(err,logObj);
                                                        return;
                                                    }

                                                    Helper.ConsoleLog(result);
                                                })
                                            })
                                        })
                                    })
                                }else if (prescription.type == 2 ){
                                    roomModel.FindRoomByRoomNum(prescription.room,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }

                                        if (result.length == 0){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("R003","Room invalid"));
                                            return;
                                        }

                                        var roomInfo = result[0];
                                        if (!roomInfo.from || !roomInfo.from._id || !roomInfo.to || !roomInfo.to._id){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }


                                        var new_prescription = {
                                            doctor : prescription.doctor.id,
                                            patient : prescription.patient.id,
                                            diagnose : prescription.diagnose,
                                            summary_note : prescription.summary_note,
                                            status : 1,
                                            created_time : Helper.GetCurrentDate(),
                                            modified_time : Helper.GetCurrentDate(),
                                            prescription : prescription.prescription,
                                            room  : roomInfo._id
                                        }

                                        if (prescription.icd10){
                                            new_prescription.icd10 = prescription.icd10;
                                        }

                                        /* status prescription
                                         1 : doctor complete patient,
                                         2 patient complete not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                                        // auto update status to 2 -- because wait user trai nghiem
                                        new_prescription.status = 2
                                        new_prescription.total =  total;
                                        var delivery_fee = 0;
                                        if (cash_info.delivery){
                                            delivery_fee = cash_info.delivery;
                                            new_prescription.delivery_fee = delivery_fee;
                                        }
                                        var total_credit = Math.round(total/cash_info.money_per_credit) +delivery_fee;
                                        new_prescription.total_credit = total_credit;
                                        new_prescription.money_per_credit = cash_info.money_per_credit;

                                        PrescriptionService.Create(new_prescription,function (err,result) {
                                        //prescriptionModel.Create(new_prescription,function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }
                                            var newPrescription = result;
                                            Helper.ResponseFormat(res,true,result);
                                            firebaseModel.FindOneByUser(newPrescription.patient,function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return;
                                                }

                                                if(result.length == 0){
                                                    Helper.ConsoleLog("User can not have token");
                                                    logger.error("User can not have token",logObj);
                                                    return;
                                                }


                                                var tokenInfo = result[0];
                                                var data = {
                                                    title : "Bạn có toa thuốc mới.",
                                                    body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                }
                                                if (notification_message){
                                                     if (notification_message.new_prescription){
                                                        var newPrescriptionNoti = notification_message.new_prescription
                                                        data.title = newPrescriptionNoti.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                        data.body = newPrescriptionNoti.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                     }
                                                }

                                                data.type = 5 // prescription
                                                data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                data.os = result[0].os;
                                                Helper.ConsoleLog(JSON.stringify(data));
                                                PushNotification.SendNotification(data,tokenInfo.token,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog(err);
                                                        logger.error(err,logObj);
                                                        return;
                                                    }

                                                    Helper.ConsoleLog(result);
                                                })
                                                /*var data = {
                                                    title : "Bạn có toa thuốc mới.",
                                                    body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                }
                                                if (notification_message){
                                                    if (notification_message.new_prescription){
                                                        data = notification_message.new_prescription
                                                        data.title = data.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                        data.body = data.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                    }

                                                }

                                                data.type = 5 // prescription
                                                data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                data.os = result[0].os;
                                                Helper.ConsoleLog(JSON.stringify(data));
                                                PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog(err);
                                                        logger.error(err,logObj);
                                                        return;
                                                    }

                                                    Helper.ConsoleLog(result);
                                                })*/
                                            })
                                        })
                                    })
                                }else {
                                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                                    return;
                                }
                            })
                        })
                    })
                })
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    UpdateByID : function (req,res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!",logObj);
        Helper.ConsoleLog("UpdateByID - Prescription Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            var body = Helper.RequestFormatBody(req);
            var prescription = body.one_health_msg.prescription;
            if(!Validator.isMongoID(id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            var valid = Validator.ValidPrescriptionEdit(prescription);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            //Check id doctor
            userModel.GetOneByID(prescription.doctor.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U020","doctor is not existed"));
                    return;
                }

                // Check id patient
                userModel.GetOneByID(prescription.patient.id,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U023","patient is not exsited"));
                        return;
                    }
                    //Check valid drug
                    var drugsCount = prescription.prescription.length;
                    var listDrug = [];
                    for (var i =0; i < prescription.prescription.length;i++){
                        if (prescription.prescription[i].drug){
                            listDrug.push(prescription.prescription[i].drug);
                        }
                    }

                    if (drugsCount != listDrug.length){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    drugModel.FindByListDrug(listDrug,function (err,result) {
                        if (err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        if (drugsCount != result.length){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }
                        // reparse to clear RowDataPacket
                        result = JSON.parse(JSON.stringify(result));
                        for (var i =0; i < prescription.prescription.length;i++){
                            if (prescription.prescription[i].drug ){
                                for (var j=0;j < result.length;j++){
                                    if (result[j].drug_material_id == prescription.prescription[i].drug){
                                        prescription.prescription[i].drug =  result[j];
                                        //Helper.ConsoleLog( prescription.prescription[i].drug  )
                                        result.splice(j,1);
                                        break;
                                    }
                                }
                            }
                        }

                        var new_prescription = {
                            doctor : prescription.doctor.id,
                            patient : prescription.patient.id,
                            diagnose : prescription.diagnose,
                            summary_note : prescription.summary_note,
                            status : 1,
                            modified_time : Helper.GetCurrentDate(),
                            prescription : prescription.prescription
                        }

                        if (prescription.type && Validator.isNumber(prescription.type)){
                            new_prescription.type = prescription.type;
                        }

                        prescriptionModel.UpdateByID(id,new_prescription,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res,true,result);
                        })
                    })
                })
            })
        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    ChangeStatus  : function (req,res) {
        logController.funcName = "ChangeStatus";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ChangeStatus!!!",logObj);
        Helper.ConsoleLog("ChangeStatus - Prescription Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            /* status prescription
            1 : doctor complete patient,
            2 patient receive,
            3 confirm and pay delivery by credit.
            4 pay after delivery
            5 have order deliveri id
            6 complete
            7 pharmacy cancel
            */
            var confrim_info = body.one_health_msg.confrim_info;
            var delivery_info = body.one_health_msg.delivery_info;
            //Valid confirm_info;
            var valid = Validator.ValidConFirmPatient(confrim_info);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }
            // Check Prescription

            prescriptionModel.FindOneByID(confrim_info.prescription.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("P001","Prescription is not existed"));
                    return
                }

                if (result[0].patient._id != confrim_info.patient.id){
                    Helper.ResponseFormat(res,false,{},Error.GetError("P002","Patient of prescription invalid"));
                    return
                }

                var prescriptionInfo = result[0];
                if (confrim_info.status == prescriptionInfo.status){
                    Helper.ResponseFormat(res,false,{},Error.GetError("P004","Status invalid"));
                    return
                }
                var total_delivery = prescriptionInfo.total_credit + cash_info.delivery;
                // Update status prescription
                var updateStatus = {
                    status : confrim_info.status // confrim
                }

                accountModel.FindOneByUserID(result[0].patient._id ,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }


                    if (result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("A007","Patient have not account."));
                        return;
                    }

                    var accountPatient = result[0];

                  /*  if(accountPatient.balance < cash_info.prescriontion_cash.cash_out){
                        Helper.ResponseFormat(res,false,{},Error.GetError("A005","Account balance not enought to pay for service please cash in credit."));
                        return;
                    }*/

                    //set prescription cash = 0
                    var prescription_cash = cash_info.prescriontion_cash.cash_out;
                    prescription_cash = 0;
                    if(confrim_info.status == 3 && accountPatient.balance < ( + total_delivery) ){
                        Helper.ResponseFormat(res,false,{},Error.GetError("A005","Account balance not enought to pay for service please cash in credit."));
                        return
                    }

                    accountModel.FindOneByUserID(prescriptionInfo.doctor._id,function (err,result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A006", "Doctor have not account."));
                            return;
                        }

                        var doctorAccount = result[0];
                        if (confrim_info.status == 2) {
                            //cash out type = 3 prescription
                            // Create order check promotion 
                            var invoiceObj = {
                                user : prescriptionInfo.patient._id,
                                orderType : "presctiption",
                                prescription : prescriptionInfo._id,
                                originCredit : cash_info.prescriontion_cash.cash_out,
                                originMoney : prescriptionInfo.total,
                                totalCredit : cash_info.prescriontion_cash.cash_out,
                            }

                            InvoiceModel.Create(invoiceObj,function(err,result){
                                if(err){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    console.log(err);
                                    return;
                                }

                                var cash_out = {
                                    cash: {
                                        invoice: result._id
                                    },
                                    value: result.totalCredit
                                }

                                Transaction.CashWithOrder(accountPatient._id,cash_out,"out",1,"PRE-OUT",function(err,result) {

                                })
                                /*var cash_out = {
                                    cash: {
                                        type: 3,
                                        prescription: prescriptionInfo._id
                                    },
                                    value: cash_info.prescriontion_cash.cash_out
                                }

                                
    
                                var tran_id = (new Date).getTime();
                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id,cash_out,"out",1,"PRE-OUT",function(err,result) {
                                //Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                    if (err) {
                                        Helper.ConsoleLog("Cash Out fail !!!");
                                        Helper.ConsoleLog(err);
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }
    
                                    Helper.ConsoleLog(result);
                                    if (!result) {
                                        Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                        Helper.ConsoleLog("Cash Out fail please check data !!!");
                                        return;
                                    }
    
                                    Helper.ConsoleLog("Cash Out success !!!");
                                    // Create prescription success then Cash in for doctor
                                    //cash type = 3 prescription
                                    var cash_in = {
                                        cash: {
                                            type: 4,
                                            prescription: prescriptionInfo._id
                                        },
                                        value: cash_info.prescriontion_cash.cash_in
                                    }
    
                                    Transaction.CashInOutAutoGenTransactionID(doctorAccount._id,cash_in,"out",1,"PRE-IN",function(err,result) {
                                    //Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                        if (err) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            Helper.ConsoleLog("Cash In fail !!!");
                                            Helper.ConsoleLog(err);
                                            return;
                                        }
    
                                        Helper.ConsoleLog(result);
                                        if (!result) {
                                            Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                            Helper.ConsoleLog("Cash In fail please check data !!!");
                                            return;
                                        }
    
                                        Helper.ConsoleLog("Cash In success !!!");
                                        Helper.ConsoleLog(confrim_info.prescription.id);
                                        prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                                            if (err) {
                                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                return;
                                            }
    
                                            Helper.ConsoleLog(result.nModified)
                                            if (!result.nModified || result.nModified == 0) {
                                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                return;
                                            }
    
                                            Helper.ResponseFormat(res, true, result);
                                        });
    
                                        // Send Noti to patient
                                        firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function (err, result) {
                                            if (err) {
                                                Helper.ConsoleLog(err);
                                                logger.error(err, logObj);
                                                return;
                                            }
    
                                            if (result.length == 0) {
                                                Helper.ConsoleLog("User can not have token");
                                                logger.error("User can not have token", logObj);
                                                return;
                                            }
                                            Helper.ConsoleLog(doctor.last_name)
                                            var data = {
                                                title: "Tài khoản của bạn vừa đươc cộng điểm",
                                                body: "Tài khoản của bạn vừa đươc cộng " + cash_info.prescriontion_cash.cash_in + " credit."
                                            }
    
    
                                            if (notification_message) {
                                                if (notification_message.doctor_cash_in_prescription) {
                                                    var doctorCashInPrescription = notification_message.doctor_cash_in_prescription
                                                    data.title = doctorCashInPrescription.title
                                                    data.body = doctorCashInPrescription.body.replace("@value@", cash_info.prescriontion_cash.cash_in)
                                                }
    
                                            }
                                            data.type = 12 // Cash in prescription
                                            data.extra = {prescription: {id: prescriptionInfo._id}}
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
    
                                })*/
                            })



                           
                        }else if(confrim_info.status == 3){
                            //cash out type = 3 prescription
                            /*var cash_out = {
                                cash: {
                                    type: 3,
                                    prescription: prescriptionInfo._id
                                },
                                value: cash_info.prescriontion_cash.cash_out
                            }

                            var tran_id = (new Date).getTime();
                            Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("Cash Out fail !!!");
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                if (!result) {
                                    Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                    Helper.ConsoleLog("Cash Out fail please check data !!!");
                                    return;
                                }

                                Helper.ConsoleLog("Cash Out success !!!");
                                // Cash out prescription delivery with credit
                                */
                            if(delivery_info){
                                delivery_info.prescription = {
                                    id : prescriptionInfo._id
                                }
                            }
                            var validDeliveryInfo = Validator.ValidCreateDeliveryInfo(delivery_info);
                            if(!validDeliveryInfo.status){
                                Helper.ResponseFormat(res,false,{},validDeliveryInfo.error);
                                return;
                            }

                            DeliveryInfoServie.Create(delivery_info,function (err,result,app_err) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                if (app_err) {
                                    Helper.ResponseFormat(res, false, {}, app_err);
                                    return;
                                }

                                var delivery_info = result;
                                var cash_out_delivery = {
                                    cash: {
                                        type: 4,
                                        prescription: prescriptionInfo._id,
                                        delivery_fee : cash_info.delivery,
                                    },
                                    value: total_delivery
                                }

                                var tran_id = (new Date).getTime();
                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id,cash_out_delivery,"out",1,"PRE-OUT",function(err,result) {
                                //Transaction.CashInOut(accountPatient._id, cash_out_delivery, "out", tran_id, 1, function (err, result) {
                                    if (err) {
                                        Helper.ConsoleLog("Cash Out fail !!!");
                                        Helper.ConsoleLog(err);
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    Helper.ConsoleLog(result);
                                    if (!result) {
                                        Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                        Helper.ConsoleLog("Cash Out fail please check data !!!");
                                        return;
                                    }

                                    //cash type = 3 prescription
                                    /*var cash_in = {
                                     cash: {
                                     type: 4,
                                     prescription: prescriptionInfo._id
                                     },
                                     value: cash_info.prescriontion_cash.cash_in
                                     }

                                     var tran_id = (new Date).getTime();
                                     Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                     if (err) {
                                     Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                     Helper.ConsoleLog("Cash In fail !!!");
                                     Helper.ConsoleLog(err);
                                     return;
                                     }

                                     Helper.ConsoleLog(result);
                                     if (!result) {
                                     Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                     Helper.ConsoleLog("Cash In fail please check data !!!");
                                     return;
                                     }

                                     Helper.ConsoleLog("Cash In success !!!");
                                     */
                                    updateStatus.payment_type = 1;
                                    prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                                        if (err) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        if (!result.nModified || result.nModified == 0) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        var data = {
                                            prescription : {
                                                id : confrim_info.prescription.id
                                            },
                                            delivery_info : {
                                                id : delivery_info._id
                                            }
                                        }
                                        
                                        PrescriptionService.PostToHis(data,function (err,result) {
                                            if(err){
                                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                return;
                                            }

                                            Helper.ResponseFormat(res, true, result);
                                        })


                                    });

                                    // Send Noti to patient
                                    firebaseModel.FindOneByUser(prescriptionInfo.patient._id, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            logger.error(err, logObj);
                                            return;
                                        }

                                        if (result.length == 0) {
                                            Helper.ConsoleLog("User can not have token");
                                            logger.error("User can not have token", logObj);
                                            return;
                                        }

                                        var data = {
                                            title: "Thanh toán toa thuốc",
                                            body: "Bạn vừa thanh toán thành công toa thuốc " + total_delivery + " credit."
                                        }


                                        if (notification_message.prescription_pay) {
                                            var dataConfig = notification_message.prescription_pay
                                            data.title = dataConfig.title
                                            data.body = dataConfig.body.replace("@value@", total_delivery)
                                        }

                                        data.type = 13 // Cash out prescription pay credit and delivery
                                        data.extra = {prescription: {id: prescriptionInfo._id}}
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


                                Helper.ConsoleLog("Cash out delivery success");
                                //})

                            })



                                // Create prescription success then Cash in for doctor

                         //   })
                        }else if(confrim_info.status == 4){
                            var prescriptionUpdateResult = result;
                            if(delivery_info){
                                delivery_info.prescription = {
                                    id : prescriptionInfo._id
                                }
                            }
                            var validDeliveryInfo = Validator.ValidCreateDeliveryInfo(delivery_info);
                            if(!validDeliveryInfo.status){
                                Helper.ResponseFormat(res,false,{},validDeliveryInfo.error);
                                return;
                            }
                            DeliveryInfoServie.Create(delivery_info,function (err,result,app_err) {
                                if(err){
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                if(app_err){
                                    Helper.ResponseFormat(res,false,{},app_err);
                                    return;
                                }

                                var delivery_info = result;

                                //cash out type = 3 prescription
                                /*var cash_out = {
                                 cash: {
                                 type: 3,
                                 prescription: prescriptionInfo._id
                                 },
                                 value: cash_info.prescriontion_cash.cash_out
                                 }

                                 var tran_id = (new Date).getTime();
                                 Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                 if (err) {
                                 Helper.ConsoleLog("Cash Out fail !!!");
                                 Helper.ConsoleLog(err);
                                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                 return;
                                 }

                                 Helper.ConsoleLog(result);
                                 if (!result) {
                                 Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                 Helper.ConsoleLog("Cash Out fail please check data !!!");
                                 return;
                                 }

                                 Helper.ConsoleLog("Cash Out success !!!");
                                 // Create prescription success then Cash in for doctor
                                 //cash type = 3 prescription
                                 var cash_in = {
                                 cash: {
                                 type: 4,
                                 prescription: prescriptionInfo._id
                                 },
                                 value: cash_info.prescriontion_cash.cash_in
                                 }

                                 var tran_id = (new Date).getTime();
                                 Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                 if (err) {
                                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                 Helper.ConsoleLog("Cash In fail !!!");
                                 Helper.ConsoleLog(err);
                                 return;
                                 }

                                 Helper.ConsoleLog(result);
                                 if (!result) {
                                 Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                 Helper.ConsoleLog("Cash In fail please check data !!!");
                                 return;
                                 }

                                 Helper.ConsoleLog("Cash In success !!!");
                                 */
                                updateStatus.payment_type = 2;
                                prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    if (!result.nModified || result.nModified == 0) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    var data = {
                                        prescription : {
                                            id : confrim_info.prescription.id
                                        },
                                        delivery_info : {
                                            id : delivery_info._id
                                        }
                                    }
                                    PrescriptionService.PostToHis(data,function (err,result) {
                                        if(err){
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        Helper.ResponseFormat(res, true, result);
                                    })

                                });

                                // Send Noti to doctor
                                /*firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function (err, result) {
                                 if (err) {
                                 Helper.ConsoleLog(err);
                                 logger.error(err, logObj);
                                 return;
                                 }

                                 if (result.length == 0) {
                                 Helper.ConsoleLog("User can not have token");
                                 logger.error("User can not have token", logObj);
                                 return;
                                 }
                                 Helper.ConsoleLog(doctor.last_name)
                                 var data = {
                                 title: "Tài khoản của bạn vừa đươc cộng điểm",
                                 body: "Tài khoản của bạn vừa đươc cộng " + cash_info.prescriontion_cash.cash_in + " credit."
                                 }


                                 if (nconf.get('notification_message')) {
                                 var notification_message = nconf.get('notification_message')
                                 if (notification_message.doctor_cash_in_prescription) {
                                 data = notification_message.doctor_cash_in_prescription
                                 data.title = data.title
                                 data.body = data.body.replace("@value@", cash_info.prescriontion_cash.cash_in)
                                 }

                                 }
                                 data.type = 12 // Cash in prescription
                                 data.extra = {prescription: {id: prescriptionInfo._id}}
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
                                 })*/
                                //})

                                //  })
                            })



                        }else {
                            var prescriptionUpdateResult = result;
                            //cash out type = 3 prescription
                            /*var cash_out = {
                                cash: {
                                    type: 3,
                                    prescription: prescriptionInfo._id
                                },
                                value: cash_info.prescriontion_cash.cash_out
                            }

                            var tran_id = (new Date).getTime();
                            Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                if (err) {
                                    Helper.ConsoleLog("Cash Out fail !!!");
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                if (!result) {
                                    Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                    Helper.ConsoleLog("Cash Out fail please check data !!!");
                                    return;
                                }

                                Helper.ConsoleLog("Cash Out success !!!");
                                // Create prescription success then Cash in for doctor
                                //cash type = 3 prescription
                                var cash_in = {
                                    cash: {
                                        type: 4,
                                        prescription: prescriptionInfo._id
                                    },
                                    value: cash_info.prescriontion_cash.cash_in
                                }

                                var tran_id = (new Date).getTime();
                                Transaction.CashInOut(doctorAccount._id, cash_in, "in", tran_id, 1, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        Helper.ConsoleLog("Cash In fail !!!");
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    Helper.ConsoleLog(result);
                                    if (!result) {
                                        Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                        Helper.ConsoleLog("Cash In fail please check data !!!");
                                        return;
                                    }

                                    Helper.ConsoleLog("Cash In success !!!");
                                    */
                                    prescriptionModel.UpdateByID(confrim_info.prescription.id, updateStatus, function (err, result) {
                                        if (err) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        if (!result.nModified || result.nModified == 0) {
                                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        Helper.ResponseFormat(res, true, result);
                                    });

                                    // Send Noti to patient
                                    /*firebaseModel.FindOneByUser(prescriptionInfo.doctor._id, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            logger.error(err, logObj);
                                            return;
                                        }

                                        if (result.length == 0) {
                                            Helper.ConsoleLog("User can not have token");
                                            logger.error("User can not have token", logObj);
                                            return;
                                        }
                                        Helper.ConsoleLog(doctor.last_name)
                                        var data = {
                                            title: "Tài khoản của bạn vừa đươc cộng điểm",
                                            body: "Tài khoản của bạn vừa đươc cộng " + cash_info.prescriontion_cash.cash_in + " credit."
                                        }


                                        if (nconf.get('notification_message')) {
                                            var notification_message = nconf.get('notification_message')
                                            if (notification_message.doctor_cash_in_prescription) {
                                                data = notification_message.doctor_cash_in_prescription
                                                data.title = data.title
                                                data.body = data.body.replace("@value@", cash_info.prescriontion_cash.cash_in)
                                            }

                                        }
                                        data.type = 12 // Cash in prescription
                                        data.extra = {prescription: {id: prescriptionInfo._id}}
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

                            })*/
                        }
                    })
                })

            })

        }catch (ex){
            Helper.ConsoleLog(ex)
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    StatPrescriptionByDayMonthYear : function (req,res) {
        logController.funcName = "StatPrescriptionByDayMonthYear";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call StatPrescriptionByDayMonthYear!!!",logObj);
        try{
            var query = req.query;
            if (!query){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"))
                return;
            }

            var day = null;
            var month = null;
            var year = null;
            var type = null;
            if (query.day){
                day = query.day;
            }

            if(query.month){
                month = query.month;
            }

            if(query.year){
                year = query.year;
            }

            if(query.type){
                type = query.type;
            }
            PrescriptionService.StatPrescriptionByDayMonthYear(type,day,month,year,function (err,result,app_err) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(app_err){
                    Helper.ResponseFormat(res,false,{},app_err);
                    return;
                }

                Helper.ResponseFormat(res,true,result)
            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    FindByCallHistoryOrChat : function (req,res) {
        logController.funcName = "FindByCallHistoryOrChat";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByCallHistoryOrChat!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidFindCallOrChat(data);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            var condition = null;
            switch (data.type){
                case 1 :
                    condition = {
                        call_history : data.id
                    }
                    break;
                case  2:
                    condition = {
                        room : data.id
                    }
                    break;
            }

            var options = {
                showAll : true
            }
            prescriptionModel.FindByOption(condition,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }
        catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    /*
     * Update Status Order From His
     */
    UpdateStatusOrder :function (req,res) {
        logController.funcName = "UpdateStatusOrder";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateStatusOrder!!!",logObj);
        try{
            var id =  req.params.id; // id prescription
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidUpdateStatusOrderHis(data);
            if (!id){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }

            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            prescriptionModel.UpdateByIdAndFind(id,{ order_status : data.order_status },function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result.order_ticket_id)
            })


        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CreateWithPassword : function (req,res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!",logObj);
        Helper.ConsoleLog("Create - Prescription Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var prescription = body.one_health_msg.prescription;
            //Valid prescription
            var valid = Validator.ValidPrescriptionCreate(prescription);
            if(!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            if (!prescription.password){
                Helper.ResponseFormat(res,false,{},Error.GetError("U002","Password is invalid"));
                return;
            }

            //Check id doctor
            userModel.GetOneByID(prescription.doctor.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U020","doctor is not existed"));
                    return;
                }

                var doctor = result[0];

                if (doctor.password !=  prescription.password){
                    Helper.ResponseFormat(res,false,{},Error.GetError("U002","Password is invalid"));
                    return;
                }

                logger.info(JSON.stringify(doctor),logObj);
                Helper.ConsoleLog(doctor)
                // Check id patient
                userModel.GetOneByID(prescription.patient.id,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length == 0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("U023","patient is not exsited"));
                        return;
                    }
                    // Check Account
                    accountModel.FindOneByUserID(prescription.patient.id,function (err,result) {
                        if (err) {
                            Helper.ConsoleLog(err);
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A007", "Patient have not account."));
                            return;
                        }

                        var patientAccount = result[0];
                        accountModel.FindOneByUserID(doctor._id,function (err,result) {
                            if(err){
                                Helper.ConsoleLog(err);
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if(result.length ==0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("A006","doctor have not account"));
                                return;
                            }
                            var doctorAccount = result[0];

                            //Check valid drug
                            var drugsCount = prescription.prescription.length;
                            var listDrug = [];
                            for (var i =0; i < prescription.prescription.length;i++){
                                if (prescription.prescription[i].drug){
                                    listDrug.push(prescription.prescription[i].drug);
                                }
                            }

                            if (drugsCount != listDrug.length){
                                Helper.ConsoleLog("drugsCount difference" );
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            drugModel.FindByListDrug(listDrug,function (err,result) {
                                if (err){
                                    Helper.ConsoleLog(err);
                                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                    return;
                                }

                                Helper.ConsoleLog(result);
                                Helper.ConsoleLog("Drug count : %s",drugsCount);
                                Helper.ConsoleLog("result lenght %s",result.length)
                                // reparse to clear RowDataPacket
                                result = JSON.parse(JSON.stringify(result));
                                var total = 0
                                for (var i =0; i < prescription.prescription.length;i++){
                                    if (prescription.prescription[i].drug ){
                                        for (var j=0;j < result.length;j++){
                                            if (result[j].drug_material_id == prescription.prescription[i].drug){
                                                prescription.prescription[i].drug =  result[j];
                                                //Helper.ConsoleLog( prescription.prescription[i].drug  )
                                                total += result[j].price * prescription.prescription[i].total_quantity;
                                                result.splice(j,1);
                                                break;
                                            }
                                        }
                                    }
                                }

                                if (prescription.type == 1){
                                    var call_condition = {
                                        room : prescription.room
                                    }
                                    callHistoryModel.FindByOption(call_condition,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }

                                        if (result.length == 0){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("C001","Call History invalid"));
                                            return;
                                        }

                                        Helper.ConsoleLog(prescription.prescription)

                                        var new_prescription = {
                                            doctor : prescription.doctor.id,
                                            patient : prescription.patient.id,
                                            diagnose : prescription.diagnose,
                                            summary_note : prescription.summary_note,
                                            status : 1,
                                            created_time : Helper.GetCurrentDate(),
                                            modified_time : Helper.GetCurrentDate(),
                                            prescription : prescription.prescription,
                                            call_history : result[0]._id
                                        }

                                        if (prescription.icd10){
                                            new_prescription.icd10 = prescription.icd10;
                                        }

                                        /* status prescription
                                         1 : doctor complete patient,
                                         2 patient confirm not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                                        // auto update status to 2 -- because wait user trai nghiem
                                        new_prescription.status = 2
                                        new_prescription.total =  total;
                                        var delivery_fee = 0;
                                        if (cash_info.delivery){
                                            delivery_fee = cash_info.delivery;
                                            new_prescription.delivery_fee = delivery_fee;
                                        }
                                        var total_credit = Math.round(total/cash_info.money_per_credit) +delivery_fee;
                                        new_prescription.total_credit = total_credit;
                                        new_prescription.money_per_credit = cash_info.money_per_credit;
                                        new_prescription.delivery_fee = delivery_fee;

                                        prescriptionModel.Create(new_prescription,function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }
                                            var newPrescription = JSON.parse(JSON.stringify(result));
                                            Helper.ResponseFormat(res,true,result);

                                            //Send noti
                                            firebaseModel.FindOneByUser(newPrescription.patient,function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return;
                                                }

                                                if(result.length == 0){
                                                    Helper.ConsoleLog("User can not have token");
                                                    logger.error("User can not have token",logObj);
                                                    return;
                                                }

                                                var tokenInfo = result[0];
                                                userModel.GetOneByID(newPrescription.doctor,function (err,result) {
                                                    if(err){
                                                        return;
                                                    }

                                                    if (result.length == 0){
                                                        logger.error("Doctor not found",logObj);
                                                        return;
                                                    }

                                                    var doctorInfo = result[0]
                                                    Helper.ConsoleLog(doctor.last_name)
                                                    var data = {
                                                        title : "Bạn có toa thuốc mới.",
                                                        body :"Bác sĩ kê toa: " + doctorInfo.first_name + " "+ doctorInfo.last_name
                                                    }

                                                    if (notification_message){
                                                        if (notification_message.new_prescription){
                                                            var dataConfig = notification_message.new_prescription
                                                            data.title = dataConfig.title.replace("@name@", (doctorInfo.first_name + " "+ doctorInfo.last_name))
                                                            data.body = dataConfig.body.replace("@name@", (doctorInfo.first_name + " "+ doctorInfo.last_name))
                                                        }

                                                    }

                                                    logger.info(JSON.stringify(data),logObj);
                                                    data.type = 5 // prescription
                                                    data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                    data.os = result[0].os;
                                                    Helper.ConsoleLog(JSON.stringify(data));
                                                    PushNotification.SendNotification(data,tokenInfo.token,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog(err);
                                                            logger.error(err,logObj);
                                                            return;
                                                        }

                                                        Helper.ConsoleLog(result);
                                                    })
                                                })

                                            })
                                        })
                                    })
                                }else if (prescription.type == 2 ){
                                    roomModel.FindRoomByRoomNum(prescription.room,function (err,result) {
                                        if(err){
                                            Helper.ConsoleLog(err);
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }

                                        if (result.length == 0){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("R003","Room invalid"));
                                            return;
                                        }

                                        var roomInfo = result[0];
                                        if (!roomInfo.from || !roomInfo.from._id || !roomInfo.to || !roomInfo.to._id){
                                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                            return;
                                        }


                                        var new_prescription = {
                                            doctor : prescription.doctor.id,
                                            patient : prescription.patient.id,
                                            diagnose : prescription.diagnose,
                                            summary_note : prescription.summary_note,
                                            status : 1,
                                            created_time : Helper.GetCurrentDate(),
                                            modified_time : Helper.GetCurrentDate(),
                                            prescription : prescription.prescription,
                                            room  : roomInfo._id
                                        }

                                        if (prescription.icd10){
                                            new_prescription.icd10 = prescription.icd10;
                                        }

                                        /* status prescription
                                         1 : doctor complete patient,
                                         2 patient complete not delivery drug,
                                         3 wait delivery
                                         4 complete with delivery drug
                                         */
                                        // auto update status to 2 -- because wait user trai nghiem
                                        new_prescription.status = 2
                                        new_prescription.total =  total;
                                        var delivery_fee = 0;
                                        if (cash_info.delivery){
                                            delivery_fee = cash_info.delivery;
                                            new_prescription.delivery_fee = delivery_fee;
                                        }
                                        var total_credit = Math.round(total/cash_info.money_per_credit) +delivery_fee;
                                        new_prescription.total_credit = total_credit;
                                        new_prescription.money_per_credit = cash_info.money_per_credit;

                                        prescriptionModel.Create(new_prescription,function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                                return;
                                            }
                                            var newPrescription = result;
                                            Helper.ResponseFormat(res,true,result);
                                            firebaseModel.FindOneByUser(newPrescription.patient,function (err,result) {
                                                if(err){
                                                    Helper.ConsoleLog(err);
                                                    logger.error(err,logObj);
                                                    return;
                                                }

                                                if(result.length == 0){
                                                    Helper.ConsoleLog("User can not have token");
                                                    logger.error("User can not have token",logObj);
                                                    return;
                                                }


                                                var tokenInfo = result[0];
                                                userModel.GetOneByID(newPrescription.doctor,function (err,result) {
                                                    if(err){
                                                        return;
                                                    }

                                                    if (result.length == 0){
                                                        logger.error("Doctor not found",logObj);
                                                        return;
                                                    }

                                                    var doctorInfo = result[0]
                                                    Helper.ConsoleLog(doctorInfo.last_name)
                                                    var data = {
                                                        title : "Bạn có toa thuốc mới.",
                                                        body :"Bác sĩ kê toa: " + doctorInfo.first_name + " "+ doctorInfo.last_name
                                                    }

                                                    if (notification_message){
                                                        if (notification_message.new_prescription){
                                                            var dataConfig = notification_message.new_prescription
                                                            data.title = dataConfig.title.replace("@name@", (doctorInfo.first_name + " "+ doctorInfo.last_name))
                                                            data.body = dataConfig.body.replace("@name@", (doctorInfo.first_name + " "+ doctorInfo.last_name))
                                                        }

                                                    }

                                                    logger.info(JSON.stringify(data),logObj);
                                                    data.type = 5 // prescription
                                                    data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                    data.os = result[0].os;
                                                    Helper.ConsoleLog(JSON.stringify(data));
                                                    PushNotification.SendNotification(data,tokenInfo.token,function (err,result) {
                                                        if(err){
                                                            Helper.ConsoleLog(err);
                                                            logger.error(err,logObj);
                                                            return;
                                                        }

                                                        Helper.ConsoleLog(result);
                                                    })
                                                })
                                                /*var data = {
                                                 title : "Bạn có toa thuốc mới.",
                                                 body :"Bác sĩ kê toa: " + doctor.first_name + " "+ doctor.last_name
                                                 }
                                                 if (notification_message){
                                                 if (notification_message.new_prescription){
                                                 data = notification_message.new_prescription
                                                 data.title = data.title.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                 data.body = data.body.replace("@name@", (doctor.first_name + " "+ doctor.last_name))
                                                 }

                                                 }

                                                 data.type = 5 // prescription
                                                 data.extra = { prescription : { id : newPrescription._id, total : total_credit } }
                                                 data.os = result[0].os;
                                                 Helper.ConsoleLog(JSON.stringify(data));
                                                 PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                                 if(err){
                                                 Helper.ConsoleLog(err);
                                                 logger.error(err,logObj);
                                                 return;
                                                 }

                                                 Helper.ConsoleLog(result);
                                                 })*/
                                            })
                                        })
                                    })
                                }else {
                                    Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                                    return;
                                }
                            })
                        })
                    })
                })
            },{ showPassword : true })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    PrescriptionFindCodeOrder : function (req,res) {
        logController.funcName = "PrescriptionFindCodeOrder";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PrescriptionFindCodeOrder!!!",logObj);
        try{
            var param = req.params;
            if(!param || !param.code){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            var condition = {
                order_code : param.code
            }
            prescriptionModel.FindOptionV2(condition,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("033","Code invalid"));
                    return;
                }

                Helper.ResponseFormat(res,true,result[0],{});
            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    PharmacyUpdateStatus : function (req,res) {
        logController.funcName = "PharmacyUpdateStatus";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call PharmacyUpdateStatus!!!",logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidPharmacyUpdateStatus(data);
            var requestLogObj = new OtherLog("pharmacy_request");
            var loggerRequest = requestLogObj.logger; 
            loggerRequest.info("pharmacy_request")
            loggerRequest.info("url request: " + req.url);
            loggerRequest.info("url body: " + JSON.stringify(req.body));
            if(!param || !param.code){
                loggerRequest.info("param code invalid");
                loggerRequest.info("return error: " + JSON.stringify(Error.GetError("001" , "Request invalid format")));
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if(!valid.status){
                loggerRequest.info("Valid validator return false");
                loggerRequest.info("return error: " + JSON.stringify(valid.error));
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // Check exist code 
            prescriptionModel.FindOptionV2({ order_code : param.code },function(err,result){
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    loggerRequest.info(err);
                    loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                    Helper.ConsoleLog(err);
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("033","Code invalid"));
                    loggerRequest.info("return error: " + JSON.stringify(Error.GetError("033","Code invalid")));
                    return;
                }

                var prescriptionInfo = result[0];
                if(prescriptionInfo.status != 5 && prescriptionInfo.status != 7){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    Helper.ConsoleLog("Current Status: " + prescriptionInfo.status);
                    loggerRequest.info("Current Status: " + prescriptionInfo.status);
                    loggerRequest.info("Pharmarcy can not update status difference 5");
                    loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                    return;
                }

                if (prescriptionInfo.status == 8){
                    if(prescriptionInfo.payment_type == 1){
                        if(prescriptionInfo.refund && prescriptionInfo.refund.length > 0){
                            Helper.ResponseFormat(res,true,{
                                tran_id : prescriptionInfo.refund[prescriptionInfo.refund.length - 1]._id,
                                tran_code :  prescriptionInfo.refund[prescriptionInfo.refund.length - 1].transaction,
                                date :  prescriptionInfo.refund[prescriptionInfo.refund.length - 1].modified_time,
                                order_status : Contants.REFUNDED
                            });
                            return;
                        }
                    }else{
                        Helper.ResponseFormat(res,true,{ order_status : prescriptionInfo.order_status })
                        return
                    }
                }

                if (data.order_status == prescriptionInfo.order_status){
                    Helper.ResponseFormat(res,true,{ order_status : data.order_status })
                    return;
                }

                // Update status prescription by code
                var order_status = prescriptionInfo.order_status
                if (prescriptionInfo.order_status == Contants.DRAFT){
                    if (data.order_status != Contants.PROCESSING 
                        && data.order_status != Contants.PENDING 
                        && data.order_status != Contants.DELETED ){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"))
                        return
                    }
                }else if (prescriptionInfo.order_status == Contants.PROCESSING 
                    || prescriptionInfo.order_status  == Contants.PENDING 
                    || prescriptionInfo.order_status == Contants.ON_HOLD 
                    || prescriptionInfo.order_status == Contants.SHIPPED) {
                        if (prescriptionInfo.order_status == Contants.PROCESSING){
                            if (data.order_status == Contants.DRAFT){
                                Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"))
                                return    
                            }
                        }

                }if( prescriptionInfo.order_status == Contants.REFUNDED){
                    if(data.order_status != Contants.COMPLETED){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"))
                        return 
                    }
                }

                if (data.order_status == Contants.CANCELED){
                    if (prescriptionInfo.order_status != Contants.PROCESSING 
                        && prescriptionInfo.order_status  != Contants.PENDING 
                        && prescriptionInfo.order_status != Contants.ON_HOLD 
                        && prescriptionInfo.order_status != Contants.SHIPPED) {
                            Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"))
                            return 
                    }
                }
                /*if(prescriptionInfo.payment_type == 1){
                    order_status = Contants.REFUNDED;
                }else{
                    order_status = Contants.CANCELED;
                }*/
                order_status = data.order_status;
            
                if (data.order_status == Contants.CANCELED){
                    prescriptionModel.UpdateByID(prescriptionInfo._id,{ status : 7 ,order_status : order_status},function(err,result){
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            loggerRequest.info(err);
                            loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        loggerRequest.info("Reponse success : " + JSON.stringify(result));
                       
                        //}else{
                            Helper.ResponseFormat(res,true,{ order_status : Contants.CANCELED });
                        //}
    
                        // Send notification to patient;
                        FirebaseModel.FindOneByUser(prescriptionInfo.patient._id,function (err,result) {
                            if(err){
                                logger.error(err,logObj);
                                Helper.ConsoleLog(err);
                                return
                            }
    
                            if(result.length ==0){
                                logger.error("Token not found.",logObj);
                                Helper.ConsoleLog("Token not found.");
                                return
                            }
    
                            var tokenInfo = result[0];
                            var noficationInfo = {
                                title : "Toa thuốc của bạn đã bị hủy.",
                                body : "Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết."
                            }
    
                            if(notification_message && notification_message.cancel_prescription){
                                var dataNoti = notification_message.cancel_prescription;
                                noficationInfo.title = dataNoti.title
                                noficationInfo.body =  dataNoti.body
                                noficationInfo.body =  noficationInfo.body
                            }
    
                            noficationInfo.type = 37
                            noficationInfo.extra = {
                                prescription :{
                                    id : prescriptionInfo._id
                                }
                            }
                            if(tokenInfo.os){
                                noficationInfo.os = tokenInfo.os;
                            }
    
                            // Send Notification Cancel prescription
                            PushNotification.SendNotification(noficationInfo,tokenInfo.token,function (err,result) {
                                if(err){
                                    logger.error(err);
                                    Helper.ConsoleLog(err);
                                    return;
                                }
    
                                Helper.ConsoleLog(result);
                            })
                        })
                    })
                }else if (data.order_status == Contants.REFUNDED){
                    prescriptionModel.UpdateByID(prescriptionInfo._id,{ status : 8 ,order_status : order_status},function(err,result){
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            loggerRequest.info(err);
                            loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        loggerRequest.info("Reponse success : " + JSON.stringify(result));
                       
                        // Check payment type 
                        if(result.nModified > 0 && prescriptionInfo.payment_type == 1){
                            // Refund money to patient
                            AccountModel.FindOneByUserID(prescriptionInfo.patient._id,function (err,result) {
                                if(err){
                                    loggerRequest.error("Find account fail: ");
                                    loggerRequest.error(err);
                                    Helper.ConsoleLog(err);
                                    return
                                }
    
                                if(result.length == 0){
                                    loggerRequest.error("Find account fail: ");
                                    loggerRequest.error("Account not found !!!");                
                                    return
                                }
    
                                var accountPatient = result[0];
                                var credit_refund = prescriptionInfo.total_credit;
                                var default_rate = 1;
                                credit_refund =Math.floor(credit_refund * default_rate);
                                var cash = {
                                    seq : result.seq,
                                    cash: {
                                        type: 9,
                                        description : "Pharmacy Cancel."
                            
                                    },
                                    value: credit_refund
                                }
    
                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, "in", 1,"PRE-IN",function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        loggerRequest.error("Refund fail: ");
                                        loggerRequest.error(err);
                                        Helper.ConsoleLog(err);
                                        return;
                                    }
    
                                    if(!result){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        Helper.ConsoleLog("Refund transaction fail");
                                        logger.error("Refund transaction fail")
                                        loggerRequest.error("Refund fail: ");
                                        return;
                                    }
    
                                    if(result._id){
                                        Helper.ResponseFormat(res,true,{
                                            tran_id : result._id,
                                            tran_code : result.transaction,
                                            date : result.modified_time,
                                            order_status : Contants.REFUNDED
                                        });
                                        
                                        prescriptionModel.PushByID(prescriptionInfo._id,{ refund : result._id },function(err,result){
                                            if(err){
                                                logger.error(err,logObj);
                                                Helper.ConsoleLog(err);
                                                loggerRequest.error(err);
                                                return;
                                            }
    
                                            loggerRequest.info("Push transaction refund success !!!");
                                        })
                                    }else{
                                    
                                        // Faild to refund reveser status to original
                                        prescriptionModel.UpdateByID(prescriptionInfo._id,{ status : prescriptionInfo.status, order_status : prescriptionInfo.order_status },function(err,result){
                                            if(err){
                                                logger.error(err,logObj);
                                                Helper.ConsoleLog(err);
                                                loggerRequest.error(err);
                                                Helper.ResponseFormat(res,false,{})
                                                return;
                                            }
    
                                            loggerRequest.info("Reverse status success !!!");
                                        })
                                    }
    
                                    Helper.ConsoleLog("Refund transaction success");
                                    logger.error("Refund transaction success")
                                    loggerRequest.info("Transaction success !!!");
                                    // Send notification to patient;
                                    FirebaseModel.FindOneByUser(prescriptionInfo.patient._id,function (err,result) {
                                        if(err){
                                            logger.error(err,logObj);
                                            Helper.ConsoleLog(err);
                                            return
                                        }
    
                                        if(result.length ==0){
                                            logger.error("Token not found.",logObj);
                                            Helper.ConsoleLog("Token not found.");
                                            return
                                        }
    
                                        var tokenInfo = result[0];
                                        var noficationInfo = {
                                            title : "Gữi lại số tiền đã thanh toán",
                                            body : "Bạn đã dược gữi lại " + credit_refund + "credit"
                                            +"lí do:" + "Nhà thuốc hủy."
                                        }
    
                                        if(notification_message && notification_message.refund){
                                            var dataNoti = notification_message.refund;
                                            noficationInfo.title = dataNoti.title
                                            noficationInfo.body =  dataNoti.body.replace("@credit@",formatCurrency(credit_refund,formatCurrencyOps)  )
                                            noficationInfo.body =  noficationInfo.body.replace("@reason@","Nhà thuốc hủy" )
                                        }
    
                                        noficationInfo.type = 27
                                        noficationInfo.extra = {
                                            prescription :{
                                                id : prescriptionInfo._id
                                            }
                                        }
                                        if(tokenInfo.os){
                                            noficationInfo.os = tokenInfo.os;
                                        }
    
                                        // Send Notification
                                        PushNotification.SendNotification(noficationInfo,tokenInfo.token,function (err,result) {
                                            if(err){
                                                logger.error(err);
                                                Helper.ConsoleLog(err);
                                                return;
                                            }
    
                                            Helper.ConsoleLog(result);
                                        })
                                    })
                                })
                            })
                        }else{
                            Helper.ResponseFormat(res,true,{ order_status : Contants.REFUNDED });
                        }
                    })
                }else if (data.order_status == Contants.COMPLETED){
                    prescriptionModel.UpdateByID(prescriptionInfo._id,{ status : 6, order_status : order_status},function(err,result){
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            loggerRequest.info(err);
                            loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        loggerRequest.info("Reponse success : " + JSON.stringify(result));
                        Helper.ResponseFormat(res,true,{ order_status :  order_status });
                    })
                }else if (data.order_status == Contants.DELETED){
                    prescriptionModel.UpdateByID(prescriptionInfo._id,{order_status : order_status , status : 7},function(err,result){
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            loggerRequest.info(err);
                            loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        loggerRequest.info("Reponse success : " + JSON.stringify(result));
                        Helper.ResponseFormat(res,true,{ order_status :  order_status });
                        // Send not Cancel
                        // Send notification to patient;
                        FirebaseModel.FindOneByUser(prescriptionInfo.patient._id,function (err,result) {
                            if(err){
                                logger.error(err,logObj);
                                Helper.ConsoleLog(err);
                                return
                            }
    
                            if(result.length ==0){
                                logger.error("Token not found.",logObj);
                                Helper.ConsoleLog("Token not found.");
                                return
                            }
    
                            var tokenInfo = result[0];
                            var noficationInfo = {
                                title : "Toa thuốc của bạn đã bị hủy.",
                                body : "Toa thuốc của bạn không đươc hệ thống chấp nhận nên đã bị hủy vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết."
                            }
    
                            if(notification_message && notification_message.cancel_prescription){
                                var dataNoti = notification_message.cancel_prescription;
                                noficationInfo.title = dataNoti.title
                                noficationInfo.body =  dataNoti.body
                                noficationInfo.body =  noficationInfo.body
                            }
    
                            noficationInfo.type = 37
                            noficationInfo.extra = {
                                prescription :{
                                    id : prescriptionInfo._id
                                }
                            }
                            if(tokenInfo.os){
                                noficationInfo.os = tokenInfo.os;
                            }
    
                            // Send Notification Cancel prescription
                            PushNotification.SendNotification(noficationInfo,tokenInfo.token,function (err,result) {
                                if(err){
                                    logger.error(err);
                                    Helper.ConsoleLog(err);
                                    return;
                                }
    
                                Helper.ConsoleLog(result);
                            })
                        })
                    })
                }else{
                    prescriptionModel.UpdateByID(prescriptionInfo._id,{status : 5 ,order_status : order_status},function(err,result){
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            loggerRequest.info(err);
                            loggerRequest.info("return error: " + JSON.stringify(Error.GetError("002","problem with data")));
                            Helper.ConsoleLog(err);
                            return;
                        }
    
                        loggerRequest.info("Reponse success : " + JSON.stringify(result));
                        Helper.ResponseFormat(res,true,{ order_status :  order_status });
                    })
                }        
                
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = PrescriptionController;