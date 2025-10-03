var mongoose = require("mongoose");
mongoose.Promise = global.Promise;

try {
  var ePayV2Payment = require("../schema/index")["epay_order_v2"];
  //console.log(UserModelDB)
} catch (ex) {
  console.log(ex);
}

module.exports = {
  Model: ePayV2Payment
};
