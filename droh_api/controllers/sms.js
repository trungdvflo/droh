const smsModel = require('../models/sms');
const Helper = require('../helper/helper');
const ErrUtil = require('../error_code');

module.exports = {
    LIST : async function(req,res,next){
        try{
            let query = req.query || {};
            query = Helper.DefaultListOption(query);
            let cond = {}
            if (query.phone){
                cond['phones.phone'] = query.phone
            }

            if (query.status){
                cond['status'] = query.status
            }
           
            let list = await smsModel.Model.find(cond).sort({ modified_time : -1  }).skip(query.skip).limit(query.limit);
            let count = await smsModel.Model.find(cond);

            Helper.successHandler(res,true,200,{
                list : list,
                count: count
            })
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    }
}