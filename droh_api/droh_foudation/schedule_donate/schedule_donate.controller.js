var baseService = require('../../helper/base_service');
var scheduleModel = require('./schedule_donate.model');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code')

module.exports = {
    List: async (req, res, next) => {
        try {
            var query = req.query || {};
            var opts = Helper.DefaultListOption(query);
            var resPos = await baseService.List(opts.limit, opts.skip, opts.sort, scheduleModel);
            if (!resPos)
                Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res, true, 200, resPos);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    Detail: async (req, res, next) => {
        try {
            var params = req.params;
            if (!params || !params.id )
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            var schedule = await scheduleModel.findOne({ _id : params.id , deleted : { $ne : true } })
            if(!schedule)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('IdInvalid'));

            Helper.successHandler(res,true,200,schedule);
        } catch (ex) {
            console.error(ex)
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    /*
    @name Create 
    @param type Schedule type (day,week,month),
    @param name Schedule name.
    @param event Id of event donate(oh_foundation).
    @param account_id Id of account donate (oh_foundation).
    @param currency Currency of amount (oh_credit,oh_point)
    @parma amount Amount (OH point,OH credit )
    */
    Create: async (req, res, next) => {
        try {
            var data = req.body.one_health_msg;
            var user = req.user;
            if (!data || !data.account_foundation ||!data.amount)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            var newSchdule = new scheduleModel({
                title: data.name,
                event: data.event || null,
                amount: data.amount,
                type: data.type,
                user: user._id,
                foundation_account: data.account_id,
                currency: data.currency,
                active: true
            })

            var createdSchedule = await scheduleModel.create(newSchdule);
            if (!createdSchedule)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res, true, 200, createdSchedule);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    UpdateById: async (req, res, next) => {
        try {
            var params = req.params;
            var user = req.user;
            var data = req.body.one_health_msg;
            if (!params || !params.id || !data)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            delete data._id;
            delete data.created_time;
            var updated = await scheduleModel.update({ _id: params.id }, {
                $set: data,
                $addToSet: { update: { time: new Date(), user: user._id } }
            })
            if (!updated)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res, true, 200, updated)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    DeleteById : async (req, res, next) => {
        try {
            var params = req.params;
            var user = req.user;
            if (!params || !params.id )
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

          
            var updated = await scheduleModel.update({ _id: params.id }, {
                $set: { deleted : true },
                $addToSet: { update: { time: new Date(), user: user._id } }
            })
            if (!updated)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res, true, 200, updated)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    }
}