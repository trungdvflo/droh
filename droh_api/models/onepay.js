var mongoose = require("mongoose");
mongoose.Promise = global.Promise;

try {
  var onepay = require("../schema/index")["onepay"];
} catch (ex) {
  console.log(ex);
}

module.exports = {
  Model: onepay
};
