var Config = require('../../config/config.json');
var Helper = require('../../helper/helper.js');
var ApiConst = require('../APiCont');
var ErrUtil = require('../../error_code');
var InvoiceModel = require('../../models/invoice');
var InvoiceService = require('../../service/invoice');
var accountModel = require('../../models/account');
var pointModel = require('../../promotion_module/point/pointModel');
var AccountService = require('./account.service');
var scheduleDonateModel = require('../schedule_donate/schedule_donate.model');
var Constaint = require('../../contants');

module.exports = {
    List: async function (req, res, next) {
        var query = req.query || {}
        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.List,
            method: 'GET',
            params: query,
            json: true
        })

        console.log("success == ", success);
        if (success && success.status) {
            Helper.successHandler(res, true, 200, success.one_health_msg);
        } else {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    Detail: async function (req, res, next) {
        var params = req.params;
        if (!params || !params.id)
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));
        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.Detail.replace(':id', params.id),
            method: 'GET',
            json: true
        })

        console.log("success == ", success);
        if (success && success.status) {
            Helper.successHandler(res, true, 200, success.one_health_msg);
        } else {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    /*
    @name Deposit
    @param create_schedule If true will create schedule (query)
    @param currency Type of amount (point, droh_credit). (body)
    @param amount Amount value.(body)
    @param oh_foundation_account ID of account oh foundation.(body)
    @param oh_foundation_event ID of events oh foundation.(body)
    @param schedule_type Type of schedule  ('day','week','month') - optional .(body)
    */
    Deposit: async function (req, res, next) {
        var data = req.body.one_health_msg;
        var query = req.query || {};
        var params = req.params || {};
        var user = req.user;
    
        console.log("data ==", data);
        if (!data || !params)
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));


        console.log('typeof data.amount ',typeof data.amount)
        if (typeof data.amount == 'string' && data.amount == Constaint.OH_FOUNDATION.DONATE_ALL){
            data.donate_all  = true;
        }
           

        console.log("data.donate_all ",data.donate_all )
        var dataReq = {
            droh_user: req.user._id,
            event: data.oh_foundation_event,
            tran_code: (new Date()).getTime().toString(),
            nickname: data.nickname || null,
            send_confirm: data.send_confirm
        }

        dataReq.type = data.type;
        if (dataReq.type == 'droh_credit') {
            //Check balance account 
            var account = await accountModel.Model.findOne({ user: req.user._id });
            if (!account)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            if (data.donate_all && account.balance > 0)
                data.amount = account.balance;
            if (account.balance < data.amount)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('NotEnoughtBalance'))

        } else if (dataReq.type == 'droh_point') {
            var pointAcct = await pointModel.Model.findOne({ user: req.user._id });
            if (!pointAcct)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            if ( data.donate_all && pointAcct.balance > 0)
                data.amount = pointAcct.balance;
            if (pointAcct.balance < data.amount)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('NotEnoughtBalance'))
        }

        dataReq.amount = data.amount

        if (!params.id) {
            var event = await Helper.RequestPromise({
                url: Config.oh_foundation_server + ApiConst.Event.Detail.replace(':id', data.oh_foundation_event),
                method: 'GET',
                json: true
            })

            console.log('event ', event);
            if (event && event.status) {

                params.id = event.one_health_msg.account
                console.log("params.id  ", params.id)
                event = event.one_health_msg;
            }

            if (query.create_schedule) {
                if (!data.schedule_type != 'one') {
                    var checkExsit = await scheduleDonateModel.findOne({ event: data.oh_foundation_event, user: user._id });
                    if (checkExsit) {
                        console.log("update sche")
                        var updateSchedule = await scheduleDonateModel.update({
                            _id: checkExsit._id,
                        }, {
                                $set: {
                                    event: data.oh_foundation_event,
                                    amount: data.amount,
                                    currency: data.type,
                                    type: data.schedule_type,
                                    account_foundation: event.account,
                                    donate_all :  data.donate_all ? true : false,
                                    active: true,
                                    nickname : data.nickname ? data.nickname : ""
                                },
                                $addToSet: {
                                    update: {
                                        time: new Date,
                                        user: user._id
                                    }
                                }
                            })

                    } else {
                        console.log("create sche")
                        var newSchedule = {
                            event: data.oh_foundation_event,
                            amount: data.amount,
                            currency: data.type,
                            type: data.schedule_type,
                            user: user._id,
                            account_foundation: event.account,
                            active: true,
                            donate_all :  data.donate_all ? true : false,
                            nickname : data.nickname ? data.nickname : ""
                        }

                        var createdSchedule = await scheduleDonateModel.create(newSchedule);
                    }
                }
            }
        }

        if (!params.id)
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));


        console.log(dataReq)

        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.Deposit.replace(':id', params.id),
            method: 'PUT',
            body: {
                one_health_msg: dataReq
            },
            json: true
        })

        var drohRes = null;
        console.log('success ', success);
        if (success && success.status) {
            if (dataReq.type == 'droh_credit') {
                var createdInv = await AccountService.CreateInvoice(req.user, req.user, dataReq.tran_code, data.amount);
                if (createdInv)
                    drohRes = await InvoiceService.PaymentInvoice(createdInv._id);
            } else if (dataReq.type == 'droh_point') {
                drohRes = await pointModel.Pay(req.user, data.amount, 'oh_foundation')
            }
        }

        if (drohRes) {
            Helper.successHandler(res, true, 200, drohRes);
        } else {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
}


