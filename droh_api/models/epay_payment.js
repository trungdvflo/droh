var mongoose = require('mongoose');
mongoose.Promise = global.Promise;

try {
    var ePayPayment = require('../schema/index')["epay_payment"];
    //console.log(UserModelDB)
} catch (ex) {
    console.log(ex);
}

module.exports = {
    Model : ePayPayment
}