var InsuranceUtil = require('../../helper/bhyt');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code');

module.exports = {
    GetInsuranceInfo: async (req, res, next) => {
        try {
            var query = req.query || {};
            if (!query.name || !query.birthday || !query.num_insurance)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Bạn chưa truyền đủ thông tin.'))

            var data = {
                hoTen: query.name,
                ngaySinh: query.birthday,
                maThe: query.num_insurance
            }

            var resp = await InsuranceUtil.GetInsuranceInfo(data);
            if (!resp)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi'));

            Helper.successHandler(res,true,200,resp.data_response);
        } catch (ex) {
            console.log(ex)
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    }
}