var templateModel = require('../models/template_question');
var Helper = require('../helper/helper');
var ErrUtil = require('../error_code');

module.exports = {
    List : async function(req,res,next){
        try{
            var user = req.user;
            var query = req.query || {};
            query = Helper.DefaultListOption(query);
            var condition = {
                active : true,
                user : user._id
            }
            var list = await templateModel.Model
                .find(condition)
                .sort(query.sort)
                .skip(query.offset)
                .limit(query.limit);
            var count = await templateModel.Model.count(condition);
            var result = { 
                list : list,
                count : count
            }

            Helper.successHandler(res,true,200,result);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    },
    Create: async function(req,res,next){
        try{
            var user = req.user;
            var data = req.body.one_health_msg;
            var newTemplate = {
                template : data.template,
                user : user._id,
                active : true
            }

            var createdTemplate = await templateModel.Model.create(newTemplate);
            Helper.successHandler(res,true,200,createdTemplate);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    },
    Update: async function(req,res,next){
        try{
            var param = req.params;
            var data = req.body.one_health_msg;
            if (!param || !param.id) 
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));

            var update = data;
            var updated = await templateModel.Model.update({ _id :  param.id},
                {
                    $set : update
                })
            
            Helper.successHandler(res,true,200,updated);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    },
    Delete: async function(req,res,next){
        try{
            var param = req.params;
            var data = req.body.one_health_msg;
            if (!param || !param.id) 
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat'));

            var update = {
                active : false
            };
            var updated = await templateModel.Model.update({ _id :  param.id},
                {
                    $set : update
                })
            
            Helper.successHandler(res,true,200,updated);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    }
}