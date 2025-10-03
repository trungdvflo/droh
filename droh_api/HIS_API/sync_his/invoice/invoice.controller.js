const Config         = require("../../../config/config.json");
const LogDebug       = require('../../../helper/log_debug');
const CustomError    = require('../../../helper/custom_error');
const Helper         = require("../../../helper/helper");
const moment         = require("moment");
const InvoiceService = require('./invoice.service');
module.exports = {

	SyncNgoaiTru: async (req, res) => {
		try{
			let {from, to} = req.body.one_health_msg;
			if(!from || !to){
				throw new CustomError('ProblemData', 'en', 'Request invalid.');
			}
			let result = await InvoiceService.SyncNgoaitru(from, to);
			return Helper.ResponseFormat(res, true, result);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}






