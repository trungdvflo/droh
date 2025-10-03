const Config         = require("../../config/config.json");
const LogDebug       = require('../../helper/log_debug');
const CustomError    = require('../../helper/custom_error');
const Helper         = require("../../helper/helper");
const moment         = require("moment");
const TakebloodConst = require("./../takeblood.const");
const BatchModel     = require("./../locus/batch/batch.model");

module.exports = {
	List: async (req, res, next) => {
		try{
			let data = req.query;
			if(!data.appoint_date){
				throw new CustomError('InvalidFormat', 'vi');
			}

			let list_date   = TakebloodConst.DISABLE_DATE_DAY_OF_WEEK;
			let threshold_hour = TakebloodConst.THRESHOLD_HOUR;
			let day_of_week = moment(data.appoint_date).day();
			let now = moment(new Date()).format("YYYY-MM-DD");
			let date = moment(data.appoint_date).format("YYYY-MM-DD");

			if(now > date){
				throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ');
			}

		    var allow = true;
		    list_date.forEach(item => {
		      if (item == day_of_week) allow = false;
		    });

		    if (!allow){
		    	throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
		    }

		    var hour_now = moment().format("HH");
		    if(threshold_hour && hour_now > threshold_hour && now == date){
		    	throw new CustomError('ProblemData', 'vi', 'Đã hết thời gian đặt lịch lấy máu cho ngày hôm nay. Vui lòng chọn ngày tiếp theo');
		    }

		    //Check date SENT locus
		    // let batch_date_check = await BatchModel.Model.findOne({batch_date: date, status: {$ne: "NEW"}});
		    // if(batch_date_check){
		    // 	throw new CustomError('ProblemData', 'vi', 'Đã hết thời gian đặt lịch lấy máu cho ngày này. Vui lòng chọn ngày tiếp theo');
		    // }

			let list = [
				"05:30",
				"06:00",
				"06:30",
				"07:00",
				"07:30",
				"08:00",
				"08:30",
				"09:00",
				"09:30",
				"10:00",
				"10:30",
				"11:00",
				"11:30",
				"12:00",
				"12:30",
				"13:00",
				"13:30",
				"14:00",
				"14:30",
				"15:00",
				"15:30",
				"16:00",
			];
			return Helper.ResponseFormat(res, true, list);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	ListV2: async (req, res, next) => {
		try{
			let data = req.query;
			if(!data.appoint_date){
				throw new CustomError('InvalidFormat', 'vi');
			}

			let list_date   = TakebloodConst.DISABLE_DATE_DAY_OF_WEEK;
			let threshold_hour = TakebloodConst.THRESHOLD_HOUR;
			let day_of_week = moment(data.appoint_date).day();
			let now = moment(new Date()).format("YYYY-MM-DD");
			let date = moment(data.appoint_date).format("YYYY-MM-DD");

			if(now > date){
				throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ');
			}

		    var allow = true;
		    list_date.forEach(item => {
		      if (item == day_of_week) allow = false;
		    });

		    if (!allow){
		    	throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
		    }

		    var hour_now = moment().format("HH");
		    if(threshold_hour && hour_now > threshold_hour && now == date){
		    	throw new CustomError('ProblemData', 'vi', 'Đã hết thời gian đặt lịch lấy máu cho ngày hôm nay. Vui lòng chọn ngày tiếp theo');
		    }

			let list = [
				"05:30",
				"06:00",
				"06:30",
				"07:00",
				"07:30",
				"08:00",
				"08:30",
				"09:00",
				"09:30",
				"10:00",
				"10:30",
				"11:00",
				"11:30",
				"12:00",
				"12:30",
				"13:00",
				"13:30",
				"14:00",
				"14:30",
				"15:00",
				"15:30",
				"16:00",
			];
			return Helper.ResponseFormat(res, true, list);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	CheckDate: (req, res, next) => {
		try{
			let data = req.query;
			if(!data.appoint_date){
				throw new CustomError('InvalidFormat', 'vi');
			}

			let list_date   = TakebloodConst.DISABLE_DATE_DAY_OF_WEEK;
			let day_of_week = moment(data.appoint_date).day();

		    var allow = true;
		    list_date.forEach(item => {
		      if (item == day_of_week) allow = false;
		    });

		    if (!allow){
		    	throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
		    }

		    return Helper.ResponseFormat(res, true, data);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}

}