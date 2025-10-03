var Config = require('../../config/config.json');
var Helper = require('../../helper/helper');
var ErrUtil = require('../../error_code')
module.exports = {
    List : async function (req,res,next) {
        try{
            var query = req.query || {};
            var user = req.user;
            var headers = {
                oh_token: user.token
            }

            query.show_web = true;
            console.log("Get time call ")
            var resp = await Helper.RequestPromise({
                url: Config.droh_api + '/other_hos/times',
                qs: query,
                headers: headers,
                method: 'GET',
                json : true
            })

            console.log("resp =",resp ? JSON.stringify(resp) : false);
            if (!resp || !resp.result || resp.result == "false")
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

           
            Helper.successHandler(res, true, 200, resp.one_health_msg)
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData'));
        }
    }
}