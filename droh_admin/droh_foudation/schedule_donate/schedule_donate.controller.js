var baseService = require('../../helper/base_service');
var scheduleModel = require('./schedule_donate.model');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code');
var userModel = require('../../models/user');
var ApiCost = require('../APiCont');
var Config = require('../../config/config.json')

module.exports = {
    List: async (req, res, next) => {
        try {
            var query = req.query || {};
            var opts = Helper.DefaultListOption(query);
            var condition = { deleted : { $ne : true } }

            if (query.status){
                if (query.status == "active")
                    condition.active = true;
                else if (query.status == "inactive")
                    condition.active = false
            }

            if(query.type)
                condition.type = query.type;

            if (query.currency)
                condition.currency = query.currency;


            if (query.from){
                if(!condition["$and"])
                    condition["$and"] = [];

                condition["$and"].push({
                    created_time : { $gte : new Date(query.from) }
                })
            }

            if (query.to){
                if(!condition["$and"])
                    condition["$and"] = [];

                condition["$and"].push({
                    created_time : { $lte : new Date(query.to) }
                })
            }

            var nestedModels = []
            if(query.phone){
                nestedModels = [{
                    main_model : "schedules_donate",
                    condition : { "user.username" : query.phone },
                    local_feild : 'user',
                    ref_feild : "_id",
                    alias_feild : "user",
                    model : "users",
                    unwind : true
                }]
            }
                
            var resPos = await baseService.List(opts.limit, opts.skip, opts.sort, scheduleModel,condition,nestedModels);
            if (!resPos)
                Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            if(query.show_user){
                var userIds = [];
                resPos.list.forEach(item => {
                    if(item.user && userIds.indexOf(item.user)==-1)
                        userIds.push(item.user);
                });    

                var users = await userModel.Model.find({ _id : { $in : userIds } },{ token : 0 , secret : 0 , password : 0  });
                resPos.list = resPos.list.map(item =>{
                    item = JSON.parse(JSON.stringify(item));
                    if(item.user)
                        users.forEach(el => {
                            if(item.user.toString() == el._id.toString()){
                                item.user = el;
                            }
                        })

                    return item;
                })
            }

            
           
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
            if (!data ||!data.amount || !data.event)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            if (user.type != 3){
                user = null;
            }
            if (data.username)
                user = await userModel.Model.findOne({ username : data.username });

            if (!user)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

            var event = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiCost.Event.Detail.replace(":id",data.event),
                method : 'GET',
                json : true
            })

            if (!event || !event.status)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

            event = event.one_health_msg;



            var newSchdule = new scheduleModel({
                title: data.name,
                event: event._id,
                amount: data.amount,
                type: data.type,
                user: user._id,
                foundation_account: event.account,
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
            if (data.event){
                var event = await Helper.RequestPromise({
                    url : Config.oh_foundation_server + ApiCost.Event.Detail.replace(":id",data.event),
                    method : 'GET',
                    json : true
                })
    
                if (!event || !event.status)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    
                data.event = event._id;
                data.account = event.account;
            }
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