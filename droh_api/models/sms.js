try {
    var smsModel = require('../schema/index')["sms"];
    //console.log(UserModelDB)
} catch (ex) {
    console.error(ex);
}

module.exports = {
    Model : smsModel
}