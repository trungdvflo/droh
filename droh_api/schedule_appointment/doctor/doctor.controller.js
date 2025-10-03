var AppConst = require('../../contants');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code');
var DoctorService = require('./doctor.service');
module.exports = {
	LIST: async function (req, res, next) {
		try {
			var query = req.query;
			var doctors = await DoctorService.FindDoctor(query.source, query.name, null , query.exam_area, query.appoint_date);
			if (!doctors)
				return Helper.successHandler(
					res,
					false,
					500,
					{},
					ErrUtil.GetERR("ProblemData", "en")
				);

			Helper.successHandler(res, true, 200, { list: doctors })

		} catch (ex) {
			console.error(ex);
			return Helper.successHandler(
				res,
				false,
				500,
				{},
				ErrUtil.GetERR("ProblemData", "en")
			);

		}
	}
}
