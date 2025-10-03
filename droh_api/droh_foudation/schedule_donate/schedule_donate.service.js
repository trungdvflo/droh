
var schduleModel = require('./schedule_donate.model');
var accountOHModel = require('../../models/account');
var pointAcctModel = require('../../promotion_module/point/pointModel');
var userModel = require('../../models/user');
var accountService = require('../account/account.service');
var InvoiceService = require('../../service/invoice');
var Helper = require('../../helper/helper');
var Config = require('../../config/config.json');
var ApiConst = require('../APiCont');
module.exports = {
    DonateByUser: async (userId) => {
        var schdules = await schduleModel.find({
            user: userId,
            active: true,
            delete: { $ne: true }
        })

        if (!schdules || !schdules.length)
            return false;

        for (var i = 0; i < schdules.length; i++) {
            await DonateByScheduleId(schdules._id);
        }

        return true;
    },
    DonateByScheduleId: async (scheduleId) => {
        try {
            var schedule = await schduleModel.findOne({
                _id: scheduleId,
                active: true,
                delete: { $ne: true }
            })


            if (!schedule)
                return false;

            var event = await Helper.RequestPromise({
                url: Config.oh_foundation_server + ApiConst.Event.Detail.replace(':id', schedule.event),
                method: 'GET',
                json : true
            })

            if (event && event.status) {
                event = event.one_health_msg;
                if (!event.active || event.deleted) {
                    return false;
                }
            }



            var dataReq = {
                droh_user: schedule.user,
                amount: schedule.amount,
                event: schedule.event,
                tran_code: (new Date()).getTime().toString(),
                type: schedule.currency,
            }

            if(schedule.nickname && schedule.nickname.trim() != ""){
                dataReq.nickname = schedule.nickname
            }

            if (schedule.currency == 'droh_point') {
                var pointAcct = await pointAcctModel.Model.findOne({ user: schedule.user });
                if (!pointAcct)
                    return false;

                if (schedule.donate_all && pointAcct.balance > 0){
                    schedule.amount = pointAcct.balance
                } 
                if (schedule.amount > pointAcct.balance)
                    return false;

                // do donate 

            } else if (schedule.currency == 'droh_credit') {
                var ohAcct = await accountOHModel.Model.findOne({ user: schedule.user });
                if (!ohAcct)
                    return false;

                if (schedule.donate_all && ohAcct.balance > 0){
                    schedule.amount = ohAcct.balance
                } 
                
                if (schedule.amount > ohAcct.balance)
                    return false;
            }

            dataReq.amount = schedule.amount;



            var success = await Helper.RequestPromise({
                url: Config.oh_foundation_server + ApiConst.Account.Deposit.replace(':id', schedule.account_foundation),
                method: 'PUT',
                body: {
                    one_health_msg: dataReq
                },
                json: true
            })


            console.log('success', success)
            if (!success || !success.status) {
                console.log('request error ')
                return false;
            }


            var drohRes = null;
            if (dataReq.type == 'droh_credit') {
                var createdInv = await accountService.CreateInvoice(schedule.user, schedule.user, dataReq.tran_code, schedule.amount);
                if (createdInv)
                    drohRes = await InvoiceService.PaymentInvoice(createdInv._id);
            } else if (dataReq.type == 'droh_point') {
                console.log('log herr ')
                var user = await userModel.Model.findOne({_id : schedule.user });
                drohRes = await pointAcctModel.Pay(user, schedule.amount, 'oh_foundation')
            }

            var updated = await schduleModel.update({ _id: schedule._id }, {
                $addToSet: {
                    donate: {
                        time: new Date,
                        amount: schedule.amount,
                        currency: schedule.currency
                    }
                }
            })

            return drohRes;
        } catch (ex) {
            console.erro(err);
            return false;
        }
    }
}