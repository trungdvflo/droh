const Config             = require("../../config/config.json");
const LogDebug           = require('../../helper/log_debug');
const CustomerError      = require('../../helper/custom_error');
const Helper             = require("../../helper/helper");
const moment             = require("moment");

//Model
const UserModel          = require("../../models/user");
const ProfileModel       = require("../../models/profile");
const HealthServiceModel = require("../../models/health_service");
const OrderModel         = require("../../models/order");

module.exports = {
	CheckServiceBooking: async (userId, healthSerivceId, profileId) => {
		try{
			let healthService = await HealthServiceModel.Model.findOne({
		      _id: healthSerivceId
		    });

			let condition = {
		      service: healthSerivceId,
		      profile: profileId,
		      user: userId,
		      status: { $in: [1, 2] }
		    };

		    let result = await OrderModel.Model.find(condition).sort({ created_time: -1 })
		      .limit(1);

		    if (result && result.length > 0) return true;

		    return false;
		}catch(ex){
			LogDebug.error(ex);
			return false;
		}
	},

	CheckAllowCreateOrder: (req, profile, service, reg_service_ids) => { 
		try{

		    if (!profile.sex || !profile.birthday)
		      return {
		        success: false,
		        name: "NotEnoughtInfo",
		        message:
		          req.lang && req.lang == "vi"
		            ? "Hồ sơ không đủ thông tin"
		            : "Profile not enougth info."
		      };

		    var applyOnly = service.only;
		    if (profile.sex != applyOnly && applyOnly == "male")
		      return {
		        name: "OnlyMan",
		        success: false,
		        message:
		          req.lang && req.lang == "vi"
		            ? "Dịch vụ chỉ dành cho nam"
		            : "Service apply for man."
		      };

		    if (profile.sex != applyOnly && applyOnly == "female")
		      return {
		        name: "OnlyWomen",
		        success: false,
		        message:
		          req.lang && req.lang == "vi"
		            ? "Dịch vụ chỉ dành cho nữ"
		            : "Service apply for women."
		      };

		    // Check child
		    var timebirthday = profile.birthday.getTime();
		    var timeNow = new Date().getTime();

		    if (
		      timeNow - timebirthday > 6 * 365 * 24 * 60 * 60 * 1000 &&
		      applyOnly == "child"
		    )
		      // 6 years
		      return {
		        name: "OnlyChild",
		        success: false,
		        message:
		          req.lang && req.lang == "vi"
		            ? "Dịch vụ chỉ dành cho trẻ em"
		            : "Service apply for child"
		      };

		    return {
		      success: true
		    };
		}catch(ex){
			LogDebug.error(ex);
			return false;
		}
	}
}