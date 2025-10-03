var Config = require('../../config/config.json');
var Helper = require('../../helper/helper')
module.exports = {
    List : async function(){
        var resp = await Helper.RequestPromise({
            url: Config.droh_api + '/other_hos/sources',
            qs: query,
            headers: headers,
            method: 'GET',
            json : true
        })
       
        if (!resp || !resp.result || resp.result == "false")
            return false;

       return resp.one_health_msg
    }
}