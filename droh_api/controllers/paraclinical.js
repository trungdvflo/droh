/**
 * Created by Admin on 4/23/2017.
 */
var fs = require('fs');
var request = require('request');
var path = require('path');
var request = require('request');
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var TokenSecurity = require('../helper/token_security');
var Transaction = require("../helper/transaction");
var paraclinicalModel = require('../models/paraclinical');
var firebaseModel = require('../models/firebase_token');
var callHisModel = require('../models/call_history');
var roomModel = require('../models/room-list')
var serviceModel = require('../models/service');
var userModel = require('../models/user');
var InvoiceModel = require('../models/invoice');
var OrderModel = require('../models/order');
var ProfileModel = require('../models/profile');
var InvoiceItemModel = require('../models/invoice_item');
var ErrUtil = require('../error_code');
var moment = require('moment');
let ConstApp = require('../contants')

// Service 
var InvoiceService = require('../service/invoice');
var Config = require('../config/config.json');
var nconf = require("nconf");
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var drug_version = 1
if (nconf.get("drug_version")) {
    drug_version = nconf.get("drug_version");
}
var drugModel = null;
if (drug_version == 2) {
    var drugModel = require("../models/drug").DrugV2;
} else {
    var drugModel = require("../models/drug").Drug;
}

const Constant = require('../contants');

const RATE_UP = 0;
var accountModel = require('../models/account');

var DeliveryInfoServie = require('../service/delivery_info')
var ParaclinicalService = require('../service/paraclinical');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification');
var logController = {
    funcName: "",
    fileName: "paraclinical",
    type: "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
var formatDate = require('date-format')
var ObjectId = require('mongoose').Types.ObjectId;
var ThirdPartyApi = require('../service/thirdparty_request');

// DEV
// var ConfigNewPAC = {
//     server: 'http://192.168.1.233:8380',
//     secret: 'd9737d97efe1fdd74461
//     key: 'UVv82EnMP008LB7h'
// }



// {
//     "key": "UVv82EnMP008LB7h",
//     "secret": "d9737d97efe1fdd7446156b69ce4b3a0c21c86"",
//     "password": "moh@123"
//     }
// LIVE 

var ConfigNewPAC = {
    server: 'http://cls.onehealth.vn:8380',
    secret: "d9737d97efe1fdd7446156b69ce4b3a0c21c86",
    key: "UVv82EnMP008LB7h"
}
var ParaclinicalController = {
    GetAll: function (req, res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!", logObj);
        Helper.ConsoleLog("GetAll - Paraclinical Controller", req.headers, req.body);
        try {
            console.log("query ==", query);
            var query = req.query || {};
            paraclinicalModel.GetAll(function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, query);
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    Create: async function (req, res) {
        logController.funcName = "Create";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call Create!!!", logObj);
        Helper.ConsoleLog("Create - Paraclinical Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var paraclinical = body.one_health_msg.paraclinical;
            //Valid Paraclinical
            var valid = Validator.ValidParaclinical(paraclinical);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            // Check and created profile 
            if (!paraclinical.profile) {
                var profile = await CheckExistAndCreateProfile(paraclinical.patient.id);
                if (profile)
                    paraclinical.profile = profile._id;

                console.log('paraclinical profile ', profile._id);
            }

            userModel.GetOneByID(paraclinical.doctor.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U020", "doctor is not existed"));
                    return;
                }

                var doctor = result[0];
                // Check id patient
                userModel.GetOneByID(paraclinical.patient.id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("U023", "patient is not exsited"));
                        return;
                    }

                    var patientInfo = result[0];
                    //Check valid service
                    var serviceCount = paraclinical.services.length;
                    var listService = [];
                    for (var i = 0; i < paraclinical.services.length; i++) {
                        if (paraclinical.services[i]) {
                            listService.push(paraclinical.services[i]);
                        }
                    }


                    if (serviceCount != listService.length) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    serviceModel.FindByListServiceID(listService, async function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        Helper.ConsoleLog(result);
                        Helper.ConsoleLog("Serivce count : %s", serviceCount);
                        Helper.ConsoleLog("result lenght %s", result.length)
                        if (serviceCount != result.length) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        // reparse to clear RowDataPacket
                        result = JSON.parse(JSON.stringify(result));

                        var total = 0;
                        for (var i = 0; i < paraclinical.services.length; i++) {
                            if (paraclinical.services[i]) {
                                for (var j = 0; j < result.length; j++) {
                                    if (result[j].service_id == paraclinical.services[i]) {
                                        paraclinical.services[i] = result[j];
                                        // + 20%
                                        total += result[j].normal_price + (result[j].normal_price * RATE_UP);
                                        //Helper.ConsoleLog( prescription.prescription[i].drug  )
                                        result.splice(j, 1);
                                        break;
                                    }
                                }
                            }
                        }

                        // var code_success = await paraclinicalModel.CreateSimpleCode();
                        // if (!code_success)
                        //     return Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        var code_success = ""

                        var total_credit = Math.round(total / cash_info.money_per_credit);
                        if (paraclinical.type == 1) { // video call
                            // find call his by room
                            var condition = {
                                room: paraclinical.room
                            }
                            callHisModel.FindByOption(condition, async function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                if (result.length == 0) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("C001", "Call History invalid"));
                                    return;
                                }

                                /* status
                                    1 : draft, 
                                    2 : wait regist in hospital 
                                    3 : registed 
                                    4 : done 
                                    5 : cancel 
                                    6 : refund 
                                */
                                var new_paraclinical = {
                                    doctor: paraclinical.doctor.id,
                                    patient: paraclinical.patient.id,
                                    services: paraclinical.services,
                                    note: paraclinical.note,
                                    call_history: result[0]._id,
                                    status: 1,
                                    created_time: Helper.GetCurrentDate(),
                                    modified_time: Helper.GetCurrentDate(),
                                    total: total,
                                    total_credit: total_credit,
                                    money_per_credit: cash_info.money_per_credit,
                                    diagnose: "Chẩn đoán sơ bộ"
                                }

                                if (paraclinical.diagnose) {
                                    new_paraclinical.diagnose = new_paraclinical.diagnose;
                                }

                                if (paraclinical.profile)
                                    new_paraclinical.profile = paraclinical.profile;

                                new_paraclinical.simple_code = code_success;

                                var currentParaclinical = await paraclinicalModel.Model.findOne({
                                    doctor: paraclinical.doctor.id,
                                    patient: paraclinical.patient.id,
                                    call_history: result[0]._id,
                                }, { simple_code: 1 })

                                // Same session 
                                if (currentParaclinical && currentParaclinical.simple_code)
                                    new_paraclinical.simple_code = currentParaclinical.simple_code;

                                paraclinicalModel.Create(new_paraclinical, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    Helper.ResponseFormat(res, true, result);

                                    var paraclinicalCreated = result
                                    firebaseModel.FindOneByUser(patientInfo._id, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        if (result.length == 0) {
                                            Helper.ConsoleLog("Not fount firebase token patient");
                                            return
                                        }

                                        var dataNoti = {
                                            title: "Bạn được chỉ định cận lâm sàng.",
                                            body: "Bác sĩ chỉ định: " + doctor.first_name + " " + doctor.last_name
                                        }

                                        if (notification_message) {
                                            if (notification_message.new_paraclinical) {
                                                data = notification_message.new_paraclinical
                                                if (data.title) {
                                                    dataNoti.title = data.title.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                                                }

                                                if (data.body) {
                                                    dataNoti.body = data.body.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                                                }

                                            }

                                        }
                                        dataNoti.type = 8 // paraclinical
                                        dataNoti.extra = { paraclinical: { id: paraclinicalCreated._id } }
                                        dataNoti.os = result[0].os;
                                        Helper.ConsoleLog(JSON.stringify(dataNoti));
                                        PushNotification.SendNotification(dataNoti, result[0].token, function (err, result) {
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
                        } else if (paraclinical.type == 2) {
                            roomModel.FindRoomByRoomNum(paraclinical.room, async function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                if (result.length == 0) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("R003", "Room invalid"));
                                    return;
                                }
                                /* status
                                 1 : doctor required paraclinical
                                 2 : payment paraclinical and wait
                                 3 : complete paraclinical
                                 4 : Reject*/
                                var new_paraclinical = {
                                    doctor: paraclinical.doctor.id,
                                    patient: paraclinical.patient.id,
                                    services: paraclinical.services,
                                    note: paraclinical.note,
                                    room: result[0]._id,
                                    status: 1,
                                    created_time: Helper.GetCurrentDate(),
                                    modified_time: Helper.GetCurrentDate(),
                                    total: total,
                                    total_credit: total_credit,
                                    money_per_credit: cash_info.money_per_credit,
                                    diagnose: "Chẩn đoán sơ bộ"
                                }

                                if (paraclinical.diagnose) {
                                    new_paraclinical.diagnose = new_paraclinical.diagnose;
                                }

                                if (paraclinical.profile)
                                    new_paraclinical.profile = paraclinical.profile;

                                new_paraclinical.simple_code = code_success;
                                var currentParaclinical = await paraclinicalModel.Model.findOne({
                                    doctor: paraclinical.doctor.id,
                                    patient: paraclinical.patient.id,
                                    room: result[0]._id,
                                }, { simple_code: 1 })

                                // Same session 
                                if (currentParaclinical && currentParaclinical.simple_code)
                                    new_paraclinical.simple_code = currentParaclinical.simple_code;

                                paraclinicalModel.Create(new_paraclinical, function (err, result) {
                                    if (err) {
                                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                        return;
                                    }

                                    Helper.ResponseFormat(res, true, result);

                                    var paraclinicalCreated = result
                                    firebaseModel.FindOneByUser(patientInfo._id, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        if (result.length == 0) {
                                            Helper.ConsoleLog("Not fount firebase token patient");
                                            return
                                        }

                                        var dataNoti = {
                                            title: "Bạn đươc chỉ định cận lâm sàng.",
                                            body: "Bác sĩ chỉ định: " + doctor.first_name + " " + doctor.last_name
                                        }

                                        if (notification_message) {
                                            if (notification_message.new_paraclinical) {
                                                data = notification_message.new_paraclinical
                                                if (data.title) {
                                                    dataNoti.title = data.title.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                                                }

                                                if (data.body) {
                                                    dataNoti.body = data.body.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                                                }

                                            }

                                        }
                                        dataNoti.type = 8 // paraclinical
                                        dataNoti.extra = { paraclinical: { id: paraclinicalCreated._id } }
                                        dataNoti.os = result[0].os;
                                        Helper.ConsoleLog(JSON.stringify(dataNoti));
                                        PushNotification.SendNotification(dataNoti, result[0].token, function (err, result) {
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
                        }
                    })
                })
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    CreateV2: async function (req, res) {
        try {
            var body = Helper.RequestFormatBody(req);
            var paraclinical = body.one_health_msg.paraclinical;
            //Valid Paraclinical
            var valid = Validator.ValidParaclinical(paraclinical);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            // Check and created profile 
            let profile = null;
            let doctor = null;
            let patient = null;
            if (!paraclinical.profile)
                profile = await ProfileModel.Model.findOne({ user: paraclinical.patient.id, relationship: 'owner', active: true, deleted: { $ne: true } });
            else
                profile = await ProfileModel.Model.findOne({ _id: paraclinical.profile });

            if (!profile)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Không tìm thấy hồ sơ.'));

            doctor = await userModel.Model.findOne({ _id: paraclinical.doctor.id })
            patient = await userModel.Model.findOne({ _id: paraclinical.patient.id });

            if (!doctor || !patient)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Thông tin không chính xác.'));

            let listService = [];
            for (var i = 0; i < paraclinical.services.length; i++) {
                if (paraclinical.services[i]) {
                    listService.push(paraclinical.services[i]);
                }
            }

            let total = 0;
            let listServiceDetail = await serviceModel.FindByListServiceIDPromise(listService, false);
            listServiceDetail = JSON.parse(JSON.stringify(listServiceDetail));
            listServiceDetail.forEach(i => { total += i.normal_price })
            let room = null
            if (paraclinical.type == 1) { // video call
                room = await callHisModel.Model.findOne({ room: paraclinical.room })
            } else { // Chat
                room = await roomModel.Model.findOne({ room: paraclinical.room })
            }

            let listPara = [];
            let listInv = [];
            let listIDPara = [];
            let listInvItemIDs = []
            for (let i = 0; i < listServiceDetail.length; i++) {
                let new_paraclinical = {
                    doctor: doctor._id,
                    patient: patient._id,
                    services: listServiceDetail[i],
                    note: paraclinical.note,
                    call_history: room._id,
                    status: 1,
                    total: total,
                    total_credit: total,
                    money_per_credit: cash_info.money_per_credit,
                    diagnose: "Chẩn đoán sơ bộ",
                    profile: profile._id,
                    list_services: listServiceDetail,
                    categoryType: 'normal',
                    version: 2
                }

                if (paraclinical.diagnose) {
                    new_paraclinical.diagnose = new_paraclinical.diagnose;
                }

                let newPara = await paraclinicalModel.Model.create(new_paraclinical)
                var invItem = await InvoiceItemModel.Model.create({
                    itemType: 'paraclinical',
                    paraclinical: newPara._id,
                    currency: 'vnd',
                    amount_total: newPara.services[0].normal_price,
                    amount_discount: 0,
                    amount_origin: newPara.services[0].normal_price
                });

                if (invItem) {
                    listInv.push(invItem)
                    listInvItemIDs.push(invItem._id)
                }
                if (newPara) {
                    listPara.push(newPara);
                    listIDPara.push(newPara._id)
                };

            }

            // Create new order 
            var newOrder = {
                user: profile.user,
                profile: profile._id,
                status: 1,
                total_credit: total,
                total_money: total,
                order_status: 'draft',
                categoryType: 'request_paraclinical',
                paraclinicals: listIDPara,
                source: 'hong_duc',
                order_meta: {
                    doctor: doctor._id,
                    create_by: 'doctor_app'
                }
            };

            var order = await OrderModel.Model.create(newOrder);

            if (!order) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
            // Update Paraclnical



            // Create Invoice
            var newInvoice = new InvoiceModel.Model();
            newInvoice.invoiceType = 'service';
            newInvoice.order = order._id;
            newInvoice.cashType = 'out';
            newInvoice.payment = 'postpaid';
            newInvoice.creator = patient._id;
            newInvoice.user = patient._id;
            newInvoice.originMoney = newInvoice.totalMoney = parseFloat(total);
            newInvoice.originCredit = newInvoice.totalCredit = parseFloat(total);
            newInvoice.inv_items = listInvItemIDs;
            var invoice = await InvoiceModel.Model.create(newInvoice);
            var updated = await paraclinicalModel.Model.update(
                { _id: listIDPara },
                {
                    $set: {
                        order: order._id,
                        invoice: invoice._id
                    }
                },
                { multi: true }
            );
            var invItemUpdate = await InvoiceItemModel.Model.update(
                { _id: { $in: listInvItemIDs } },
                { $set: { invoice: invoice._id } },
                { multi: true }
            );
            var updateOrder = await OrderModel.Model.update({ _id: order._id }, { $set: { invoice: invoice._id } });
            var order = await OrderModel.Model.findOne({ _id: order._id });
            Helper.successHandler(res, true, 200, order);

            // Send noti 
            try {
                let userFirebase = await firebaseModel.Model.findOne({ user: patient._id })
                let dataNoti = {
                    title: "Bạn được chỉ định cận lâm sàng.",
                    body: "Bác sĩ chỉ định: " + doctor.first_name + " " + doctor.last_name
                }
                dataNoti.type = 8 // paraclinical
                dataNoti.extra = { paraclinical: { id: listPara[0]._id } }
                dataNoti.os = userFirebase.os;
                if (notification_message) {
                    if (notification_message.new_paraclinical) {
                        data = notification_message.new_paraclinical
                        if (data.title) {
                            dataNoti.title = data.title.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                        }

                        if (data.body) {
                            dataNoti.body = data.body.replace("@name@", (doctor.first_name + " " + doctor.last_name))
                        }

                    }

                }

                let sendNoti = await PushNotification.SendNotificationWithPromise(dataNoti, userFirebase.token)

            } catch (ex) {
                console.error(ex)
            }
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    UpdateStatusParaclinical: async function (req, res) {
        logController.funcName = "UpdateStatusParaclinical";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateStatusParaclinical!!!", logObj);
        Helper.ConsoleLog("UpdateStatusParaclinical - Paraclinical Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var paraclinical = body.one_health_msg.paraclinical;
            //Valid Paraclinical Update
            var valid = Validator.ValidParaclinicalUpdateStatus(paraclinical);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }
            // Check valid paranical id
            paraclinicalModel.FindOneByID(paraclinical.paraclinical.id, async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("PR001", "Paraclinical is not existed."));
                    return;
                }

                var paraclinicalDB = result[0];
                if (paraclinicalDB.patient._id != paraclinical.patient.id) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("PR002", "Patient of Paraclinical invalid"));
                    return;
                }

                if (paraclinicalDB.status == paraclinical.status) {
                    Helper.ResponseFormat(res, true, {});
                    return;
                }

                if (paraclinical.status == 2) {
                    // Sign up with hit and get patient id with his
                    // valid delivery info
                    // prepay               
                    accountModel.FindOneByUserID(paraclinical.patient.id, async function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A007", "Patient have not account."));
                            return;
                        }

                        var invoice = await InvoiceModel.Model.findOne({ _id: paraclinicalDB.invoice });
                        invoice = await Helper.CheckPromotionInvoice(invoice);
                        var checkAccount = await InvoiceService.CheckAccountEnougthPaymentInvoice(invoice);
                        if (!checkAccount) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A005", "Account balance not enought to pay for service please cash in credit."));
                            return;
                        }

                        var updateParaclinical = {
                            status: paraclinical.status,
                            payment_type: 2
                        }

                        if (paraclinical.appointment_date) {
                            updateParaclinical.appointment_date = paraclinical.appointment_date;
                        }

                        // Newest order if not exist then create 
                        var order = await OrderUpdateOrCreate(req.user._id, paraclinicalDB._id, 'prepay');
                        if (!order)
                            return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', message: 'Problem with data' })

                        updateParaclinical.order = order._id;
                        updateParaclinical.simple_code = order.code;
                        paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            console.log("Hello there ----")

                            Helper.ResponseFormat(res, true, result);
                        })
                    })

                } else if (paraclinical.status == 3) {
                    // Sign up with his and save in temp
                    // postpaid
                    var updateParaclinical = {
                        status: paraclinical.status,
                        payment_type: 1
                    }

                    // valid delivery info
                    var order = await OrderUpdateOrCreate(req.user._id, paraclinicalDB._id, 'postpaid');
                    if (!order)
                        return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', message: 'Problem with data' })

                    updateParaclinical.order = order._id;
                    updateParaclinical.simple_code = order.code;
                    paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, async function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        console.log("Hello there ----")

                        Helper.ResponseFormat(res, true, result);
                    })

                } else if (paraclinical.status == 4) {
                    // Wait pac result
                    var updateParaclinical = {
                        status: paraclinical.status
                    }

                    paraclinicalModel.UpdateByID(paraclinicalDB._id, updateParaclinical, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        Helper.ResponseFormat(res, true, result);
                    })
                }

            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    UpdateStatusParaclinicalV2: async function (req, res) {
        try {
            var body = Helper.RequestFormatBody(req);
            var paraclinical = body.one_health_msg.paraclinical;
            //Valid Paraclinical Update
            var valid = Validator.ValidParaclinicalUpdateStatus(paraclinical);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }
            // Check valid paranical id
            let paraclinicalDB = await paraclinicalModel.Model.findOne({
                _id: paraclinical.paraclinical.id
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

            if (paraclinicalDB.patient._id != paraclinical.patient.id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("PR002", "Patient of Paraclinical invalid"));
                return;
            }

            if (paraclinicalDB.status == paraclinical.status) {
                Helper.ResponseFormat(res, true, {});
                return;
            }

            let respData = null
            if (paraclinical.status == 2) {
                // prepay
                let account = await accountModel.Model.findOne({ user: paraclinical.patient.id }).populate([{ path: 'current_payment' }, { path: 'pendingPayments' }])
                let invoice = await InvoiceModel.Model.findOne({ _id: paraclinicalDB.invoice });
                invoice = await Helper.CheckPromotionInvoice(invoice);
                let checkAccount = await InvoiceService.CheckAccountEnougthPaymentInvoice(invoice);

                if (!checkAccount) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("A005", "Account balance not enought to pay for service please cash in credit."));
                    return;
                }

                var updateParaclinical = {
                    status: paraclinical.status,
                    payment_type: 2
                }

                if (paraclinical.appointment_date) {
                    updateParaclinical.appointment_date = paraclinical.appointment_date;
                }

                if (paraclinicalDB.version == 2 && invoice.status != 'paid') {
                    let updateInvoicePrepay = await InvoiceModel.Model.update({ _id: invoice._id }, {
                        $set: {
                            payment: 'prepay'
                        }
                    })
                    let pay = await InvoiceService.PaymentInvoice(invoice._id);
                }

                respData = await paraclinicalModel.Model.update({ order: paraclinicalDB.order }, {
                    $set: updateParaclinical
                }, { multi: true })


            } else if (paraclinical.status == 3) {
                // Sign up with his and save in temp
                // postpaid
                var updateParaclinical = {
                    status: paraclinical.status,
                    payment_type: 1
                }

                updateParaclinical.simple_code = order.code;
                respData = await paraclinicalModel.Model.update({ _id: paraclinicalDB._id }, {
                    $set: updateParaclinical
                })


            } else if (paraclinical.status == 4) {
                // Wait pac result
                var updateParaclinical = {
                    status: paraclinical.status
                }

                respData = await paraclinicalModel.Model.update({ _id: paraclinicalDB._id }, {
                    $set: updateParaclinical
                })
            }

            Helper.ResponseFormat(res, true, respData)
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindOneByID: async function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        Helper.ConsoleLog("FindOneByID - Paraclinical Controller", req.headers, req.body);
        try {
            var id = req.param("id");
            var query = req.query;
            var headers = req.headers;
            if (!id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            if (!Validator.isMongoID(id)) {

                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            paraclinicalModel.FindOneByID(id, async function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                result = JSON.parse(JSON.stringify(result));

                if (result.length > 0)
                    result = result[0]
                if (result.pac_result_v2) {
                    console.log("BEGIN TEST PAC RESULT")
                    result.services[0].pac_result = result.pac_result_v2
                }

                if (result && result.services[0] && result.services[0].pac_result) {
                    if (result.services[0].pac_result.risData && IsJsonString(result.services[0].pac_result.risData.description))
                        result.services[0].pac_result.risData.description = ""

                    if (result.services[0].pac_result.labData && IsJsonString(result.services[0].pac_result.labData.description))
                        result.services[0].pac_result.labData.description = ""

                }

                if (result.paraclinical_status == 'done') {
                    if (result.description) {
                        // console.log("result.description ",result.description)
                        if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.risData)
                            result.services[0].pac_result.risData.description = result.description

                        if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.labData)
                            result.services[0].pac_result.labData.description = result.description
                    }

                    if (result.conclusion) {
                        //console.log("result.conclusion",result.conclusion)

                        if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.risData)
                            result.services[0].pac_result.risData.conclusion = result.conclusion

                        if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.labData)
                            result.services[0].pac_result.labData.conclusion = result.conclusion
                    }

                    if (result.services[0] && result.services[0].status_his == 'complete') {
                        console.log("conlude heree ==")
                        result.services[0].pac_result = {
                            description: "",
                            risData: {
                                conclusion: "",
                                description: "",
                                reportUrl: {
                                    url_mobile: result.services[0].his_conclude.report.url
                                }
                            }
                        }
                        console.log(" result.services[0].pac_result ", result.services[0].pac_result)
                    }

                }

                if (result.categoryType == "examination" && result.order)
                    result.order = await OrderModel.Model.findOne({ _id: result.order })

                var checkInvoice = query.checkinvoice || headers.checkinvoice;
                var invoiceId = null;
                var invoicePrePay = null;
                var invoicePostPaid = null;
                if (result.invoice)
                    invoiceId = result.invoice._id || result.invoice;

                if (result.order && result.categoryType == "examination") {
                    var order = await OrderModel.Model.findOne({ _id: result.order });
                    if (order.invoice) {
                        invoiceId = order.invoice;
                    }
                }

                var invItem = await InvoiceItemModel.Model.findOne({ paraclinical: result._id })
                if (invItem)
                    result.total_credit = result.total = invItem.amount_total;


                console.log("checkInvoice ", checkInvoice);
                if (checkInvoice) {
                    var invoice = await InvoiceModel.Model.findOne({ _id: invoiceId });
                    if (invoice) {
                        if (invoice.status != "paid") {
                            invoicePrePay = invoice;
                            invoicePrePay = await InvoiceService.CheckPromotionForInvoiceData(invoicePrePay);
                            invoicePostPaid = Helper.CreateTempInvoice('paraclinical', 'out', 'postpaid', invoice.originMoney, invoice.originMoney, invoice.creator, invoice.user);
                            invoicePostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoicePostPaid);
                            if (invoicePrePay.payment == "postpaid") {
                                invoicePostPaid = invoicePrePay;
                            }
                        } else {
                            invoicePrePay = Object.assign(invoice);
                            invoicePostPaid = Object.assign(invoice);
                        }
                    }
                }

                result.invoice = invoicePrePay;
                result.invoicePostPaid = invoicePostPaid;
                result.patient.location = {
                    address: result.patient.address || '',
                    province: result.patient.province || null,
                    ward: result.patient.ward || null,
                    district: result.patient.district || null
                }

                delete result.patient.address;
                delete result.patient.province;
                delete result.patient.ward;
                delete result.patient.district;

                if (result.profile) {
                    var profile = await ProfileModel.Model.findOne({ _id: result.profile });
                    if (profile) {
                        result.patient.first_name = profile.first_name;
                        result.patient.last_name = profile.last_name;
                        result.patient.birthday = profile.birthday
                        if (profile.sex)
                            result.patient.sex = profile.sex == 'male' ? 1 : 2;
                        result.patient.location = profile.location;
                    }

                }
                Helper.ResponseFormat(res, true, [result]);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindOneByIDV2: async function (req, res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!", logObj);
        Helper.ConsoleLog("FindOneByID - Paraclinical Controller", req.headers, req.body);
        try {
            var id = req.param("id");
            var query = req.query;
            var headers = req.headers;
            if (!id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            if (!Validator.isMongoID(id)) {

                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            let result = await paraclinicalModel.Model.findOne({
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

            result = JSON.parse(JSON.stringify(result));

            if (result.version == 2) {
                let invoice = await InvoiceModel.Model.findOne({ order: result.order });
                result.order = await OrderModel.Model.findOne({ _id: result.order })
                result.total_credit = result.total = invoice.totalCredit;
                result.invoice = invoice
            }

            if (result.pac_result_v2) {
                result.services[0].pac_result = result.pac_result_v2
            }

            if (result && result.services[0] && result.services[0].pac_result) {
                if (result.services[0].pac_result.risData && IsJsonString(result.services[0].pac_result.risData.description))
                    result.services[0].pac_result.risData.description = ""

                if (result.services[0].pac_result.labData && IsJsonString(result.services[0].pac_result.labData.description))
                    result.services[0].pac_result.labData.description = ""

            }

            if (result.paraclinical_status == 'done') {
                if (result.description) {
                    // console.log("result.description ",result.description)
                    if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.risData)
                        result.services[0].pac_result.risData.description = result.description

                    if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.labData)
                        result.services[0].pac_result.labData.description = result.description
                }

                if (result.conclusion) {
                    //console.log("result.conclusion",result.conclusion)

                    if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.risData)
                        result.services[0].pac_result.risData.conclusion = result.conclusion

                    if (result.services[0] && result.services[0].pac_result && result.services[0].pac_result.labData)
                        result.services[0].pac_result.labData.conclusion = result.conclusion
                }

                if (result.services[0] && result.services[0].status_his == 'complete') {
                    console.log("conlude heree ==")
                    result.services[0].pac_result = {
                        description: "",
                        risData: {
                            conclusion: "",
                            description: "",
                            reportUrl: {
                                url_mobile: result.services[0].his_conclude.report.url
                            }
                        }
                    }
                    console.log(" result.services[0].pac_result ", result.services[0].pac_result)
                }

            }

            if (result.categoryType == "examination" && result.order)
                result.order = await OrderModel.Model.findOne({ _id: result.order })

            var checkInvoice = query.checkinvoice || headers.checkinvoice;
            var invoiceId = null;
            var invoicePrePay = null;
            var invoicePostPaid = null;
            if (result.invoice)
                invoiceId = result.invoice._id || result.invoice;

            if (result.order && result.categoryType == "examination") {
                var order = await OrderModel.Model.findOne({ _id: result.order });
                if (order.invoice) {
                    invoiceId = order.invoice;
                }
            }

            var invItem = await InvoiceItemModel.Model.findOne({ paraclinical: result._id })
            if (invItem && (!result.version || result.version == 1))
                result.total_credit = result.total = invItem.amount_total;


            if (checkInvoice) {
                var invoice = await InvoiceModel.Model.findOne({ _id: invoiceId });
                if (invoice) {
                    if (invoice.status != "paid") {
                        invoicePrePay = invoice;
                        invoicePrePay = await InvoiceService.CheckPromotionForInvoiceData(invoicePrePay);
                        invoicePostPaid = Helper.CreateTempInvoice('paraclinical', 'out', 'postpaid', invoice.originMoney, invoice.originMoney, invoice.creator, invoice.user);
                        invoicePostPaid = await InvoiceService.CheckPromotionForInvoiceData(invoicePostPaid);
                        if (invoicePrePay.payment == "postpaid") {
                            invoicePostPaid = invoicePrePay;
                        }
                    } else {
                        invoicePrePay = Object.assign(invoice);
                        invoicePostPaid = Object.assign(invoice);
                    }
                }
            }

            result.invoice = invoicePrePay;
            result.invoicePostPaid = invoicePostPaid;
            result.patient.location = {
                address: result.patient.address || '',
                province: result.patient.province || null,
                ward: result.patient.ward || null,
                district: result.patient.district || null
            }

            delete result.patient.address;
            delete result.patient.province;
            delete result.patient.ward;
            delete result.patient.district;

            if (result.profile) {
                var profile = await ProfileModel.Model.findOne({ _id: result.profile });
                if (profile) {
                    result.patient.first_name = profile.first_name;
                    result.patient.last_name = profile.last_name;
                    result.patient.birthday = profile.birthday
                    if (profile.sex)
                        result.patient.sex = profile.sex == 'male' ? 1 : 2;
                    result.patient.location = profile.location;
                }

            }
            Helper.ResponseFormat(res, true, [result]);
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    UpdateByID: function (req, res) {
        logController.funcName = "UpdateByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateByID!!!", logObj);
        Helper.ConsoleLog("UpdateByID - Paraclinical Controller", req.headers, req.body);
        try {
            var id = req.param("id");
            var body = Helper.RequestFormatBody(req);
            var paraclinical = body.one_health_msg.paraclinical;
            var user = body.one_health_msg.user;
            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"))
                return;
            }

            if (!user || !Validator.isMongoID(user.id) || !paraclinical) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }
            // Prevent update status,doctor,patient
            if (paraclinical.status) {
                delete paraclinical.status
            }
            if (paraclinical.doctor) {
                delete paraclinical.doctor
            }
            if (paraclinical.patient) {
                delete paraclinical.patient
            }

            // Check condition user
            userModel.GetOneByID(user.id, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U003", "User id invalid"));
                    return;
                }

                var userUpdate = result[0];

                if (userUpdate.type == 3) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U025", "User not have permission"));
                    return;
                }

                paraclinicalModel.FindOneByID(id, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }

                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PR001", "Paraclinical is not existed."));
                        return;
                    }

                    var paraclinicalDB = result[0];
                    if (paraclinicalDB.status != 1) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("PR003", "Can not update after confirm"));
                        return;
                    }

                    if (paraclinical.services) {
                        //Check valid service
                        var serviceCount = paraclinical.services.length;
                        var listService = [];
                        for (var i = 0; i < paraclinical.services.length; i++) {
                            if (paraclinical.services[i]) {
                                listService.push(paraclinical.services[i]);
                            }
                        }

                        if (serviceCount != listService.length) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                            return;
                        }

                        serviceModel.FindByListServiceID(listService, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ConsoleLog(result);
                            Helper.ConsoleLog("Serivce count : %s", serviceCount);
                            Helper.ConsoleLog("result lenght %s", result.length)
                            if (serviceCount != result.length) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            // reparse to clear RowDataPacket
                            result = JSON.parse(JSON.stringify(result));
                            var total = 0;
                            for (var i = 0; i < paraclinical.services.length; i++) {
                                if (paraclinical.services[i]) {
                                    for (var j = 0; j < result.length; j++) {
                                        if (result[j].service_id == paraclinical.services[i]) {
                                            paraclinical.services[i] = result[j];
                                            total += result[j].normal_price;
                                            //Helper.ConsoleLog( prescription.prescription[i].drug  )
                                            result.splice(j, 1);
                                            break;
                                        }
                                    }
                                }
                            }
                            paraclinical.total = total
                            paraclinicalModel.UpdateByID(id, paraclinical, function (err, result) {
                                if (err) {
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true, result);
                            })

                        })
                    } else {
                        paraclinicalModel.UpdateByID(id, paraclinical, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true, result);
                        })
                    }
                })

            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByOption: function (req, res) {
        logController.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByOption!!!", logObj);
        Helper.ConsoleLog("FindByOption - Paraclinical Controller", req.headers, req.body);
        try {
            var body = Helper.RequestFormatBody(req);
            var search = body.one_health_msg.search;
            var query = req.query || {};
            var options = query || {}
            var isSearch = false
            var condition = { is_active: { $ne: false } }

            if (!search) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            if (query.order)
                condition.order = query.order

            if (search.doctor && search.doctor.id && Validator.isMongoID(search.doctor.id)) {
                isSearch = true;
                condition.doctor = search.doctor.id;
            }

            if (search.patient && search.patient.id && Validator.isMongoID(search.patient.id)) {
                isSearch = true;
                condition.patient = search.patient.id;
            }

            if (search.call_history && search.call_history.id && Validator.isMongoID(search.call_history.id)) {
                isSearch = true;
                condition.call_history = search.call_history.id;
            }

            Helper.ConsoleLog("Start Search: " + isSearch);
            if (!isSearch) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            if (options.status) {
                condition.status = parseInt(options.status)
            }

            if (options.from) {
                var date = options.from;
                if (options.from.length <= 10) {
                    date = moment(options.from, "DD/MM/YYYY");
                }
                date = new Date(date);
                if (!condition["$and"])
                    condition["$and"] = [];
                condition["$and"].push({
                    created_time: { $gte: date }
                })
            }

            if (options.to) {
                var date = options.to;
                if (options.to.length <= 10) {
                    date = moment(options.to, "DD/MM/YYYY");
                }

                var date = moment(date).add(1, 'days');
                date = new Date(date);
                if (!condition["$and"])
                    condition["$and"] = [];
                condition["$and"].push({
                    created_time: { $lte: date }
                })
            }

            paraclinicalModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)


        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByCode: function (req, res) {
        logController.funcName = "FindByCode";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByCode!!!", logObj);
        Helper.ConsoleLog("FindByCode - Paraclinical Controller", req.headers, req.body);
        try {
            //  var body = Helper.RequestFormatBody(req);
            var query = req.query;
            var options = {
                showAllDetail: true
            }

            if (query) {
                var code = query.code;
                Helper.ConsoleLog(query.code)
            }


            if (!code) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }
            // Upper case code.
            code = code.toString().toUpperCase();
            var condition = {
                simple_code: code,
                $or: [{ status: { $eq: 2 } }, { status: { $eq: 3 } }]
            }

            paraclinicalModel.GetPaymentInfoByParaclinicalID(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("CLS001", "Code invalid"));
                    return;
                }

                var paraclinicalInfo = result[0];
                var responseData = {};
                responseData.patient = paraclinicalInfo.patient;
                responseData.patient.phone = paraclinicalInfo.patient.username;
                responseData.doctor = paraclinicalInfo.doctor;
                responseData.doctor.phone = paraclinicalInfo.doctor.username;
                var listService = [];
                for (var i = 0; i < result.length; i++) {
                    var service = {}
                    if (result[i].services && result[i].services.length > 0 && result[i].services[0]) {
                        service = JSON.parse(JSON.stringify(result[i].services[0]));
                        service.status = result[i].status;
                        service.created_time = result[i].created_time;
                        service.modified_time = result[i].modified_time;
                        service.total = result[i].total;
                        service.total_credit = result[i].total_credit;
                        service.money_per_credit = result[i].money_per_credit;
                        service.note = result[i].note;
                        if (result[i].payment) {
                            service.payment = result[i].payment;
                        }
                    }

                    listService.push(service);
                }
                if (responseData.patient) {
                    var patientInfo = JSON.parse(JSON.stringify(responseData.patient));
                    patientInfo.phone = patientInfo.username;
                    if (responseData.patient.birthday) {
                        var strDate = formatDate.asString("yyyy-MM-dd", responseData.patient.birthday).toString()
                        patientInfo.birthday = strDate
                        Helper.ConsoleLog(patientInfo);
                    }
                    responseData.patient = patientInfo;
                }

                if (responseData.doctor) {
                    var doctorInfo = JSON.parse(JSON.stringify(responseData.doctor));
                    doctorInfo.phone = doctorInfo.username;
                    if (responseData.doctor.birthday) {
                        doctorInfo.birthday = formatDate.asString("yyyy-MM-dd", responseData.doctor.birthday).toString()
                    }
                    responseData.doctor = doctorInfo;
                }
                responseData.services = listService;
                responseData = JSON.parse(JSON.stringify(responseData))
                Helper.ResponseFormat(res, true, responseData)
            }, options)
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    HaveResultFromPAC: function (req, res) {
        logController.funcName = "HaveResultFromPAC";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call HaveResultFromPAC!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var header = req.headers;
            //console.log("HaveResultFromPAC: ",header);
            var data = body.one_health_msg.data;
            if (data && data.enviroment && data.enviroment.toString().toLowerCase() == "test") {
                var responseResult = [
                    {
                        _id: "5930df020ff9e3105c913f11",
                        status_pac: 1,
                    },
                    {
                        _id: "5930dbf868374b1fc895498e",
                        status_pac: 2,
                    },
                    {
                        _id: "5930dac2529cab161402ac2c",
                        status_pac: 3,
                    },
                    {
                        _id: "592f75ef14374401f0a2465d",
                        status_pac: 4,
                    }, {
                        _id: "592fc4b0e47e1910b857329d",
                        status_pac: 4,
                    }

                ]

                var listSuccess = []
                for (var i = 0; i < responseResult.length; i++) {
                    if (responseResult[i].status_pac == 4) {
                        listSuccess.push(responseResult[i]._id);
                    }
                }

                var idTest = listSuccess
                /*  if(listSuccess.length > 0) {
                      ParaclinicalService.GetResultParaclinicalFromPac(listSuccess, function (err, result) {
  
                      }, idTest)
                  }*/


                Helper.ResponseFormat(res, true, responseResult);
                return;
            }

            var valid = Validator.ValidUpdateFromPAC(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            //ParaclinicalService.UpdateStatusPasByListServiceID(data.services, async function (err, result, app_err) {
            ParaclinicalService.UpdateStatusPasByListServiceIDV2({
                list_service: data.services,
                key: header.pac_api
            }, async function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                var listSuccess = []
                for (var i = 0; i < result.length; i++) {
                    if (result[i].status_pac == 4) {
                        listSuccess.push(result[i]);
                    }
                }
                var idTest = listSuccess
                var dataResponse = [];
                for (var i = 0; i < result.length; i++) {
                    var dataObj = {
                        _id: result[i]._id,
                        status_pac: result[i].status_pac
                    }
                    dataResponse.push(dataObj);
                }

                Helper.ResponseFormat(res, true, dataResponse);
                if (listSuccess.length > 0) {
                    // V1
                    // ParaclinicalService.GetResultParaclinicalFromPac(listSuccess, function (err, result) {
                    // })
                    // V2
                    var result = await ParaclinicalService.GetResultParaclinicalFromPacV2(listSuccess)
                }



            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByCallHistoryOrChat: function (req, res) {
        logController.funcName = "FindByCallHistoryOrChat";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByCallHistoryOrChat!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg.data;
            var valid = Validator.ValidFindCallOrChat(data);
            var options = req.query || {};
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            var condition = null;
            switch (data.type) {
                case 1:
                    condition = {
                        call_history: data.id
                    }
                    break;
                case 2:
                    condition = {
                        room: data.id
                    }
                    break;
            }

            paraclinicalModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, options)
        }
        catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    FindByServiceID: function (req, res) {
        logController.funcName = "FindByServiceID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByServiceID!!!", logObj);
        try {
            var serviceid = req.query.serviceid;
            if (!serviceid) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            var condition = {
                'services._id': serviceid
            }

            paraclinicalModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    ReturnURLFromPAC: function (req, res) {
        logController.funcName = "ReturnURLFromPAC";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReturnURLFromPAC!!!", logObj);
        try {
            var id = req.param("id");
            if (!id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            ParaclinicalService.ReturnURLImagePAC(id, function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    ReturnURLReportFromPAC: function (req, res) {
        logController.funcName = "ReturnURLFromPAC";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReturnURLFromPAC!!!", logObj);
        try {
            var id = req.param("id");
            if (!id) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001", "Request invalid format"))
                return;
            }

            ParaclinicalService.ReturnURLReportPAC(id, function (err, result, app_err) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    UpdateServiceFromHis: function (req, res) {
        logController.funcName = "UpdateServiceFromHis";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateServiceFromHis!!!", logObj);
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidUpdateServiceFromHis(data);

            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                logObj.error("Valid Fail", logObj)
                return;
            }

            // Check exist his id
            Helper.ConsoleLog(data.his_id);
            var useCond = {
                'his_info.his_id': data.his_id
            }
            userModel.FindByOption(useCond, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }


                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("011", "His id invalid"));
                    return;
                }

                var patientInfo = result[0];
                var listService = [];
                for (var i = 0; i < data.services.length; i++) {
                    var service = data.services[i];
                    listService.push(service.mobile_id);
                }

                var listService = listService.map(function (id) {
                    return ObjectId(id)
                })



                var condition = {
                    patient: patientInfo._id,
                    services: {
                        $elemMatch: { _id: { $in: listService } }
                    },
                    $or: [
                        {
                            status: 2
                        },
                        {
                            status: 3
                        }
                    ]
                }

                Helper.ConsoleLog(condition);

                paraclinicalModel.FindByOption(condition, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                        return;
                    }


                    if (result.length == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("012", "Not found Service"));
                        return;
                    }



                    var listParaclinical = result;
                    accountModel.FindOneByUserID(result[0].patient, function (err, result) {
                        if (err) {
                            logger.error(err, logObj);
                            Helper.ConsoleLog(err);
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A007", "Patient have not account"));
                            return;
                        }

                        var accountPatientInfo = result[0];

                        for (var i = 0; i < listParaclinical.length > 0; i++) {
                            for (var j = 0; j < data.services.length; j++) {
                                var service = data.services[j];
                                Helper.ConsoleLog(service.mobile_id.toString());
                                if (listParaclinical[i].services && listParaclinical[i].services.length > 0 && service.mobile_id.toString() == listParaclinical[i].services[0]._id.toString()) {
                                    var cash_out = {
                                        cash: {
                                            type: 6,
                                            payment_his_id: service.paymen_his_id,
                                            service_id: service.mobile_id,
                                            invoice_id: service.invoice_id
                                        },
                                        value: 0,
                                        total_money: listParaclinical[i].services[0].normal_price
                                    }

                                    var tran_id = (new Date).getTime();
                                    Helper.ConsoleLog(cash_out);
                                    Helper.ConsoleLog(JSON.stringify(cash_out));
                                    //Helper.ConsoleLog("Cash Type 6");

                                    Transaction.CashInOut(accountPatientInfo._id, cash_out, "out", tran_id, 1, function (err, result) {
                                        if (err) {
                                            Helper.ConsoleLog("Cash Out fail !!!");
                                            Helper.ConsoleLog(err);
                                            return;
                                        }

                                        Helper.ConsoleLog(result);
                                        if (!result) {
                                            Helper.ConsoleLog("Cash Out fail please check data !!!");
                                            return;
                                        }

                                        Helper.ConsoleLog("Cash Type 6 Success!!");

                                    })
                                }
                            }
                        }

                        paraclinicalModel.UpdateServiceFromHis(4, condition, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true, {});
                        })
                    })
                })
            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    ReturnURLFromPACV1: async function (req, res) {
        try {
            var params = req.params || {};
            if (!params.id)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })
            console.log("params.id ", params.id)
            var id = parseInt(params.id);
            var paraclinical = await paraclinicalModel.Model.findOne({ 'services.pac_result.risData.images.id': id });
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });

            var imageObj = {}

            for (var i = 0; i < paraclinical.services[0].pac_result.risData.images.length; i++) {
                if (paraclinical.services[0].pac_result.risData.images[i].id == id) {
                    imageObj = paraclinical.services[0].pac_result.risData.images[i];
                    break;
                }
            }

            var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
            if (!result)
                return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
            var url = Config.url_server + "/paraclinical/pac/image/" + id + "?key=" + pac_server.key
                + "&token=" + encodeURIComponent(result.token);

            var dataResult = {
                url: url
            }

            //console.log("url ",url);

            Helper.successHandler(res, true, 200, dataResult)
        } catch (ex) {
            console.log(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    ForwardStreamImageFromPac: async function (req, res, next) {
        try {
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id || !query.key || !query.token)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })

            var id = parseInt(params.id);
            var imageObj = await ReturnImageFormImageID(id);
            if (!imageObj)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });

            //console.log("token ",  query.token);
            // find paraclinical 
            var para = await paraclinicalModel.Model.findOne({ _id: params.id });
            var url = pac_server.url + imageObj.url + "?key=" + query.key + "&token=" + query.token;
            if (para.pac_result_v2) {
                var server = '192.168.1.233:8380';
                var key = 'UVv82EnMP008LB7h';
                var secret = 'd9737d97efe1fdd7446156b69ce4b3a0c21c86';
                if (para.pac_result_v2.modality == 'LAB') {
                    //var url = server + para.pac_result_v2.labData.reportUrl + "?key=" + key + "&secret=" + secret;
                    var url = para.pac_result_v2.labData.reportUrl;
                } else {
                    //var url = server + para.pac_result_v2.risData.reportUrl + "?key=" + key + "&secret=" + secret;
                    var url = para.pac_result_v2.risData.reportUrl;
                }
            }

            //console.log(url);   
            //request.get(url).pipe(res);
            ThirdPartyApi['hong_duc'].requestPacPipe(res, url);
        } catch (ex) {
            console.log(ex);
            Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' })
        }
    },
    ReturnURLReportFromPACV1: async function (req, res, next) {
        logController.funcName = "ReturnURLReportFromPACV1";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call ReturnURLReportFromPACV1!!!", logObj);
        try {
            var params = req.params || {};
            var user = req.user;
            if (!params.id)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })
            var id = parseInt(params.id)

            // V1
            var paraclinical = await ReturnPDFFromID(id);
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });


            var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
            if (!result)
                return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
            var url = Config.url_server + "/paraclinical/pac/pdf/" + id + "?key=" + pac_server.key
                + "&token=" + encodeURIComponent(result.token);

            // var result =.
            var dataResult = {
                url: url
            }
            //console.log("url ",url);
            Helper.successHandler(res, true, 200, dataResult)
        } catch (ex) {
            console.log(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    ForwardStreamPDFFromPac: async function (req, res, next) {
        try {
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id || !query.key || (!query.token && !query.secret))
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })

            var id = parseInt(params.id);
            var paraclinical = await ReturnPDFFromID(id);
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });

            // V1
            var report_path = paraclinical.services[0].pac_result.labData ? paraclinical.services[0].pac_result.labData.reportUrl.url : paraclinical.services[0].pac_result.risData.reportUrl.url
            //var url = pac_server.url + report_path + "?key=" + query.key + "&token=" + query.token;
            var url = report_path;
            var para = await paraclinicalModel.Model.findOne({ _id: params.id });
            //var url = pac_server.url + imageObj.url + "?key=" + query.key + "&token=" + query.token;
            var url = imageObj.url;

            //request.get(url).pipe(res);
            ThirdPartyApi['hong_duc'].requestPacPipe(res, url);
        } catch (ex) {
            console.log(ex);
            Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' })
        }
    },
    GetConclude: async function (req, res, next) {
        Constant.CACHE_PDF;
        var params = req.params;
        var query = req.query || {};
        if (!params || !params.id)
            return Helper.successHandler(
                res,
                false,
                500,
                {},
                ErrUtil.GetERR("InvalidFormat")
            );

        var paraclinical = await paraclinicalModel.Model.findOne({
            _id: params.id
        });
        if (!paraclinical)
            return Helper.successHandler(
                res,
                false,
                500,
                {},
                ErrUtil.GetERR("IdInvalid")
            );

        if (!query.seen_file) {
            return Helper.successHandler(res, true, 200, {
                url:
                    Config.url_server +
                    "/paraclinical/his/conclude/" +
                    paraclinical._id +
                    "?seen_file=true"
            });
        }

        var order = await OrderModel.Model.findOne({ _id: paraclinical.order });
        if (!order)
            return Helper.successHandler(
                res,
                false,
                500,
                {},
                ErrUtil.GetERR("IdInvalid")
            );

        var lastestTime = null;
        var arrNotiTime = order.noti_conclude;
        arrNotiTime = arrNotiTime.sort((pre, nex) => {
            return nex.time - pre.time;
        });

        if (arrNotiTime && arrNotiTime.length > 0)
            lastestTime = arrNotiTime[0].time;

        if (Constant.IS_CACHE_PDF) {
            if (lastestTime) {
                console.log("lastestTime ", lastestTime);

                var pathfile = path.join(
                    Constant.CACHE_PDF,
                    paraclinical._id.toString() + ".pdf"
                );
                console.log(" pathfile ", pathfile);
                if (fs.existsSync(pathfile)) {
                    var fileInfo = fs.statSync(pathfile);
                    if (fileInfo["ctime"] < lastestTime) {
                        var result = await RenderPDF(paraclinical, true);
                        var writable = fs.createWriteStream(pathfile);
                        result.pipe(writable);
                        result.on("data", chunk => {
                            writable.write(chunk);
                        });
                        result.on("end", () => {
                            writable.end();
                            var readStream = fs.createReadStream(pathfile);
                            // var stat = fs.statSync(pathfile);
                            // res.setHeader('Content-Length', stat.size);
                            // readStream.on('end', function () {
                            //     res.end(); //end write stream manually when readstream ends
                            // })
                            readStream.pipe(res);
                        });
                    } else {
                        console.log("Load cache");
                        var rstream = fs.createReadStream(pathfile);
                        // var stat = fs.statSync(pathfile);
                        // res.setHeader('Content-Length', stat.size);

                        // rstream.on('end', function () {
                        //     res.end(); //end write stream manually when readstream ends
                        // })

                        rstream.pipe(res);
                    }
                } else {
                    let dataRequest = await RenderPDF(paraclinical, true);
                    //   let body = [];
                    //   result.on('data', data => body.push(data));

                    let stream = request({
                        url: Constant.SERVER_REPORT + "/pdf",
                        method: "POST",
                        body: dataRequest,
                        json: true
                    }).pipe(fs.createWriteStream(pathfile));
                    stream.on("finish", function () {
                        let readStream = fs.createReadStream(pathfile);
                        readStream.pipe(res);
                    });

                    // return request(
                    //   {
                    //     url: "http://localhost:3300/pdf",
                    //     method: "POST",
                    //     body: dataRequest,
                    //     json: true
                    //   },
                    //   function(error, response, body) {
                    //     if (error) {
                    //       return console.error("failed:", error);
                    //     }
                    //     let writable = fs.createWriteStream(pathfile);
                    //     body.on("data", data => {
                    //       console.log("downloading....");
                    //     });
                    //     body.on("end", () => {
                    //       console.log("finished....");
                    //     });
                    //     writable.write(body);
                    //     writable.end();
                    //     let readStream = fs.createReadStream(pathfile);
                    //     readStream.pipe(res);
                    //     // Object.keys(response.body).forEach(key => {
                    //     //   console.log("key", key);
                    //     // });
                    //     // body.stream.readable.on("data", data => {
                    //     //   writable.write(data);
                    //     // });
                    //     // body.stream.readable.on("close", () => {
                    //     //   writable.end();
                    // let readStream = fs.createReadStream(pathfile);
                    // readStream.pipe(res);
                    //     // });
                    //   }
                    // );

                    //   var writable = fs.createWriteStream(pathfile);
                    //   var buf = Buffer.from(result, "utf8");
                    //   writable.write(buf);
                    //   result.pipe(writable);
                    //   result.on("data", chunk => {
                    //     writable.write(chunk);
                    //   });
                    //   result.on("end", () => {
                    //     writable.end();
                    //     // var readStream = fs.createReadStream(pathfile);
                    //     // // var stat = fs.statSync(pathfile);
                    //     // // res.setHeader('Content-Length', stat.size);
                    //     // // readStream.on('end', function () {
                    //     // //     res.end(); //end write stream manually when readstream ends
                    //     // // })
                    //     // readStream.pipe(res);
                    //   });
                    // setTimeout(function() {
                    //   let readStream = fs.createReadStream(pathfile);
                    //   readStream.pipe(res);
                    // }, 0);
                }

                //console.log("fileInfo ==",fileInfo);

                //     // Re render file

                //console.log("result ",result);
                //var test1 = fs.writeFileSync('test.txt',result);
            }
        } else {
            let dataRequest = await RenderPDF(paraclinical, true);
            return request({
                url: Constant.SERVER_REPORT + "/pdf",
                method: "POST",
                body: dataRequest,
                json: true
            }).pipe(res);
            // stream.on("finish", function() {
            //   let readStream = fs.createReadStream(pathfile);
            //   readStream.pipe(res);
            // });
        }
    },
    GetConclude2: async function (req, res, next) {
        try {
            Constant.CACHE_PDF;
            var params = req.params;
            var query = req.query || {};
            if (!params || !params.id)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            var paraclinical = await paraclinicalModel.Model.findOne({ _id: params.id });
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));

            if (!query.seen_file) {
                return Helper.successHandler(res, true, 200, {
                    url: Config.url_server + '/paraclinical/his/conclude/' + paraclinical._id + '?seen_file=true'
                })
            }

            var order = await OrderModel.Model.findOne({ _id: paraclinical.order });
            if (!order)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));



            var lastestTime = null;
            var arrNotiTime = order.noti_conclude;
            arrNotiTime = arrNotiTime.sort((pre, nex) => {
                return nex.time - pre.time;
            })

            console.log("arrNotiTime ", arrNotiTime);

            if (arrNotiTime && arrNotiTime.length > 0)
                lastestTime = arrNotiTime[0].time;

            if (Constant.IS_CACHE_PDF) {
                if (lastestTime) {
                    console.log("lastestTime ", lastestTime);

                    var pathfile = path.join(Constant.CACHE_PDF, paraclinical._id.toString() + '.pdf');
                    console.log(" pathfile ", pathfile);
                    if (fs.existsSync(pathfile)) {
                        var fileInfo = fs.statSync(pathfile)
                        if (fileInfo['ctime'] < lastestTime) {
                            var result = await RenderPDF(paraclinical, true)
                            var writable = fs.createWriteStream(pathfile);
                            result.pipe(writable);
                            result.on('data', (chunk) => {
                                writable.write(chunk);
                            });
                            result.on('end', () => {
                                writable.end();
                                var readStream = fs.createReadStream(pathfile);
                                // var stat = fs.statSync(pathfile);
                                // res.setHeader('Content-Length', stat.size);
                                // readStream.on('end', function () {
                                //     res.end(); //end write stream manually when readstream ends
                                // })
                                readStream.pipe(res);
                            });
                        } else {
                            console.log("Load cache")
                            var rstream = fs.createReadStream(pathfile)
                            // var stat = fs.statSync(pathfile);
                            // res.setHeader('Content-Length', stat.size);

                            // rstream.on('end', function () {
                            //     res.end(); //end write stream manually when readstream ends
                            // })

                            rstream.pipe(res);
                        }
                    } else {
                        var result = await RenderPDF(paraclinical, true)
                        var writable = fs.createWriteStream(pathfile);

                        result.pipe(writable);
                        result.on('data', (chunk) => {
                            writable.write(chunk);
                        });
                        result.on('end', () => {
                            writable.end();
                            var readStream = fs.createReadStream(pathfile);
                            // var stat = fs.statSync(pathfile);
                            // res.setHeader('Content-Length', stat.size);
                            // readStream.on('end', function () {
                            //     res.end(); //end write stream manually when readstream ends
                            // })
                            readStream.pipe(res);
                        });
                    }

                    //console.log("fileInfo ==",fileInfo);

                    //     // Re render file 

                    //console.log("result ",result);
                    //var test1 = fs.writeFileSync('test.txt',result);

                }
            } else {
                var result = await RenderPDF(paraclinical, true)
                result.pipe(res)
            }

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'))
        }
    },
    ReturnURLReportFromPACV2: async function (req, res, next) {
        try {
            var params = req.params || {};
            if (!params.id)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })
            var id = parseInt(params.id)

            var paraclinical = await ReturnPDFFromIDV2(id);
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });


            var url = '';
            if (paraclinical.pac_result_v2) {
                if (id == 1){
                    url = "http://www.africau.edu/images/default/sample.pdf"
                }else
                url = Config.url_server + "/paraclinical/pac/v2/pdf/" + id
            }

            // var result =.
            var dataResult = {
                url: url + "?time=" + (new Date()).getTime()
            }

            Helper.successHandler(res, true, 200, dataResult);
        } catch (ex) {
            console.error(ex)
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'))
        }
    },
    ForwardStreamPdfPACV2: async function (req, res, next) {
        try {
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })

            var id = parseInt(params.id);
            var paraclinical = await ReturnPDFFromIDV2(id);
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });

            var url = ""
            let serverPac = ""
            let secretPac = ""
            let keyPac = ""

            if (paraclinical.source && paraclinical.source == 'drkhoa') {
                serverPac = ConstApp.PAC_API['drkhoa'].url;
                secretPac = ConstApp.PAC_API['drkhoa'].secret;
                keyPac = ConstApp.PAC_API['drkhoa'].key;
            } else {
                serverPac = ConstApp.PAC_API['hong_duc'].url;
                secretPac = ConstApp.PAC_API['hong_duc'].secret;
                keyPac = ConstApp.PAC_API['hong_duc'].key;
            }
            //serverPac = "http://cls.onehealth.vn:8380";
            if (paraclinical.pac_result_v2) {
                if (paraclinical.pac_result_v2.modality == 'LAB') {
                    //url = serverPac + paraclinical.pac_result_v2.labData.reportUrl.url + "?key=" + keyPac + "&secret=" + secretPac;
                    url = paraclinical.pac_result_v2.labData.reportUrl.url;
                } else {
                    //url = serverPac + paraclinical.pac_result_v2.risData.reportUrl.url + "?key=" + keyPac + "&secret=" + secretPac;
                    url = paraclinical.pac_result_v2.risData.reportUrl.url;
                }
            }

            if (url == "")
                return Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));

            //request.get(url).pipe(res);
            ThirdPartyApi[paraclinical.source].requestPacPipe(res, url);
        } catch (ex) {
            console.log(ex);
            Helper.successHandle(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' })
        }
    },
    ForwardStreamImageFromPacV2: async function (req, res, next) {
        try {
            var params = req.params || {};
            var query = req.query || {}
            if (!params.id)
                return Helper.successHandler(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })

            var id = parseInt(params.id);
            var imageObj = await ReturnImageFormImageIDV2(id);
            if (!imageObj)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });
            if (imageObj.source && imageObj.source == 'drkhoa') {
                serverPac = ConstApp.PAC_API['drkhoa'].url;
                secretPac = ConstApp.PAC_API['drkhoa'].secret;
                keyPac = ConstApp.PAC_API['drkhoa'].key;
            } else {
                serverPac = ConstApp.PAC_API['hong_duc'].url;
                secretPac = ConstApp.PAC_API['hong_duc'].secret;
                keyPac = ConstApp.PAC_API['hong_duc'].key;
            }
            //var url = serverPac + imageObj.url + "?key=" + keyPac  + "&secret=" + secretPac;

            //console.log(url);   
            //request.get(url).pipe(res);
            ThirdPartyApi[imageObj.source].requestPacPipe(res, imageObj.url);
        } catch (ex) {
            console.log(ex);
            Helper.successHandler(res, true, 500, {}, { name: 'ProblemData', staus: 500, message: 'Problem with data' })
        }
    },
    ReturnURLFromPACV2: async function (req, res) {
        try {
            var params = req.params || {};
            if (!params.id)
                return Helper.successHandle(res, false, 422, {}, { name: 'InvalidFormat', status: 422, message: 'Request invalid format' })

            var id = parseInt(params.id);
            var paraclinical = await paraclinicalModel.Model.findOne({ 'pac_result_v2.risData.images.id': id });
            if (!paraclinical)
                return Helper.successHandler(res, false, 500, {}, { name: 'ParaclinicalInvalid', status: 422, message: 'Paraclinical Invalid' });

            var imageObj = {}

            for (var i = 0; i < paraclinical.pac_result_v2.risData.images.length; i++) {
                if (paraclinical.pac_result_v2.risData.images[i].id == id) {
                    imageObj = paraclinical.pac_result_v2.risData.images[i];
                    break;
                }
            }

            var result = await TokenSecurity.JavaCryptoWithPromise(pac_server.secret, paraclinical.services[0]._id);
            if (!result)
                return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })

            var url = Config.url_server + "/paraclinical/pac/v2/image/" + id
            var dataResult = {
                url: url
            }

            //console.log("url ",url);

            Helper.successHandler(res, true, 200, dataResult)
        } catch (ex) {
            console.log(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
}

module.exports = ParaclinicalController;

async function ReturnImageFormImageID(id) {
    var paraclinical = await paraclinicalModel.Model.findOne({ 'services.pac_result.risData.images.id': id });
    if (!paraclinical)
        return false

    var imageObj = {}

    for (var i = 0; i < paraclinical.services[0].pac_result.risData.images.length; i++) {
        if (paraclinical.services[0].pac_result.risData.images[i].id == id) {
            imageObj = paraclinical.services[0].pac_result.risData.images[i];
            break;
        }
    }

    return imageObj;
}

async function ReturnPDFFromID(id) {
    var paraclinical = await paraclinicalModel.Model.findOne({ $or: [{ 'services.pac_result.risData.reportUrl.id': id }, { 'services.pac_result.labData.reportUrl.id': id }] });
    if (!paraclinical)
        return false;

    return paraclinical;
}

async function CheckExistAndCreateProfile(userId) {
    if (!userId)
        return false;

    var user = await userModel.Model.findOne({ _id: userId });
    if (!user)
        return false

    var strSex = user.sex == 1 ? 'male' : 'female'
    var profilePrimary = await ProfileModel.Model.findOne({ user: userId, first_name: user.first_name, last_name: user.last_name, birthday: user.birthday, sex: strSex });
    if (!profilePrimary) {
        var newProfile = new ProfileModel.Model({
            user: user._id,
            sex: user.sex == 1 ? 'male' : 'female',
            first_name: user.first_name,
            last_name: user.last_name,
            birthday: user.birthday,
            names: [user.last_name + ' ' + user.first_name],
            phones: [user.username],
            location: {
                address: user.address,
                province: user.province,
                district: user.district,
                ward: user.ward
            }
        });

        profilePrimary = await ProfileModel.Model.create(newProfile);

    }

    console.log("profilePrimary ", profilePrimary)
    return profilePrimary;

}

async function OrderUpdateOrCreate(userId, paraclinicalId, paymentType = 'postpaid') {
    try {
        if (!userId || !paraclinicalId)
            return false;

        var condition = {
            user: userId,
            categoryType: 'request_paraclinical',
            $or: [{
                order_status: 'draft'
            }, {
                order_status: 'wait_regis'
            }],
            delete: { $ne: 1 },
            payment_type: 1 // postpaid
        }
        if (paymentType == "prepay")
            condition.payment_type = 2;

        var orderReturn = null;
        var order = await OrderModel.Model.findOne(condition);
        var paraclinical = await paraclinicalModel.Model.findOne({ _id: paraclinicalId })
        var invoice = await InvoiceModel.Model.findOne({ _id: paraclinical.invoice });
        var profile = await ProfileModel.Model.findOne({ _id: paraclinical.profile });
        var user = await userModel.Model.findOne({ _id: paraclinical.patient })
        // Default payment = 'postpaid'
        console.log("Order ===", order);
        if (!order) {
            var newOrder = new OrderModel.Model({
                profile: paraclinical.profile,
                order_status: 'wait_regis',
                paraclinicals: [paraclinical._id],
                categoryType: 'request_paraclinical',
                user: paraclinical.patient,
                total_credit: invoice.totalCredit,
                total_money: invoice.totalCredit,
                amount: invoice.totalCredit,
                discount: 0,
                money_per_credit: 1,
                payment_type: condition.payment_type || 1,
                phone: (profile.phones && profile.phones.length > 0) ? profile.phones[0] : user.username,
                first_name: profile.first_name || user.first_name,
                last_name: profile.last_name || user.last_name,
                location: {
                    address: (profile.location && profile.location.address) ? profile.location.address : user.address,
                    district: (profile.location && profile.location.district) ? profile.location.district : user.location.district,
                    province: (profile.location && profile.location.province) ? profile.location.province : user.location.province,
                    ward: (profile.location && profile.location.ward) ? profile.location.ward : user.location.ward
                }
            })

            orderReturn = await OrderModel.Model.create(newOrder);
            // Create Invoice 
            var newInvoice = InvoiceModel.Model({
                cashType: 'out',
                invoiceType: 'service',
                user: orderReturn.user,
                creator: orderReturn.user,
                order: orderReturn._id,
                originMoney: invoice.originMoney,
                originCredit: invoice.originCredit,
                discountMoney: invoice.discountMoney,
                discountCredit: invoice.discountCredit,
                totalCredit: invoice.totalCredit,
                totalMoney: invoice.totalMoney,
                virtual: true,
                sub_invs: [invoice._id]
            })

            if (paymentType == 'prepay')
                newInvoice.payment = 'prepay';

            var createdInvoice = await InvoiceModel.Model.create(newInvoice);
            var orderReturn = await OrderModel.Model.findOneAndUpdate({ _id: orderReturn._id }, { $set: { invoice: createdInvoice._id } })
        } else {
            var invoiceOrder = await InvoiceModel.Model.findOne({ _id: order.invoice }).then();
            orderReturn = await OrderModel.Model.findOneAndUpdate({ _id: order._id }, {
                $addToSet: {
                    paraclinicals: paraclinical._id
                },
                $set: {
                    total_credit: order.total_credit + invoice.totalCredit,
                    amount: order.amount + invoice.totalCredit,
                    total_money: order.amount + invoice.totalCredit
                }
            }, { new: true })

            if (invoiceOrder) {
                invoiceOrder.originCredit += invoice.totalCredit
                invoiceOrder.originMoney += invoice.totalMoney;
                invoiceOrder.discountMoney += invoice.discountMoney;
                invoiceOrder.discountCredit += invoice.discountCredit;
                invoiceOrder.totalCredit += invoice.totalCredit;
                invoiceOrder.totalMoney += invoice.totalMoney;
                invoiceOrder.sub_invs.push(invoice._id);
                invoiceOrder.save();
            }
        }

        //console.log("orderReturn == ", orderReturn);

        return orderReturn
    } catch (ex) {
        console.log(ex);
        return false
    }
}

function RenderPDF1(paraclinical, isStream) {
    console.log("Render PDF")
    return new Promise(async (resolve, reject) => {
        var serverRender = Constant.SERVER_REPORT
        var route = '/pdf';
        var exportData = {};
        if (paraclinical.services.length > 0 && paraclinical.services[0].his_conclude) {
            var profile = await ProfileModel.Model.findOne({ _id: paraclinical.profile });
            var conclude = paraclinical.services[0].his_conclude.data;
            var address = ""
            var symbol = "";
            if (profile) {
                if (profile.location.address) {
                    address += symbol + profile.location.address;
                    symbol = ", "
                }

                if (profile.location.ward) {
                    address += symbol + profile.location.ward.vi_name;
                    symbol = ", "
                }

                if (profile.location.district) {
                    address += symbol + profile.location.district.vi_name;
                    symbol = ", "
                }

                if (profile.location.province) {
                    address += symbol + profile.location.province.vi_name;
                    symbol = ", "
                }


            }

            exportData = {
                date: moment().format('DD/MM/YYYY hh:mm'),
                patient: {
                    name: profile.name || (profile.last_name + ' ' + profile.first_name),
                    is_male: profile.sex == 'male' ? true : false,
                    is_female: profile.sex == 'female' ? true : false,
                    birthday: moment(profile.birthday).format('DD/MM/YYYY'),
                    age: moment().diff(moment(profile.birthday), 'years'),
                    phone: profile.phone,
                    address: address,
                    patient_code: profile.his_profile.patient_code
                },
                data: {}
            }

            const headerKhamnoi = [{ name: 'Chi tiết' }, { name: 'Phân loại' }, { name: 'Kết luận' }]
            const headerKham = [{ name: 'Loại kiểm tra' }, { name: 'Chi tiết' }]
            conclude.forEach(item => {
                var content = JSON.parse(item.content);
                if (item.type == 'tieu_su') {
                    exportData.data.tieu_su = {
                        tieu_su: content.tieu_su,
                    }
                }

                if (item.type == 'kham_tl') {
                    exportData.data.kham_the_luc = content;
                    exportData.data.kham_the_luc.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_noi') {
                    exportData.data.kham_noi = content;
                    exportData.data.kham_noi.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_ngoai') {
                    exportData.data.ngoai_khoa = content;
                    exportData.data.ngoai_khoa.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_san') {
                    exportData.data.san_khoa = content;
                    exportData.data.san_khoa.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_mat') {
                    exportData.data.kham_mat = content;
                    exportData.data.kham_mat.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_tmh') {
                    exportData.data.kham_tmh = content;
                    exportData.data.kham_tmh.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_rhm') {
                    exportData.data.kham_rhm = content;
                    exportData.data.kham_rhm.bac_si = item.doctor_name;
                }

                if (item.type == 'kham_da_lieu') {
                    exportData.data.kham_da_lieu = content;
                    exportData.data.kham_da_lieu.bac_si = item.doctor_name;
                }

                if (item.type == 'can_lam_san') {
                    exportData.data.can_lam_san = content;
                    exportData.data.can_lam_san.bac_si = item.doctor_name;
                }

                if (item.type == 'ket_luan') {
                    exportData.data.ket_luan = content;
                    exportData.data.ket_luan.bac_si = item.doctor_name;
                }
            })
        }

        // Render data ta
        // var exportData = {
        //     date : '26/11/2018 10:00', 
        //     patient : {
        //         name : 'Phạm Hoàng Mình Phú',
        //         sex : 'male',
        //         birthday : '24/01/1991',
        //         phone : '0904531347',
        //         address : "419/1 Nguyển Kiệm ",
        //         patient_code : '312312',
        //         age : 27,
        //         is_male :true,
        //         is_female: false,

        //     },
        //     data : {
        //         tieu_su :{
        //             tieu_su : "tieu su"
        //         },
        //         kham_noi:{
        //             bac_si : "Nguyen Van A",
        //             tuan_hoan : "Tuần hoàn",
        //             phan_loai_tuan_hoan : 1,
        //             ho_hap : "Hô hấp",
        //             phan_loai_ho_hap: 1,
        //             tieu_hoa : "Tiêu hóa",
        //             phan_loai_tieu_hoa : 1,
        //             than_tiet_nieu : "Thận tiết niệu",
        //             pha_loai_than_tiet_nieu : 1,
        //             co_xuong_khop : "Cơ xương khớp",
        //             phan_loai_co_xuong_khop : 1,
        //             than_kinh : "Thần kinh",
        //             phan_loai_than_kinh : 1,
        //             tam_than : "Tâm thần",
        //             phan_loai_tam_than : 1
        //         },
        //         ngoai_khoa: {
        //             bac_si : "Nguyen Van A",
        //             chan_doan : "",
        //             phan_loai : 1
        //         },
        //         san_khoa : {
        //             bac_si : "Nguyen Van A",
        //             phan_loai : 1
        //         },
        //         kham_the_luc : {
        //             bac_si : "Nguyen Van A",
        //             chieu_cao : "173",
        //             can_nang : 65,
        //             chi_so_bmi : "",
        //             mach : 100,
        //             huyet_ap : 1,
        //             phan_loai: 1
        //         },
        //         kham_mat : {
        //             bac_si : "Nguyen Van A",
        //             mp_khong_kinh : 10,
        //             mp_co_kinh: 10,
        //             mt_khong_kinh: 10,
        //             mt_co_kinh : 10,
        //             benh_ve_mat: "",
        //             phan_loai : 1
        //         },
        //         kham_tmh : {
        //             bac_si : "Nguyen Van A",
        //             trai_noi_thuong : 10,
        //             trai_noi_tham : 10,
        //             phai_noi_thuong : 10,
        //             phai_noi_tham : 10,
        //             benh_ve_tmh : "",
        //             phan_loai : 1
        //         },
        //         kham_rhm : {
        //             bac_si : "Nguyen Van A",
        //             ham_tren : "asd ",
        //             ham_duoi : "ham duoi",
        //             benh_ve_rhm : "",
        //             phan_loai : ""
        //         },
        //         kham_da_lieu : {
        //             bac_si : "Nguyen Van A",
        //             chan_doan : "",
        //             phan_loai : 1
        //         },
        //         can_lam_san : {
        //             bac_si : "Nguyen Van A",
        //             ket_qua : "",
        //             danh_gia : ""
        //         },
        //         ket_luan :{
        //             bac_si : "Nguyen Van A",
        //             phan_loai : 1,
        //             benh_tet : ""
        //         }

        //     }
        // }

        var dataRequest = {
            template: 'conclude',
            data: exportData
        }
        // Stream file 
        if (isStream) {
            request({
                // url: serverRender + route + "?get_data=true",
                url: serverRender + route,
                method: 'POST',
                body: dataRequest,
                json: true
            }).on('response', function (resp) {
                resp.pause();
                resolve(resp);
            })
        } else {
            request({
                url: serverRender + route + "?get_data=true",
                // url: serverRender + route ,
                method: 'POST',
                body: dataRequest,
                json: true
            }, function (err, body, resp) {
                if (err)
                    return reject(err);

                resolve(resp);
            })
        }

    })
}

function RenderPDF(paraclinical, isStream) {
    return new Promise(async (resolve, reject) => {
        var serverRender = Constant.SERVER_REPORT;
        var route = "/pdf";
        var exportData = {};
        if (
            paraclinical.services.length > 0 &&
            paraclinical.services[0].his_conclude
        ) {
            var profile = await ProfileModel.Model.findOne({
                _id: paraclinical.profile
            });
            var conclude = paraclinical.services[0].his_conclude.data;
            var address = "";
            var symbol = "";
            if (profile) {
                if (profile.location.address) {
                    address += symbol + profile.location.address;
                    symbol = ", ";
                }

                if (profile.location.ward) {
                    address += symbol + profile.location.ward.vi_name;
                    symbol = ", ";
                }

                if (profile.location.district) {
                    address += symbol + profile.location.district.vi_name;
                    symbol = ", ";
                }

                if (profile.location.province) {
                    address += symbol + profile.location.province.vi_name;
                    symbol = ", ";
                }
            }

            exportData = {
                date: moment().format("DD/MM/YYYY hh:mm"),
                patient: {
                    name: profile.name || profile.last_name + " " + profile.first_name,
                    is_male: profile.sex == "male" ? true : false,
                    is_female: profile.sex == "female" ? true : false,
                    birthday: moment(profile.birthday).format("DD/MM/YYYY"),
                    age: moment().diff(moment(profile.birthday), "years"),
                    phone: profile.phone,
                    address: address,
                    patient_code: profile.his_profile.patient_code
                },
                data: {}
            };

            const headerKhamnoi = [
                { name: "Chi tiết" },
                { name: "Phân loại" },
                { name: "Kết luận" }
            ];
            const headerKham = [{ name: "Loại kiểm tra" }, { name: "Chi tiết" }];
            conclude.forEach(item => {
                var content = JSON.parse(item.content);
                if (item.type == "tieu_su") {
                    exportData.data.tieu_su = {
                        tieu_su: content.tieu_su
                    };
                }

                if (item.type == "kham_tl") {
                    exportData.data.kham_the_luc = content;
                    exportData.data.kham_the_luc.bac_si = item.doctor_name;
                }

                if (item.type == "kham_noi") {
                    exportData.data.kham_noi = content;
                    exportData.data.kham_noi.bac_si = item.doctor_name;
                }

                if (item.type == "kham_ngoai") {
                    exportData.data.ngoai_khoa = content;
                    exportData.data.ngoai_khoa.bac_si = item.doctor_name;
                }

                if (item.type == "kham_san") {
                    exportData.data.san_khoa = content;
                    exportData.data.san_khoa.bac_si = item.doctor_name;
                }

                if (item.type == "kham_mat") {
                    exportData.data.kham_mat = content;
                    exportData.data.kham_mat.bac_si = item.doctor_name;
                }

                if (item.type == "kham_tmh") {
                    exportData.data.kham_tmh = content;
                    exportData.data.kham_tmh.bac_si = item.doctor_name;
                }

                if (item.type == "kham_rhm") {
                    exportData.data.kham_rhm = content;
                    exportData.data.kham_rhm.bac_si = item.doctor_name;
                }

                if (item.type == "kham_da_lieu") {
                    exportData.data.kham_da_lieu = content;
                    exportData.data.kham_da_lieu.bac_si = item.doctor_name;
                }

                if (item.type == "can_lam_san") {
                    exportData.data.can_lam_san = content;
                    exportData.data.can_lam_san.bac_si = item.doctor_name;
                }

                if (item.type == "ket_luan") {
                    exportData.data.ket_luan = content;
                    exportData.data.ket_luan.bac_si = item.doctor_name;
                }
            });
        }

        // Render data ta
        // var exportData = {
        //     date : '26/11/2018 10:00',
        //     patient : {
        //         name : 'Phạm Hoàng Mình Phú',
        //         sex : 'male',
        //         birthday : '24/01/1991',
        //         phone : '0904531347',
        //         address : "419/1 Nguyển Kiệm ",
        //         patient_code : '312312',
        //         age : 27,
        //         is_male :true,
        //         is_female: false,

        //     },
        //     data : {
        //         tieu_su :{
        //             tieu_su : "tieu su"
        //         },
        //         kham_noi:{
        //             bac_si : "Nguyen Van A",
        //             tuan_hoan : "Tuần hoàn",
        //             phan_loai_tuan_hoan : 1,
        //             ho_hap : "Hô hấp",
        //             phan_loai_ho_hap: 1,
        //             tieu_hoa : "Tiêu hóa",
        //             phan_loai_tieu_hoa : 1,
        //             than_tiet_nieu : "Thận tiết niệu",
        //             pha_loai_than_tiet_nieu : 1,
        //             co_xuong_khop : "Cơ xương khớp",
        //             phan_loai_co_xuong_khop : 1,
        //             than_kinh : "Thần kinh",
        //             phan_loai_than_kinh : 1,
        //             tam_than : "Tâm thần",
        //             phan_loai_tam_than : 1
        //         },
        //         ngoai_khoa: {
        //             bac_si : "Nguyen Van A",
        //             chan_doan : "",
        //             phan_loai : 1
        //         },
        //         san_khoa : {
        //             bac_si : "Nguyen Van A",
        //             phan_loai : 1
        //         },
        //         kham_the_luc : {
        //             bac_si : "Nguyen Van A",
        //             chieu_cao : "173",
        //             can_nang : 65,
        //             chi_so_bmi : "",
        //             mach : 100,
        //             huyet_ap : 1,
        //             phan_loai: 1
        //         },
        //         kham_mat : {
        //             bac_si : "Nguyen Van A",
        //             mp_khong_kinh : 10,
        //             mp_co_kinh: 10,
        //             mt_khong_kinh: 10,
        //             mt_co_kinh : 10,
        //             benh_ve_mat: "",
        //             phan_loai : 1
        //         },
        //         kham_tmh : {
        //             bac_si : "Nguyen Van A",
        //             trai_noi_thuong : 10,
        //             trai_noi_tham : 10,
        //             phai_noi_thuong : 10,
        //             phai_noi_tham : 10,
        //             benh_ve_tmh : "",
        //             phan_loai : 1
        //         },
        //         kham_rhm : {
        //             bac_si : "Nguyen Van A",
        //             ham_tren : "asd ",
        //             ham_duoi : "ham duoi",
        //             benh_ve_rhm : "",
        //             phan_loai : ""
        //         },
        //         kham_da_lieu : {
        //             bac_si : "Nguyen Van A",
        //             chan_doan : "",
        //             phan_loai : 1
        //         },
        //         can_lam_san : {
        //             bac_si : "Nguyen Van A",
        //             ket_qua : "",
        //             danh_gia : ""
        //         },
        //         ket_luan :{
        //             bac_si : "Nguyen Van A",
        //             phan_loai : 1,
        //             benh_tet : ""
        //         }

        //     }
        // }

        var dataRequest = {
            template: "conclude",
            data: exportData
        };
        // Stream file
        if (isStream) {
            //   request({
            //     // url: serverRender + route + "?get_data=true",
            //     url: serverRender + route,
            //     method: "POST",
            //     body: dataRequest,
            //     json: true
            //   }).on("response", function(resp) {
            //     // resp.pause();
            //     resolve(resp);
            //   });
            resolve(dataRequest);
            //   request(
            //     {
            //       url: "http://localhost:3300" + route,
            //       // url: serverRender + route ,
            //       method: "POST",
            //       body: dataRequest,
            //       json: true
            //     },
            //     function(err, body, resp) {
            //       if (err) return reject(err);
            //       resolve(resp);
            //     }
            //   );
        } else {
            request(
                {
                    url: serverRender + route + "?get_data=true",
                    method: "POST",
                    body: dataRequest,
                    json: true
                },
                function (err, body, resp) {
                    if (err) return reject(err);
                    resolve(resp);
                }
            );
        }
    });
}

function IsJsonString(str) {
    try {
        JSON.parse(str);
    } catch (e) {
        return false;
    }
    return true;
}

async function ReturnImageFormImageIDV2(id) {
    var paraclinical = await paraclinicalModel.Model.findOne({
        $or: [
            { 'pac_result_v2.risData.images.id': id },
            { 'pac_result_v2.labData.images.id': id }
        ]
    });
    if (!paraclinical)
        return false

    var imageObj = {}

    for (var i = 0; i < paraclinical.pac_result_v2.risData.images.length; i++) {
        if (paraclinical.pac_result_v2.risData.images[i].id == id) {
            imageObj = paraclinical.pac_result_v2.risData.images[i];
            break;
        }
    }

    if (paraclinical.source)
        imageObj,source = paraclinical.source
    return imageObj;
}

async function ReturnPDFFromIDV2(id) {
    console.log('DEBUG  ReturnPDFFromIDV2 ', id);
    let condition = {
        $or: [
            { 'pac_result_v2.risData.reportUrl.id': id },
            { 'pac_result_v2.labData.reportUrl.id': id }
        ]
    }
    console.log('DEBUG  ReturnPDFFromIDV2 condition ', condition);
    var paraclinical = await paraclinicalModel.Model.findOne(condition);
    if (!paraclinical)
        return false;

    return paraclinical;
}