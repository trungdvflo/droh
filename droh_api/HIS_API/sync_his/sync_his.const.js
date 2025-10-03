const Constant = require("../../contants");
var examTypeNoResult = [
	"consultation",
	"emergency", 
	"radiology",
	"bed",
	"drug",
	"material",
	"consultation_package",
	"tdcn_lgtl"
]
/**
  *	Config to DEV enviroment
  * ENV: Dev && Local
  **/

var Config = {
	ConfigNewPac: {
	    server: 'http://cls.onehealth.vn:8580',
	    key: 'UVv82EnMP008LB7h',
	    secret: 'd9737d97efe1fdd7446156b69ce4b3a0c21c86'
	},
	ConfigHis:{
		server: Constant.HIS_DEV,
		HIS_AUTH: Constant.HIS_AUTH,
		HIS_TOKEN: Constant.HIS_TOKEN
	},
	PrivateKey: "droh_mobile_dev",
	AllowExpiredTime: 1000, //second
	IgnoreNum: 3,
	ListSource: ["hong_duc", "dr_khoa", "drkhoa"],
	ExamTypeNoResult: examTypeNoResult
}

/**
  *	Change config to LIVE enviroment
  * ENV: Production
  **/

if (Constant.ENV == "prod") {
	Config.ConfigNewPac =  {
	    server: 'http://cls.onehealth.vn:8380',
	    secret: "d9737d97efe1fdd7446156b69ce4b3a0c21c86",
	    key: "UVv82EnMP008LB7h"
	}

	Config.ConfigHis = {
		server: Constant.HIS_LIVE,
		HIS_AUTH: Constant.HIS_AUTH,
		HIS_TOKEN: Constant.HIS_TOKEN
	},
	PrivateKey = "droh_mobile_live",
	AllowExpiredTime = 60, //second
	IgnoreNum = 3,
	ListSource = ["hong_duc", "dr_khoa", "drkhoa"] 
}

module.exports = Config;

