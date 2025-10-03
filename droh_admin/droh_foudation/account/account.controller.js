var Config = require('../../config/config.json');
var Helper = require('../../helper/helper.js');
var ApiConst = require('../APiCont');
var ErrUtil = require('../../error_code');

module.exports = {
    List: async function (req, res, next) {
        var query = req.query || {}
        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.List,
            method: 'GET',
            params: query,
            json: true
        })

        console.log("success == ", success);
        if (success && success.status) {
            Helper.successHandler(res, true, 200, success.one_health_msg);
        } else {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    Detail: async function (req, res, next) {
        var params = req.params;
        if (!params || !params.id)
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));
        var success = await Helper.RequestPromise({
            url: Config.oh_foundation_server + ApiConst.Account.Detail.replace(':id', params.id),
            method: 'GET',
            json: true
        })

        console.log("success == ", success);
        if (success && success.status) {
            Helper.successHandler(res, true, 200, success.one_health_msg);
        } else {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
        }
    },
    Deposit : async ()=>{
        
    }
}


