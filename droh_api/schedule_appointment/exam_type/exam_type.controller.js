const Helper = require('../../helper/helper');
const ErrUtil = require('../../error_code');
const ExamTypeService = require('./exam_type.service')
module.exports = {
    List : async function(req,res,next){
        try{
            var query = req.query || {};
            var list = await ExamTypeService.List(query);
            if (!list)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
            Helper.successHandler(res,true,200,{ list : list });
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'))
        }
    }
}