var moment = require('moment');
var request = require('request');
var formatCurrency = require("format-currency");
var cosntApp = require('../constant');
var Helper = require('../helper/helper')
var OHHelper = require('../helper/oh_card')
var ExportHelper = require("../helper/export_helper")
var logger = require('../helper/logger')
var Validator = require("../helper/validator");
var ErrUtil = require('../error_code');
// Model
var OHCardModel = require("../models/oh_card")
var AccountModel = require("../models/account")
var FirebaseModel = require("../models/firebase_token");
var UserModel = require('../models/user');
// Service
var OHCardService = require('../service/oh_card');
var ExchangeService = require('../service/exchangeVoucher.service');
// Transaction
var Transaction = require('../helper/transaction')
var PushNotification = require('../helper/push_notification')
var Error = require('../helper/error')
var Config = require('../config/config.json');
var mongoose = require('mongoose')
var logController = {
    funcName: "",
    fileName: "oh_card",
    type: "controller"
}
var logObj = "";
var nconf = require('nconf');
nconf.argv().env().file({ file: appRoot + '/config/config.json' });
var cosntApp = require("../constant");
var formatCurrencyOps = {
  minimumFractionDigits: cosntApp.CURRENCY
};

var OHCardController = {
    GetListAndCount: async function (req, res) {
        var owner = req.user;
        var params = await OHCardController.getOptions(req,owner)
        //console.log("params test", JSON.stringify(params))
        return OHCardModel.GetListAndCount(async (err, result) => {
            if (err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            // result.list = OHCardController.hidePinNumber(result.list)
            //console.log('result',result)
            //console.log("param export ", params);
            if (params.options.referal){
                result.list.forEach(item =>{
                    item.referal_code = params.options.referal;
                })
            }else{
                var userIds = [];
                result.list.forEach(item => {
                    if(item.user && userIds.indexOf(item.user._id) == -1)
                        userIds.push(item.user._id)
                })

                var exchangeReferal = await ExchangeService.GET_EXCHANGE({
                    owner : owner,
                    type : 'referal',
                    users : JSON.stringify(userIds)
                })

                console.log(exchangeReferal)
                if(exchangeReferal && exchangeReferal.length > 0){
                    result.list.map( item => {
                        if (item.user){
                            var exist = exchangeReferal.filter(item2 =>{
                                return item2.buyer.toString() == item.user._id.toString()
                            })
                            if (exist && exist[0])
                                item.referal_code = exist[0].promotionCode;
                        }
                       
                        return item;
                    })
                }

            }

            if (!params.options || !params.options.export) {
                return Helper.ResponseFormat(res, true, result)
            } else {
                var exportParams = params.options
                var dataExport = {
                    count: 0,
                    request_date: moment().format('DD/MM/YYYY HH:mm:ss'),
                    from: null,
                    to: null,
                    list: [],
                    report : {
                        stat : [],
                        total : 0
                    }
                }
                var report = {}

                if (exportParams.from) {
                    if (exportParams.from) {
                        dataExport.from = moment(exportParams.from).format('DD/MM/YYYY')
                    }
                }

                if (exportParams.to) {
                    if (exportParams.to) {
                        dataExport.to = moment(params.to).format('DD/MM/YYYY')
                    }
                }

                if (exportParams.use_from) {
                    if (exportParams.use_from) {
                        dataExport.from = moment(exportParams.use_from).format('DD/MM/YYYY')
                    }
                }

                if (exportParams.use_to) {
                    if (exportParams.use_to) {
                        dataExport.to = moment(exportParams.use_to).format('DD/MM/YYYY')
                    }
                }

                result.list.forEach(item => {
                    item.created_time = moment(item.created_time).format('DD/MM/YYYY hh:mm:ss');
                    if(item.use_time)
                        item.use_time = moment(item.use_time).format('DD/MM/YYYY hh:mm:ss');
                    else 
                        item.use_time = "";
                    item.str_credit = formatCurrency(item.credit, formatCurrencyOps),
                    dataExport.list.push(item);
                    if(item.status == 2){
                        if (!report[item.credit.toString()])
                            report[item.credit.toString()] = 1;
                        else 
                            report[item.credit.toString()]++
                    }
                })

                
                for(var key in report){
                    dataExport.report.stat.push({
                        key : key.toString(),
                        str_key : formatCurrency(parseInt(key),formatCurrencyOps), 
                        count : report[key],
                        str_total :formatCurrency((parseInt(report[key]) * parseInt(key)),formatCurrencyOps), 
                        total : parseInt(report[key]) * parseInt(key) 
                    })
                }

                dataExport.report.total = 0;
                dataExport.report.stat.forEach(item =>{
                    dataExport.report.total += item.total;
                })

                dataExport.report.str_total = formatCurrency(dataExport.report.total,formatCurrencyOps), 

                console.log("dataExpor ",JSON.stringify(dataExport));

                dataExport.count = result.list.length;

                if (exportParams.export == 'pdf') {
                    // name Export file
                    // @param template (String) template export
                    // @param type (String) Excel or PDF('excel','pdf')
                    console.log("export pdf")
                    var route = "/pdf?";
                    var bodyData = {
                        template: "OH_CARD_PDF",
                        data: dataExport
                    };

                    return request({
                        url: cosntApp.SERVER_REPORT + route,
                        method: "POST",
                        body: bodyData,
                        json: true
                    }).pipe(res);
                } else if (exportParams.export == 'excel') {
                    // name Export file
                    // @param template (String) template export
                    // @param type (String) Excel or PDF('excel','pdf')
                    var route = "/excel?";
                    var bodyData = {
                        template: "OH_CARD_EXCEL",
                        data: dataExport
                    };

                    return request({
                        url: cosntApp.SERVER_REPORT + route,
                        method: "POST",
                        body: bodyData,
                        json: true
                    }).pipe(res);
                }else{
                    return Helper.ResponseFormat(res, true, result)
                }
            }

        }, params.options)
    },
    GetListAndPrint: async function (req, res) {
        var params = await OHCardController.getOptions(request)
        return OHCardModel.GetListAndCount((err, result) => {
            if (err)
                return Helper.ResponseFormat(res, false, {}, Error.GetError("002"))
            // result.list = OHCardController.hidePinNumber(result.list)


        }, params.options)
    },
    ExportExcel: async function (req, res) {
        var params = await OHCardController.getOptions(request)
        params.options.filename = 'danhsach_card_oh'
        return OHCardModel.ExportExcel(result => {
            Helper.ResponseFormat(res, true, result)
        }, params.options, res)
    },
    CreateByLotNumber(req, res) {
        logController.funcName = "CreateByLotNumber";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CreateByLotNumber!!!", logObj)
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            var valid = Validator.ValidCreateByLotNumber(data);
            if (!valid.status) {
                Helper.ResponseFormat(res, false, {}, valid.error);
                return;
            }

            OHHelper.GenCodeBySeq('oh_card', 'lot_number', "", function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    Helper.ConsoleLog(err);
                    return;
                }

                if (!result) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    Helper.ConsoleLog("Fail Create");
                    return;
                }

                var lot_number = result.seq;
                OHCardService.CreateOHCardByLot(lot_number, data.quantity, data.money, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                        Helper.ConsoleLog(err);
                        return;
                    }

                    Helper.ResponseFormat(res, true, { lotNumber: lot_number });
                })
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
            logger.error(ex, logObj);
        }
    },
    CashInByOHCard(req, res) {
        logController.funcName = "CashInByOHCard";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashInByOHCard!!!", logObj)
        try {
            var body = Helper.RequestFormatBody(req);
            var data = body.one_health_msg;
            if (!data || !data.pin || !data.serial || !data.user) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"))
                return;
            }

            // Find Card
            OHCardModel.FindBySerial(data.serial, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("OH001"));
                    return;
                }
                var cardInfo = result[0];
                var hash = OHCardService.CreateHMACFromPin(data.pin, data.serial)
                if (!hash || hash != cardInfo.hash) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("OH001"));
                    return;
                }
                //Update status
                OHCardModel.UpdateByOption({ _id: cardInfo._id }, { status: 2 }, function (err, result) {
                    if (err) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                        return;
                    }

                    if (result.nModified == 0) {
                        Helper.ResponseFormat(res, false, {}, Error.GetError("OH002"));
                        return;
                    }

                    // Find Account
                    AccountModel.FindOneByUserID(data.user, function (err, result) {
                        if (err) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                            return;
                        }

                        if (result.length == 0) {
                            Helper.ResponseFormat(res, false, {}, Error.GetError("A001"));
                            return;
                        }

                        var accountInfo = result[0];
                        // Cash In
                        var cashOHCard = {
                            cash: {
                                type: 7,
                                serial: data.serial
                            },
                            value: cardInfo.credit
                        }

                        var tran_id = (new Date).getTime();
                        Transaction.CashInOut(accountInfo._id, cashOHCard, "in", tran_id, 1, function (err, result) {
                            if (err) {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                                return;
                            }

                            Helper.ResponseFormat(res, true, {})
                            // Push Notification to user
                            FirebaseModel.FindOneByUser(data.user, function (err, result) {
                                if (err) {
                                    logger.error(err, logObj);
                                    Helper.ConsoleLog(err);
                                    return
                                }

                                if (result.length == 0) {
                                    Helper.ConsoleLog("Token user not found");
                                    logger.error("Token user not found", logObj);
                                    return
                                }

                                var firebashInfo = result[0];
                                var dataNoti = {
                                    title: "Nạp tiền thành công",
                                    body: "Bạn đã nạp thành công " + cardInfo.credit + " credit vào tài khoản."
                                }

                                if (notification_message) {
                                    if (notification_message.cash_in_card) {
                                        if (notification_message.cash_in_card.title) {
                                            dataNoti.title = notification_message.cash_in_card.title;
                                        }

                                        if (notification_message.cash_in_card.body) {
                                            dataNoti.body = notification_message.cash_in_card.body
                                            if (dataNoti.body && dataNoti.body.indexOf("@value@") > -1) {
                                                dataNoti.body = dataNoti.body.toString().replace("@value@", cardInfo.credit);
                                            }
                                        }

                                    }
                                }
                                dataNoti.type = 21;
                                dataNoti.extra = null;
                                dataNoti.os = firebashInfo.os;
                                PushNotification.SendNotification(dataNoti, firebashInfo.token, function (err, result) {

                                })
                            })
                        })
                    })
                })

            })

        } catch (ex) {
            Helper.ConsoleLog(ex);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
            logger.error(ex, logObj);
        }
    },
    FindByLotNumber(req, res) {
        logController.funcName = "FindByLotNumber";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindByLotNumber!!!", logObj)
        try {
            var param = req.params;
            if (!param || !param.lot_number) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"))
                return;
            }

            var condition = {
                lot_number: parseInt(param.lot_number)
            }
            OHCardModel.FindByOption(condition, function (err, result) {
                if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
                    return;
                }

                Helper.ResponseFormat(res, true, result);
            }, { showAll: 1 })
        } catch (ex) {
            Helper.ResponseFormat(res, false, {}, Error.GetError("003"))
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    getOptions: async function (req, options = {}) {
        console.log("req.body ", req.body);
        var owner = req.user;
        var queryInfo = req.query || req.body;
        var searchvalue = queryInfo.searchvalue || ''
        var sort = null;
        console.log('queryInfo.sort ',queryInfo.sort);
        if (queryInfo.sort){
            if (IsJsonString(queryInfo.sort)){
                sort = queryInfo.sort
            }else{
                sort = JSON.parse(JSON.stringify(queryInfo.sort))
            }
        }
            
        options.limit = queryInfo.limit || 25
        options.page = queryInfo.page ? parseInt(queryInfo.page) : 1
        console.log("queryInfo ", queryInfo);
        if (queryInfo.export)
            options.export = queryInfo.export;
        if (queryInfo.searchvalue)
            options.search = searchvalue
        if (options.page > 1)
            options.offset = (options.page - 1) + options.limit
        options.condition = OHCardController.getSearchParams(searchvalue)
        if (queryInfo.status)
            options.condition.status = queryInfo.status
        if(queryInfo.lot_num){
            options.condition.lot_number = parseInt(queryInfo.lot_num);
        }
        if (queryInfo.from) {
            options.from = queryInfo.from;
            options.condition.created_time = {}
            var dateFrom = null
            if (queryInfo.from.length == 10)
                dateFrom = new Date(moment(queryInfo.from, 'DD/MM/YYYY'))
            else
                dateFrom = new Date(queryInfo.from);

            options.condition.created_time.$gte = dateFrom
        }

        if (queryInfo.to) {
            options.to = queryInfo.to;
            if (!options.condition.created_time)
                options.condition.created_time = {}

            var dateTo = null
            if (queryInfo.to.length == 10)
                dateTo  = new Date(moment(queryInfo.to, 'DD/MM/YYYY'))
            else
                dateTo = new Date(queryInfo.to);
            options.condition.created_time["$lte"] = new Date(dateTo)
        }

        // find user use time
        if (queryInfo.use_from) {
            options.use_from = queryInfo.use_from;
            options.condition.use_time= {}
            var dateFrom = null
            if (queryInfo.use_from.length == 10)
                dateFrom = new Date(moment(queryInfo.use_from, 'DD/MM/YYYY'))
            else
                dateFrom = new Date(queryInfo.use_from);

            options.condition.use_time.$gte = dateFrom
        }

        if (queryInfo.use_to) {
            options.use_to = queryInfo.use_to;
            if (!options.condition.use_time)
                options.condition.use_time = {}

            var dateTo = null
            if (queryInfo.use_to.length == 10)
                dateTo  = new Date(moment(queryInfo.use_to, 'DD/MM/YYYY'))
            else
                dateTo = new Date(queryInfo.use_to);
            options.condition.use_time["$lte"] = new Date(dateTo)
        }
        
        if (queryInfo.username) {
            var user = await UserModel.Model.findOne({ username: queryInfo.username });
            if (user)
                options.condition.user = user._id;
        }

        if (queryInfo.referal){
            var router = '/api/exchange';
            router = router.replace(':code',queryInfo.referal);
            var qs = {
                referal_code : queryInfo.referal
            }
            var resultExchange = await Helper.RequestPromise({
                url : Config.droh_api + router,
                method: 'GET',
                json  : true,
                headers : {
                    oh_token : owner.token
                },
                qs : qs
            });

            console.log('request echange ',resultExchange)
            // if(!resultExchange.result ||  resultExchange.result == 'false'){
            //     options.condition.user = '';
            // }

            if(resultExchange.result == 'true'){
                var exchanges = resultExchange.one_health_msg;
                if(exchanges && exchanges.length > 0){
                    var listUserID = [];
                    var listExchangeID =[];
                    exchanges.forEach(exchange => {
                        if (listUserID.indexOf(exchange.buyer) == -1)
                            listUserID.push(mongoose.Types.ObjectId(exchange.buyer));
                        if (listExchangeID.indexOf(exchange._id) == -1){
                            listExchangeID.push(mongoose.Types.ObjectId(exchange._id));
                        }
                    })

                    if(listUserID && listUserID.length > 0)
                        options.referal = queryInfo.referal;

                    if (!options.condition.user){
                        options.condition.user = {}
                    }

                    //console.log(listUserID)
                    options.condition.user.$in  = listUserID
                    console.log('options.condition. ',options.condition )
                }
            }

            
        }
        if (sort) {
            options.sort = {}
            options.sort[sort.field] = sort.direction
            console.log("options.sort ",options.sort);
        } else {
            options.sort = { created_time: -1 }
        }
        return { options }
    },
    getSearchParams(searchvalue) {
        if (searchvalue == '')
            return { deleted: { $ne: 1 } };
        return {
            $or: [
                { serial: new RegExp(searchvalue, 'i') },
                { code: new RegExp(searchvalue, 'i') }
            ],
            deleted: { $ne: 1 }
        }
    },
    hidePinNumber(list) {
        if (!list)
            return []
        return list.map(obj => {
            obj.pin = obj.pin ? '*** *****' + (obj.pin).slice(-4) : ''
            return obj
        })
    },
    GetSerial : async function(req,res,next){
        try{
            var params = req.params  || {};
            if (!params.serial)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat','vi','Bạn cần phải điền số serial.'))

            var card = await OHCardModel.Model.findOne({ serial : params.serial },{ user : 1,serial : 1 , status : 1 ,  created_time : 1 , use_time : 1 , revoke : 1 , credit : 1 });
            card = JSON.parse(JSON.stringify(card));
            if (card.status == 2 &&  card.user){
                var user = await UserModel.Model.findOne({_id : card.user},{ username : 1 })
                card.user = user;
            }
            if (!card)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('DataInvalid','vi','Dữ liệu không đúng.'))

            
            resp = { ... card }
            Helper.successHandler(res,true,200,resp);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','en','Có lỗi xãy ra vui lòng thử lại sau.'))
        }
    }
}

function IsJsonString(str) {
    try {
        JSON.parse(str);
    } catch (e) {
        return false;
    }
    return true;
}
module.exports = OHCardController;