const Helper = require('./../../helper/helper');
const ErrUtil = require('../../error_code');
const ScheduleConst = require('../schedule.const');
const PaymentService = require('./payment.service');
module.exports = {
    List : async function(req,res,next){
        try{
            var paymentOpts = await PaymentService.List('hong_duc')
            Helper.successHandler(res,true,200,paymentOpts)
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    }
}