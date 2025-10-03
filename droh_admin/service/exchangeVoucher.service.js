const Config = require('../config/config.json');
const Helper = require('../helper/helper');
module.exports = {
    GET_EXCHANGE : async function(options){
        try{
            var owner = options.owner
            delete options.owner;
            var route ='/api/exchange/';
            var result = await Helper.RequestPromise({
                url : Config.droh_api + route,
                menthod : 'GET',
                headers : {
                    oh_token : owner.token
                },
                qs : options,
                json : true
            })

            if (result && result.result =='true'){
                return result.one_health_msg;
            }

            return false;
        }catch(ex){
            console.error(ex);
            return false;
        }
    }
}