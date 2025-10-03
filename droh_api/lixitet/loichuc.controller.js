const listLoiChuc = require("./loichuc.constant");
const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};

module.exports = {
  list: (req, res, next) => {
    try {
      // let userId = req.user._id;
      // let { page, limit, sort } = req.query;
      // limit = parseInt(limit) || 20;
      // page = parseInt(page) || 1;
      // skip = (page - 1) * limit;
      // sort = sort || { createdAt: -1 };
      return successHandle(res, listLoiChuc);
    } catch (error) {
      return next(error);
    }
  }
};
