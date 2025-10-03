
var schduleModel = require('./schedule_donate.model');
var accountOHModel = require('../../models/account');
var pointAcctModel = require('../../promotion_module/point/pointModel');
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

        for(var i=0;i < schdules.length ;i++){
            await DonateByScheduleId(schdules._id);
        }

        return true;
    },
    DonateByScheduleId: async (scheduleId) => {
        var schedule = await schduleModel.findOne({
            _id: scheduleId,
            active: true,
            delete: { $ne: true }
        })

        if (!schedule)
            return false;

        var dataReq = {
            droh_user: schedule.user,
            amount: schedule.amount,
            event: schedule.foundaton_account,
            tran_code: (new Date()).getTime().toString(),
            type: schedule.currency
        }

        if (schedule.currency == 'droh_point') {
            var pointAcct = await pointAcctModel.Model.findOne({ user: schedule.user });
            if (!pointAcct)
                return false;

            if (schedule.amount > pointAcct.balance)
                return false;

            // do dodate 

        } else if (schedule.currency == 'droh_credit') {
            var ohAcct = await accountOHModel.Model.findOne({ user: schedule.users });
            if (!ohAcct)
                return false;

            if (schedule.amount > ohAcct.balance)
                return false;


        }

        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.Deposit.replace(':id', schedule.account_foundation),
            method: 'PUT',
            body: {
                one_health_msg: dataReq
            },
            json: true
        })


        if (!success || !success.status)
            return false;

        var drohRes = null;
        if (dataReq.type == 'droh_credit') {
            var createdInv = await accountService.CreateInvoice(schedule.user, schedule.user, dataReq.tran_code, data.amount);
            if (createdInv)
                drohRes = await InvoiceService.PaymentInvoice(createdInv._id);
        } else if (dataReq.type == 'droh_point') {
            drohRes = await pointAcctModel.Pay(schedule.user, schedule.amount, 'oh_foundation')
        }

        var updated = await schduleModel.update({_id : schedule._id },{
            $addToSet : {
                donate : {
                    time : new Date ,
                    amount : schedule.amount,
                    currency : schedule.currency
                }
            }
        })
        
        return  drohRes;

    }
}