var ErrorcodeModel = require('../models/errorcode');
module.exports = {
    GetError: function(errorCode,errorDes) {
        return ErrorcodeModel.getItemFromFile({code: errorCode});
    }
}