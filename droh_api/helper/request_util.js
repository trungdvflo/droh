var request = require("request");
var logV3 = require('../helper/log_v3')
module.exports = {
  LIST_DEFAULT_PARAMS: function(req) {
    var query = req.query || {};
    var limit = 25,
      page = 1,
      offset = 0;

    if (query.limit) limit = parseInt(query.limit) || 25;

    if (query.page) {
      page = parseInt(query.page) || 1;
      offset = (page - 1) * limit;
    }

    if (query.offset) offset = parseInt(query.offset);

    query.page = page;
    query.offset = offset;
    query.limit = limit;
    return query;
  },
  RequrestPromise: function(opt) {
    // opt.timeout = 20000; // 20s time out
    // console.log("request API =", opt);
    logV3.debug(opt)
    return new Promise(function(resolve, reject) {
      return request(opt, function(err, res, body) {
        if (err) {
         
          if (err.code == 'ETIMEDOUT'|| err.code == 'ESOCKETTIMEDOUT' ){
            logV3.error(opt,{ error_code : err.code , error : err })
          }else{
            logV3.error(opt,err)
          }
          return reject(err);
        }

        logV3.debug(opt,body)
        // console.log(body)
        resolve(body);
      });
    });
  }
};