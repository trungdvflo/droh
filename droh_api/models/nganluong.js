var mongoose = require("mongoose");
mongoose.Promise = global.Promise;

try {
  var paymentNganLuong = require("../schema/index")["nganluong"];
} catch (ex) {
  console.log(ex);
}

module.exports = {
  Model: paymentNganLuong
};
