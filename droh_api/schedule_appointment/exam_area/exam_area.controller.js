var ExamAreaModel = require('./exam_area.model');
var ExamAreaService = require('./exam_area.service');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code');


module.exports = {
    LIST : async (req,res,next)=>{
        try{
            var query = req.query || {};
            var result = await ExamAreaService.List(query);
            if (!result)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
            Helper.successHandler(res,true,200,result);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
        }
    }
}