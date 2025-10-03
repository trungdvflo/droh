var Config = require("../../config/config.json");
var Helper = require("../../helper/helper.js");
var ApiConst = require("../APiCont");
var ErrUtil = require("../../error_code");

module.exports = {
  List: async (req, res, next) => {
    try {
      var query = req.query || {};
      query.active = "true";
      var success = await Helper.RequestPromise({
        url: Config.oh_foundation_server + ApiConst.Event.List,
        method: "GET",
        qs: query,
        json: true
      });

      if (success && success.status) {
        Helper.successHandler(res, true, 200, success.one_health_msg);
      } else {
        Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData"));
    }
  },
  Detail: async (req, res, next) => {
    try {
      var params = req.params;
      var query = req.query || {};
      if (!params || !params.id)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("InvalidFormat")
        );

      var success = await Helper.RequestPromise({
        url:
          Config.oh_foundation_server +
          ApiConst.Event.Detail.replace(":id", params.id),
        method: "GET",
        qs: query,
        json: true
      });

      if (success && success.status) {
        Helper.successHandler(res, true, 200, success.one_health_msg);
      } else {
        Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData"));
    }
  }
};
