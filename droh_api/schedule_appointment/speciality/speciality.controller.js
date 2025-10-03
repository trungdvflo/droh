var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code')
var SpecialityConst = require('./speciality.const')
module.exports = {
    List : async (req,res,next)=>{
        try{
            var query = req.query || {};
            var result = []
            if (query.source == 'ung_buou'){
                result =  SpecialityConst[query.source]
            }
            
            Helper.successHandler(res,true,200,result);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'));
        }
    }
}