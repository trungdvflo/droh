/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var AppointmentModel = require('../models/appointment');
var ScheduleModel = require('../models/schedule');
var UserModel = require('../models/user');
var FirebaseModel = require('../models/firebase_token');
var AccountModel = require('../models/account');
var InvoiceModel = require('../models/invoice');
//Service
var AppointmentService = require('../service/appointment');
var UserService = require('../service/user');
var ScheduleService = require('../service/schedule');
var PushNotification = require('../helper/push_notification')
var OHCardHelper = require('../helper/oh_card');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "appointment",
    type : "Controller"
}
// Helper
var Transaction = require('../helper/transaction');
var Validator = require('../helper/validator');
var logObj = "";
var AppointMentController = {
    GetList : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        try{
            var query = req.query;
            var options ={}
            if(query){
                if(query.status){
                    options.status = query.status;
                }

                if(query.page){
                    options.page = query.page;
                }

                if(query.doctor){
                    options.doctor = query.doctor;
                }

                if(query.patient){
                    options.patient = query.patient;
                }

                if(query.payment){
                    options.payment = query.payment;
                }

                if(query.date){
                    options.date = query.date;
                }

                if(query.district){
                    options.district = query.district
                }

                if(query.from){
                    options.from = query.from;
                }

                if(query.to){
                    options.to = query.to;
                }

                if(query.search){
                    options.search = query.search;
                }
            }
            AppointmentModel.GetList(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        try{
            var param = req.params;
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{},   Error.GetError("001" , "Request invalid format"));
                return;
            }

            AppointmentModel.FindOneByID(param.id,async function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length > 0 && result[0].invoice){
                    var invoice = await InvoiceModel.Model.findOne({_id : result[0].invoice});
                    result[0].invoice = invoice;
                }
                

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    Create : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        try{
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreateAppointment(data);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }
            // Check doctor
            ScheduleModel.FindByDoctor(data.doctor,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if(result.length ==0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                    return;
                }

                var scheduleInfo = result[0];
                // Check user
                UserModel.GetOneByID(data.patient,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(result.length ==0){
                        Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                        return;
                    }

                    var patientInfo = result[0];
                    var appointment_time = new Date(data.appointment_time);
                    var end_time = (new Date(data.appointment_time).setMinutes(new Date(data.appointment_time).getMinutes() + scheduleInfo.plan_time));

                    /*
                     * Check Doctor have time
                     */
                   /* if (scheduleInfo.appointment_schedules || scheduleInfo.appointment_schedules.length > 0){
                        for (var i= 0; i < scheduleInfo.appointment_schedules.length;i++ ){
                            var appointment_schedule = scheduleInfo.appointment_schedules[i];
                            if(appointment_schedule.from && appointment_schedule.to){
                                 if(appointment_time >= appointment_schedule.from && appointment_time <= appointment_schedule.to){
                                     Helper.ResponseFormat(res,false,{},Error.GetError("AP001","Doctor have appointment in this time"));
                                     return;
                                 }
                            }
                        }
                    }*/

                    // Check appointment time is valid with schedule doctor
                    //Helper.ConsoleLog(scheduleInfo)
                    if(!scheduleInfo.repeat_week || scheduleInfo.repeat_week == 0 ){
                        if(scheduleInfo.active_time && scheduleInfo.expire_time){
                            if (appointment_time < scheduleInfo.active_time  &&  scheduleInfo.expire_time < appointment_time){
                                Helper.ResponseFormat(res,false,{},Error.GetError("AP002","Schedule doctor is not suitable"));
                                return;
                            }
                        }
                    }
                    var day_of_week = appointment_time.getDay();
                    var hours = appointment_time.getHours();
                    var min = appointment_time.getMinutes();
                    var totalMin = hours* 60 + min;
                    var isExistDay = false;
                    var isValidTime = false;
                    Helper.ConsoleLog(day_of_week)
                    Helper.ConsoleLog(totalMin)
                    for (var i =0; i < scheduleInfo.schedule.length;i++){
                        var schedule = scheduleInfo.schedule[i];
                        if(schedule.day_of_week == day_of_week){
                            isExistDay = true;
                            for  (var j = 0; j < schedule.time_set.length;j++){
                                var time_set = schedule.time_set[j];
                                if(time_set.from <= totalMin && time_set.to >= totalMin){
                                    isValidTime = true;
                                    break
                                }
                            }

                            if (schedule.appointment_schedules){
                                for (var j=0; j < schedule.appointment_schedules.length;j++){
                                    if(appointment_time.getTime() >=  schedule.appointment_schedules[j].from.getTime()
                                        && appointment_time.getTime() <= schedule.appointment_schedules[j].to.getTime()){
                                        isValidTime = false;
                                        break
                                    }
                                }
                            }
                            break;
                        }

                    }

                    if (!isValidTime || !isExistDay){
                        Helper.ResponseFormat(res,false,{},Error.GetError("AP002","Schedule doctor is not suitable"));
                        return;
                    }

                    // Check District,Province, Ward.
                    UserService.GetProvinceDistrictWard(data.province,data.district,data.ward,function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.province){
                            data.province =result.province;
                        }

                        if (result.district){
                            data.district = result.district;
                        }

                        if(result.ward){
                            data.ward = result.ward;
                        }

                        var amount = scheduleInfo.amount
                        var discount = 0; // Percent
                        var totalMoney  = amount - (amount * discount);
                        var totalCredit = Math.floor(totalMoney / cash_info.money_per_credit)
                        var newAppointment = {
                            patient : patientInfo._id,
                            doctor : data.doctor,
                            appointment_time : appointment_time,
                            end_time : end_time,
                            schedule : scheduleInfo._id,
                            amount : amount,
                            discount : 0,
                            total : totalMoney,
                            total_credit : totalCredit,
                            money_per_credit : cash_info.money_per_credit,
                            location : {
                                province : data.province,
                                district : data.district,
                                ward : data.ward,
                                address : data.address
                            }
                        }

                        if (data.reason ){
                            newAppointment.reason = data.reason
                        }

                        if (data.note ){
                            newAppointment.note = data.note
                        }

                        if (data.phone ){
                            newAppointment.phone = data.phone
                        }

                        var payment_type = 1;

                        if(data.payment_type){
                            payment_type = data.payment_type;
                        }

                        if (payment_type != 1 && payment_type != 2 ){
                            Helper.ResponseFormat(res,false,{},Error.GetError("P001","Payment id invalid."));
                            return;
                        }

                        newAppointment.payment_type = 1
                        AccountModel.FindOneByUserID(data.patient,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                return;
                            }

                            if(result.length ==0){
                                Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                                return;
                            }

                            var accountPatient = result[0];
                            if(payment_type == 2){
                                if(accountPatient.balance < totalCredit){
                                    Helper.ResponseFormat(res,false,{},Error.GetError("A005","Account balance not enought to pay for service please cash in credit."));
                                    return;
                                }
                            }

                            OHCardHelper.GenCodeBySeq('appointments','seq','AP-',function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return
                                }

                                newAppointment.seq = result.seq;
                                newAppointment.code = result.code;
                                AppointmentModel.Create(newAppointment,function (err,result) {
                                    if(err){
                                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                                        return;
                                    }

                                    var createdAppointment = result;
                                    createdAppointment.payment_type = undefined;
                                    Helper.ResponseFormat(res,true,result);

                                    var updateInfo = {
                                        appointment : createdAppointment._id,
                                        from : createdAppointment.appointment_time,
                                        to:  createdAppointment.end_time
                                    }

                                    // UpdateAppointmentTimeToSchedule
                                    ScheduleService.UpdateAppointmentTimeToSchedule(createdAppointment.doctor,updateInfo,function (err,result) {
                                        if (err) {
                                            //Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                            return;
                                        }

                                        //Helper.ResponseFormat(res,true,result);

                                    });

                                    // Cash out value
                                    // Account enought money
                                    if(payment_type == 2){
                                        var currentDate = Helper.GetCurrentDate();
                                        var years = currentDate.getFullYear();
                                        var month =  currentDate.getMonth() + 1;
                                        var strMonth = month.toString();
                                        if (strMonth.length < 2){
                                            strMonth = "0" + strMonth
                                        }

                                        OHCardHelper.GenCodeBySeq('payment_his','seq','AP-OUT-'+years.toString()+strMonth + "-",function (err,result) {
                                            if(err){
                                                Helper.ConsoleLog(err);
                                                return;
                                            }

                                            Helper.ConsoleLog(result);
                                            var cash_out = {
                                                seq : result.seq,
                                                cash: {
                                                    type: 7,
                                                    appointment: createdAppointment._id
                                                },
                                                value: createdAppointment.total_credit
                                            }

                                            var tran_id = result.code;
                                            Transaction.CashInOut(accountPatient._id, cash_out, "out", tran_id, 1, function (err, result) {
                                                if (err) {
                                                    Helper.ConsoleLog("Cash Out fail !!!");
                                                    Helper.ConsoleLog(err);
                                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                                    return;
                                                }

                                                Helper.ConsoleLog(result);
                                                if (!result) {
                                                    //Helper.ResponseFormat(res, false, Error.GetError("T002", "Transaction fail."));
                                                    Helper.ConsoleLog("Cash Out fail please check data !!!");
                                                    return;
                                                }

                                                Helper.ConsoleLog("Cash Out success !!!");
                                                // Cash out success update payment type
                                                AppointmentModel.UpdateByID({ _id : createdAppointment._id },{ payment_type : 2 },function (err,result) {
                                                    if(err){
                                                        Helper.ConsoleLog(err);
                                                        return;
                                                    }
                                                })
                                            })
                                        })

                                    }
                                    // Send Notification
                                    FirebaseModel.FindOneByUser(data.doctor,function (err,result) {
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
                                            title : "Bạn nhận đươc một lịch khám.",
                                            body : "Bạn nhận đươc lịch khám từ " + patientInfo.first_name + ' ' + patientInfo.last_name
                                        }

                                        if(notification_message && notification_message.create_appointment){
                                            var dataNoti = notification_message.create_appointment;
                                            noficationInfo.title =  dataNoti.title
                                            noficationInfo.body =  dataNoti.body
                                            if (noficationInfo.title.indexOf("@name@") > -1){
                                                noficationInfo.title = noficationInfo.title.replace("@name@", (patientInfo.first_name + " "+ patientInfo.last_name))
                                            }
                                            if (noficationInfo.body.indexOf("@name@") > -1){
                                                noficationInfo.body = noficationInfo.body.replace("@name@", (patientInfo.first_name + " "+ patientInfo.last_name))
                                            }
                                        }

                                        noficationInfo.type = 22
                                        noficationInfo.extra = {
                                            appointment :{
                                                id : createdAppointment._id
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
                        })
                    })

                })

            })


        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    DoctorChangeStatus : function (req,res) {
        logController.funcName = "DoctorChangeStatus";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DoctorChangeStatus!!!",logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
                return;
            }

            var valid = Validator.ValidDoctorChangeStatusAppointment(data)
            if(!valid.status){
                Helper.ResponseFormat(res,false,{}, valid.error);
                return;
            }

            // Doctor accept
            if ( data.status == 2 ){
                AppointmentService.DoctorUpdateStatus(param.id,data.appointment,function (err,result,app_err) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(app_err){
                        Helper.ResponseFormat(res,false,{},app_err);
                        return;
                    }

                    var appointmentInfo = result[0];
                    if (data.status <= appointmentInfo.status){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"));
                        return;
                    }

                    Helper.ConsoleLog(result)
                    // Update Status Appointment
                    AppointmentModel.UpdateByID({ _id : appointmentInfo._id},{ status : 2  },function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,{ _id : appointmentInfo._id })
                        // Send Notification
                        FirebaseModel.FindOneByUser(appointmentInfo.patient._id,function (err,result) {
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
                                title : "Lịch khám của bạn đã đươc xác nhận",
                                body : "Lịch khám của bạn đã đươc xác nhận"
                            }

                            if(notification_message && notification_message.confirm_appointment){
                                var dataNoti = notification_message.create_appointment;
                                noficationInfo.title =  dataNoti.title
                                noficationInfo.body =  dataNoti.body
                            }

                            noficationInfo.type = 23
                            noficationInfo.extra = {
                                appointment :{
                                    id : appointmentInfo._id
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
            }else if( data.status == 3){
                // Doctor or patient cancel
                AppointmentService.DoctorUpdateStatus(param.id,data.appointment,function (err,result,app_err) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(app_err){
                        Helper.ResponseFormat(res,false,{},app_err);
                        return;
                    }

                    var appointmentInfo = result[0];
                    if (data.status <= appointmentInfo.status){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"));
                        return;
                    }

                    Helper.ConsoleLog(result)
                    // Update Status Appointment
                    AppointmentModel.UpdateByID({ _id : appointmentInfo._id},{ status : 3  },function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }


                        if (appointmentInfo.payment_type == 2){
                            // Refund to patient.
                            AccountModel.FindOneByUserID(appointmentInfo.patient._id,function (err,result) {
                                if(err){
                                    return
                                }

                                if(result.length == 0){
                                    return
                                }

                                var accountPatient = result[0];
                                var cash = {
                                    seq : result.seq,
                                    cash: {
                                        type: 9,
                                        description : "Cancel appointment."
                                    },
                                    value: appointmentInfo.total_credit
                                }

                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, "in", 1,"AP-IN",function (err,result) {
                                    if(err){
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    if(!result){
                                        Helper.ConsoleLog("Refund transaction fail");
                                        logger.error("Refund transaction fail")
                                        return;
                                    }

                                    Helper.ConsoleLog("Refund transaction success");
                                    logger.error("Refund transaction success")
                                    // Send notification to patient;
                                    FirebaseModel.FindOneByUser(appointmentInfo.patient._id,function (err,result) {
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
                                            body : "Bạn đã dược gữi lại " + appointmentInfo.total_credit + "credit"
                                            +"lí do:" + "Hủy lịch khám"
                                        }

                                        if(notification_message && notification_message.refund){
                                            var dataNoti = notification_message.refund;
                                            noficationInfo.title = dataNoti.title
                                            noficationInfo.body =  dataNoti.body.replace("@credit@",appointmentInfo.total_credit )
                                            noficationInfo.body =  noficationInfo.body.replace("@reason@","Hủy lịch khám" )
                                        }

                                        noficationInfo.type = 24
                                        noficationInfo.extra = {
                                            appointment :{
                                                id : appointmentInfo._id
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
                        }


                        Helper.ResponseFormat(res,true,{ _id : appointmentInfo._id })
                        // Send Notification to Patient
                        FirebaseModel.FindOneByUser(appointmentInfo.patient._id,function (err,result) {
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
                                title : "Lịch khám của bạn đã đươc hủy",
                                body : "Lịch khám của bạn đã đươc hủy"
                            }

                            if(notification_message && notification_message.cancel_appointment){
                                var dataNoti = notification_message.cancel_appointment;
                                noficationInfo.title =  dataNoti.title
                                noficationInfo.body =  dataNoti.body
                            }

                            noficationInfo.type = 24
                            noficationInfo.extra = {
                                appointment :{
                                    id : appointmentInfo._id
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
                        // Send Notification to doctor
                        // Send Notification
                        FirebaseModel.FindOneByUser(appointmentInfo.doctor._id,function (err,result) {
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
                                title : "Lịch khám của bạn đã được hủy",
                                body : "Lịch khám của bạn đã được hủy"
                            }

                            if(notification_message && notification_message.cancel_appointment){
                                var dataNoti = notification_message.cancel_appointment;
                                noficationInfo.title =  dataNoti.title
                                noficationInfo.body =  dataNoti.body
                            }

                            noficationInfo.type = 24
                            noficationInfo.extra = {
                                appointment :{
                                    id : appointmentInfo._id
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
            }else if( data.status = 4){
                // Appointment Complete
                AppointmentService.DoctorUpdateStatus(param.id,data.appointment,function (err,result,app_err) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    if(app_err){
                        Helper.ResponseFormat(res,false,{},app_err);
                        return;
                    }

                    var appointmentInfo = result[0];
                    if (data.status <= appointmentInfo.status){
                        Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"));
                        return;
                    }

                    if (appointmentInfo.status == 3){
                        Helper.ResponseFormat(res,false,{},Error.GetError("AP003","Can not update from status cancel to complete."));
                        return;
                    }

                    var currentDate = Helper.GetCurrentDate();
                    if(!data.test){
                        if (currentDate.getTime() < appointmentInfo.appointment_time.getTime()){
                            Helper.ResponseFormat(res,false,{},Error.GetError("AP004","Can not update to complete when appointment not start."));
                            return;
                        }
                    }

                    Helper.ConsoleLog(result)
                    // Update Status Appointment
                    AppointmentModel.UpdateByID({ _id : appointmentInfo._id},{ status : 4  },function (err,result) {
                        if(err){
                            Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res,true,{ _id : appointmentInfo._id })
                        // Send Notification to Patient
                        if(appointmentInfo.payment_type == 2 ){
                            AccountModel.FindOneByUserID(appointmentInfo.doctor._id,function (err,result) {
                                if(err){
                                    return
                                }

                                if(result.length == 0){
                                    return
                                }

                                var accountPatient = result[0];
                                var cash = {
                                    seq : result.seq,
                                    cash: {
                                        type: 10,
                                        appointment : appointmentInfo._id
                                    },
                                    value: appointmentInfo.total_credit
                                }

                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, "in", 1,"AP-IN",function (err,result) {
                                    if(err){
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    if(!result){
                                        Helper.ConsoleLog("Cash in type appointment  fail");
                                        logger.error("Cash in  type appointment fail")
                                        return;
                                    }

                                    Helper.ConsoleLog("Plus balance appointment success");
                                    logger.error("Plus balance appointment success")
                                    // Send notification to patient;
                                    FirebaseModel.FindOneByUser(appointmentInfo.patient._id,function (err,result) {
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
                                            body : "Bạn đã dược gữi lại " + appointmentInfo.total_credit + "credit"
                                            +"lí do:" + "Hủy lịch khám"
                                        }

                                        if(notification_message && notification_message.refund){
                                            var dataNoti = notification_message.refund;
                                            noficationInfo.title = dataNoti.title
                                            noficationInfo.body =  dataNoti.body.replace("@credit@",appointmentInfo.total_credit )
                                            noficationInfo.body =  noficationInfo.body.replace("@reason@","Hủy lịch khám" )
                                        }

                                        noficationInfo.type = 26
                                        noficationInfo.extra = {
                                            appointment :{
                                                id : appointmentInfo._id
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
                        }
                    })
                })
            }else{
                Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"));
            }
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    PatientChangeStatus : function (req,res) {
        logController.funcName = "DoctorChangeStatus";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call DoctorChangeStatus!!!",logObj);
        try{
            var param = req.params;
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if(!param || !param.id){
                Helper.ResponseFormat(res,false,{}, Error.GetError("001" , "Request invalid format"))
                return;
            }

            var valid = Validator.ValidDoctorChangeStatusAppointment(data)
            if(!valid.status){
                Helper.ResponseFormat(res,false,{}, valid.error);
                return;
            }

            if( data.status == 3) {
                // Doctor or patient cancel
                AppointmentService.DoctorUpdateStatus(param.id, data.appointment, function (err, result, app_err) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (app_err) {
                        Helper.ResponseFormat(res, false, {}, app_err);
                        return;
                    }

                    var appointmentInfo = result[0];
                    if (appointmentInfo.patient._id != param.id && appointmentInfo.doctor._id != param.id){
                        callback(null,null,Error.GetError("U003","User id invalid"));
                        return;
                    }

                    if (data.status <= appointmentInfo.status) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("Q010", "Status invalid"));
                        return;
                    }

                    Helper.ConsoleLog(result)
                    // Update Status Appointment
                    AppointmentModel.UpdateByID({_id: appointmentInfo._id}, {status: 3}, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }


                        if (appointmentInfo.payment_type == 2) {
                            // Refund to patient.
                            AccountModel.FindOneByUserID(appointmentInfo.patient._id, function (err, result) {
                                if (err) {
                                    return
                                }

                                if (result.length == 0) {
                                    return
                                }

                                var accountPatient = result[0];
                                var cash = {
                                    seq: result.seq,
                                    cash: {
                                        type: 9,
                                        description: "Cancel appointment."
                                    },
                                    value: appointmentInfo.total_credit
                                }

                                Transaction.CashInOutAutoGenTransactionID(accountPatient._id, cash, "in", 1, "AP-IN", function (err, result) {
                                    if (err) {
                                        Helper.ConsoleLog(err);
                                        return;
                                    }

                                    if (!result) {
                                        Helper.ConsoleLog("Refund transaction fail");
                                        logger.error("Refund transaction fail")
                                        return;
                                    }

                                    Helper.ConsoleLog("Refund transaction success");
                                    logger.error("Refund transaction success")
                                    // Send notification to patient;
                                    FirebaseModel.FindOneByUser(appointmentInfo.patient._id, function (err, result) {
                                        if (err) {
                                            logger.error(err, logObj);
                                            Helper.ConsoleLog(err);
                                            return
                                        }

                                        if (result.length == 0) {
                                            logger.error("Token not found.", logObj);
                                            Helper.ConsoleLog("Token not found.");
                                            return
                                        }

                                        var tokenInfo = result[0];
                                        var noficationInfo = {
                                            title: "Gữi lại số tiền đã thanh toán",
                                            body: "Bạn đã dược gữi lại " + appointmentInfo.total_credit + "credit"
                                            + "lí do:" + "Hủy lịch khám"
                                        }

                                        if (notification_message && notification_message.refund) {
                                            var dataNoti = notification_message.refund;
                                            noficationInfo.title = dataNoti.title
                                            noficationInfo.body = dataNoti.body.replace("@credit@", appointmentInfo.total_credit)
                                            noficationInfo.body = noficationInfo.body.replace("@reason@", "Hủy lịch khám")
                                        }

                                        noficationInfo.type = 24
                                        noficationInfo.extra = {
                                            appointment: {
                                                id: appointmentInfo._id
                                            }
                                        }
                                        if (tokenInfo.os) {
                                            noficationInfo.os = tokenInfo.os;
                                        }

                                        // Send Notification
                                        PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
                                            if (err) {
                                                logger.error(err);
                                                Helper.ConsoleLog(err);
                                                return;
                                            }

                                            Helper.ConsoleLog(result);
                                        })
                                    })
                                })
                            })
                        }


                        Helper.ResponseFormat(res, true, {_id: appointmentInfo._id})
                        // Send Notification to Patient
                        FirebaseModel.FindOneByUser(appointmentInfo.patient._id, function (err, result) {
                            if (err) {
                                logger.error(err, logObj);
                                Helper.ConsoleLog(err);
                                return
                            }

                            if (result.length == 0) {
                                logger.error("Token not found.", logObj);
                                Helper.ConsoleLog("Token not found.");
                                return
                            }

                            var tokenInfo = result[0];
                            var noficationInfo = {
                                title: "Lịch khám của bạn đã đươc hủy",
                                body: "Lịch khám của bạn đã đươc hủy"
                            }

                            if (notification_message && notification_message.cancel_appointment) {
                                var dataNoti = notification_message.cancel_appointment;
                                noficationInfo.title = dataNoti.title
                                noficationInfo.body = dataNoti.body
                            }

                            noficationInfo.type = 24
                            noficationInfo.extra = {
                                appointment: {
                                    id: appointmentInfo._id
                                }
                            }
                            if (tokenInfo.os) {
                                noficationInfo.os = tokenInfo.os;
                            }

                            // Send Notification
                            PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
                                if (err) {
                                    logger.error(err);
                                    Helper.ConsoleLog(err);
                                    return;
                                }

                                Helper.ConsoleLog(result);
                            })
                        })
                        // Send Notification to doctor
                        // Send Notification
                        FirebaseModel.FindOneByUser(appointmentInfo.doctor._id, function (err, result) {
                            if (err) {
                                logger.error(err, logObj);
                                Helper.ConsoleLog(err);
                                return
                            }

                            if (result.length == 0) {
                                logger.error("Token not found.", logObj);
                                Helper.ConsoleLog("Token not found.");
                                return
                            }

                            var tokenInfo = result[0];
                            var noficationInfo = {
                                title: "Lịch khám của bạn đã được hủy",
                                body: "Lịch khám của bạn đã được hủy"
                            }

                            if (notification_message && notification_message.cancel_appointment) {
                                var dataNoti = notification_message.cancel_appointment;
                                noficationInfo.title = dataNoti.title
                                noficationInfo.body = dataNoti.body
                            }

                            noficationInfo.type = 24
                            noficationInfo.extra = {
                                appointment: {
                                    id: appointmentInfo._id
                                }
                            }
                            if (tokenInfo.os) {
                                noficationInfo.os = tokenInfo.os;
                            }

                            // Send Notification
                            PushNotification.SendNotification(noficationInfo, tokenInfo.token, function (err, result) {
                                if (err) {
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
                Helper.ResponseFormat(res,false,{},Error.GetError("Q010","Status invalid"));
            }
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    GetDistrict : function (req,res) {
        logController.funcName = "GetDistrict";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetDistrict!!!",logObj);
        try{
            var query = req.query;
            var options = {}
            AppointmentModel.GetDistrict(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    GetPageCount : function (req,res) {
        logController.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetPageCount!!!",logObj);
        try{
            var query = req.query;
            var options ={}
            if(query){
                if(query.status){
                    options.status = query.status;
                }


                if(query.doctor){
                    options.doctor = query.doctor;
                }

                if(query.patient){
                    options.patient = query.patient;
                }

                if(query.payment){
                    options.payment = query.payment;
                }

                if(query.date){
                    options.date = query.date;
                }

                if(query.district){
                    options.district = query.district
                }

                if(query.from){
                    options.from = query.from;
                }

                if(query.to){
                    options.to = query.to;
                }

                if(query.search){
                    options.search = query.search;
                }
            }
            AppointmentModel.GetPageCount(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            Helper.ConsoleLog(ex);
        }
    },
    GetListAndCount(req, res) {
        var options = AppointMentController._getOption(req)
        AppointmentModel.GetList((err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    Print(req, res) {
        var options = AppointMentController._getOption(req)
        AppointmentModel.Print((err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    Export(req, res) {
        var options = AppointMentController._getOption(req)
        AppointmentModel.Export((err, result) => {
            if(err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            Helper.ResponseFormat(res, true, result)
        }, options)
    },
    _getOption(request){
        var query = request.query
        var options = {}
        if(query) {
            if(query.status)
                options.status = query.status
            if(query.page)
                options.page = query.page
            if(query.from)
                options.from = query.from
            if(query.to)
                options.to = query.to
            if(query.search)
                options.search = query.search
        }
        return options
    }
}

module.exports = AppointMentController