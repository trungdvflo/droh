let Helper = require('../../../helper/helper');
let ErrUtil = require('../../../error_code');
let EventModel = require('./event.model');
let CronEvent = require('./event.cron');
module.exports = {
  Create: async function(req, res, next) {
    try {
      var data = req.body.one_health_msg ? req.body.one_health_msg : {};
      if (!data.type)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR('InvalidFormat', 'vi', 'Type là trường bắt buộc')
        );

      var validType = ValidTypeEvent(data.type);

      if (!validType)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Type không đúng'));
      // var Exandata = {
      //     type : 'his_create_user',
      //     meta : {
      //         patient_code : '012931'
      //     }
      // }

      var created = await EventModel.create(data);
      Helper.successHandler(res, true, 200, created);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  }
};

function ValidTypeEvent(type) {
  switch (type) {
    case 'his_create_user':
      return true;
  }

  return false;
}
