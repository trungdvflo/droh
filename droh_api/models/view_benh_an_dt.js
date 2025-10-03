var mongoose = require("mongoose");
mongoose.Promise = global.Promise;

try {
  var view_benh_an_dt = require("../schema/index")["view_benh_an_dt"];
} catch (ex) {
  console.log(ex);
}

module.exports = {
  Model: view_benh_an_dt
};
