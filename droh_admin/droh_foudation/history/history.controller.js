var Config = require('../../config/config.json');
var Helper = require('../../helper/helper.js');
var ApiConst = require('../APiCont');
var ErrUtil = require('../../error_code');
var scheduleModel = require('../schedule_donate/schedule_donate.model');

module.exports = {
    List : async (req,res,next)=>{
        try{
            var query = req.query ||  {};
            query.detail_event = true;
            var success = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.History.List,
                method : 'GET',
                qs : query,
                json : true
            })

            if (success && success.status){
                Helper.successHandler(res,true,200,success.one_health_msg);
            }else{
                Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
            }

        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
        }
    },
    Detail : async(req,res,next)=>{
        try{
            var params = req.params;
            var query = req.query ||  {};
            query.detail_event = true;
            if(!params || !params.id)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));
        
            var success = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.History.Detail.replace(':id',params.id),
                method : 'GET',
                qs : query,
                json : true
            })

            if (success && success.status){
                var hist = success.one_health_msg;
                if(query.cancel_schdule){
                    var schedule = await scheduleModel.findOne({ user : user._id , event : hist.event });
                    if(schedule.active){
                        schedule.active = false;
                        var updateSche = await schedule.save();
                    }
                }
                Helper.successHandler(res,true,200,success.one_health_msg);
            }else{
                Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
            }

        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
        }
    }
}