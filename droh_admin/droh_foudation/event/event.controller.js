var Config = require('../../config/config.json');
var Helper = require('../../helper/helper.js');
var ApiConst = require('../APiCont');
var ErrUtil = require('../../error_code');

module.exports = {
    List : async (req,res,next)=>{
        try{
            var query = req.query ||  {};
            var success = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.Event.List,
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
            if(!params || !params.id)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));
        
            var success = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.Event.Detail.replace(':id',params.id),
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
    Create : async(req,res,next)=>{
        var data = req.body.one_health_msg;
        if(!data || !data.name || !data.account)
            return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));
        

        var account = await Helper.RequestPromise({
            url : Config.oh_foundation_server + ApiConst.Account.Detail.replace(':id',data.account),
            menthod : 'GET',
            json : true
        })

        console.log('account ',account);

        if (account && account.status){
            account = account.one_health_msg;
        }else
            return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('IdInvalid'));

        var newEvent = {
            name : data.name,
            account : account._id,
            active : data.active ? data.active : false
        }

        var createdEvent = await Helper.RequestPromise({
            url : Config.oh_foundation_server + ApiConst.Event.CREATE,
            method : 'POST',
            body : {
                one_health_msg : newEvent
            },
            json : true
        })

        if(!createdEvent || !createdEvent.status){
            return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
        }

        return Helper.successHandler(res,true,200,createdEvent.one_health_msg);
    },
    Update : async(req,res,next)=>{
        try{
            var data = req.body.one_health_msg;
            var params = req.params;
            if (!data || !params || !params.id)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));

            if (data.account)
                delete data.account;
        
            var updated = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.Event.Detail.replace(':id',params.id),
                method : 'PUT',
                body : {
                    one_health_msg : data
                },
                json : true
            })

            console.log("update ")
            if(!updated || !updated.status)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res,true,200,updated);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'))
        }
    },
    Delete : async(req,res,next)=>{
        try{
            var params = req.params;
            if (!params || !params.id)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));

           
            var updated = await Helper.RequestPromise({
                url : Config.oh_foundation_server + ApiConst.Event.Detail.replace(':id',params.id),
                method : 'DELETE',
                json : true
            })

            console.log("update ")
            if(!updated || !updated.status)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));

            Helper.successHandler(res,true,200,updated);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'))
        }
    }
}