try{
    var smsModel = require('../schema')['sms'];

    module.exports = {
        Model : smsModel
    }
}catch(ex){
    console.error(ex);
}