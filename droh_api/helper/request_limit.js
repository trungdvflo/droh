const rateLimit = require('express-rate-limit');
const Helper = require('./helper');

const LimitByUserId = rateLimit({
  windowMs: 15 * 1000,
  max: 1,
  message: 'Many request !',
  keyGenerator: function(req) {
    return req.user && req.user._id;
  },
  handler: function(req, res) {
    return Helper.exceptionHandler(res, {
      name: 'ManyRequest',
      status: 429,
      message: 'Hệ thống đang xử lý, bạn vui lòng thử lại sau 15 giây nhé !'
    });
  }
});

module.exports = {
  LimitByUserId
};
