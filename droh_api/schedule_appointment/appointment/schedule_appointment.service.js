var baseService = require('../../helper/base_service');
var scheduleAppoitModel = require('./schedule_appointment.model');
var examAreaModel = require('../exam_area/exam_area.model');
var scheduleAppConst = require('./schedule_appointment.const');
var UserModel = require('../../models/user');
var Helper = require('../../helper/helper');
var scheduleConst = require('../schedule.const');
var ProfileModel = require('../../models/profile');
var moment = require('moment');
module.exports = {
  List: async query => {
    try {
      let opts = Helper.DefaultListOption(query);
      var condition = { deleted: { $ne: true } };
      if (query.source) condition.source = query.source;
      if (query.status) condition.status = query.status;
      if (query.user) condition.user = query.user;
      if (query.username && !query.user) {
        var userFind = await UserModel.Model.findOne({ username: query.username });
        if (userFind) {
          condition.user = userFind._id;
        }
      }

      if (query.exam_area) {
        condition.exam_area = query.exam_area;
      }

      if (query.patient_code) {
        console.log('query.patient_code ', query.patient_code);
        var patientFind = await ProfileModel.Model.find(
          {
            $or: [
              { 'his_profile.patient_code': query.patient_code },
              { 'ung_buou.patient_code': query.patient_code },
              { 'nhi_dong.patient_code': query.patient_code }
            ]
          },
          { _id: 1 }
        );

        if (patientFind && patientFind.length > 0) {
          var profileFindIds = [];
          patientFind.forEach(item => {
            if (profileFindIds.indexOf(item._id) == -1) profileFindIds.push(item._id);
          });
          condition['profile'] = { $in: profileFindIds };
        }
      }

      if (query.from) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: { $gte: new Date(query.from) }
        });
      }

      if (query.date_appoint) {
        if (!condition['$and']) condition['$and'] = [];
        
        let from_appoint_date = moment(query.date_appoint).subtract(1,'day');
        
        condition['$and'].push({ appoint_date : { $gte  : new Date(from_appoint_date) , $lte : new Date(query.date_appoint) } })

      }

      if (query.to) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: { $lte: new Date(query.to) }
        });
      }

      if (query.code) condition.code = query.code;

      if (query.exam_area) {
        condition.exam_area = query.exam_area;
      }

      var result = await baseService.List(opts.limit, opts.skip, opts.sort, scheduleAppoitModel, condition);

      var statInfo = null;
      if (query.stat) {
        statInfo = await scheduleAppoitModel.aggregate([
          {
            $match: condition
          },
          {
            $group: {
              _id: '$null',
              refund: { $sum: { $cond: [{ $eq: ['$status', 'refund'] }, 1, 0] } },
              draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
              registed: { $sum: { $cond: [{ $eq: ['$status', 'registed'] }, 1, 0] } },
              done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
              fail: { $sum: { $cond: [{ $eq: ['$status', 'fail'] }, 1, 0] } },
              expire: { $sum: { $cond: [{ $eq: ['$status', 'expire'] }, 1, 0] } }
            }
          }
        ]);

        console.log('statInfo == ', statInfo);
        if (statInfo && statInfo.length > 0) {
          statInfo = statInfo[0];
          delete statInfo._id;
        }
      }

      if (result) {
        var userIds = [];
        var profileIds = [];
        result.list.forEach(item => {
          if (userIds.indexOf(item.user) == -1) {
            userIds.push(item.user);
          }

          if (profileIds.indexOf(item.profile) == -1) profileIds.push(item.profile);
        });

        var users = await UserModel.Model.find({ _id: { $in: userIds } }, { username: 1 });
        var profiles = await ProfileModel.Model.find({ _id: { $in: profileIds } });
        result = JSON.parse(JSON.stringify(result));
        result.list.forEach(item => {
          var list = scheduleConst.Sources.filter(el => el.key == item.source);
          if (list.length > 0)
            item.source = {
              name: list[0].name,
              address: list[0].address
            };

          let user = users.filter(ele => ele._id.toString() == item.user.toString());
          if (user && user.length > 0) {
            item.user = user[0];
          }

          let profile = profiles.filter(ele => ele._id.toString() == item.profile.toString());
          if (profile && profile.length > 0) {
            item.profile = profile[0];
          }
        });
      }

      if (statInfo) result.stat = statInfo;
      return result;
    } catch (ex) {
      console.error(ex);
    }
    return false;
  },
  PushOtherSys: async scheduleId => {
    try {
      var scheApp = await scheduleAppoitModel.findOne({ _id: scheduleId });
      var examArea = await examAreaModel.findOne({ _id: scheApp.exam_area });
      var formatPush = {
        name: scheApp.name,
        phone: scheApp.phone,
        birthday: scheApp.birthday,
        sex: scheApp.sex,
        num_insurance: scheApp.num_insurance,
        reason: scheApp.reason,
        appoint_time: scheApp.appoint_time,
        exam_area: {
          name: examArea.name,
          id: examArea.id
        }
      };

      var pushOther = await Helper.RequestPromise({
        url: scheduleAppConst.API.UNG_BUOU,
        method: 'POST',
        data: formatPush,
        json: true
      });

      if (!pushOther) return false;

      return true;
    } catch (ex) {
      console.error(ex);
    }
    return false;
  },
  Reminder: async appId => {
    try {
      var appont = await scheduleAppoitModel.findOne({ _id: appId });
      var firebaseToken = await FireBaseModel.Model.findOne({ user: appointment.user });
      var user = await UserModel.Model.findOne({ _id: appointment.user });
      if (appont.appoint_date && appont.status == 'registed') {
        // Check before 1 day , today
        var appointDate = moment(appont.appoint_date);
        var current = moment();
        var duration = current.diff(appointDate, 'days'); // 1
        if (duration == 1) {
          // Before 1 day
          // Send Noti
          var notiData = ScheduleConst.Notification.Schedule.REMIND;
          var source = ScheduleConst.Sources.filter(item => item.key == appointment.source);
          notiData.title = notiData.title.replace('@Date@', 'Ngày mai');
          notiData.title = notiData.title.replace('@hospitalName@', source[0].name);
          notiData.body = notiData.body.replace('@Date@', 'Ngày mai');
          notiData.body = notiData.body.replace(
            '@Detail@',
            `Số thứ tự của bạn là ${appointment.order_num}. Phòng ${appointment.clinic}. Ngày ${moment(
              appointment.appoint_date
            )}`
          );
          notiData.type = '1';
          notiData.extra.schedule = appointment._id;
          try {
            var sendNoti = await PushNotification.SendNotificationWithPromise(notiData, firebaseToken.token);
          } catch (error) {
            console.error('[Reminder] Error: ', error, ' - data: ', JSON.stringify(notiData, null, 2));
          }
          // Send SMS
          var smsData = ScheduleConst.SMS.Schedule.REMIND;
          smsData = smsData.replace('@Date@', 'Ngày mai');
          smsData = smsData.replace(
            '@Detail@',
            `So thu tu cua ban la ${appointment.order_num}. Phong ${appointment.clinic}. Ngay ${moment(
              appointment.appoint_date
            )}`
          );
          var SMS = await SMSService.SendSMS(user.username, smsData);
        } else if (duration == 0) {
          // Send Noti
          var notiData = ScheduleConst.Notification.Schedule.REMIND;
          var source = ScheduleConst.Sources.filter(item => item.key == appointment.source);
          notiData.title = notiData.title.replace('@Date@', 'Hôm nay');
          notiData.title = notiData.title.replace('@hospitalName@', source[0].name);
          notiData.body = notiData.body.replace('@Date@', 'Hôm nay');
          notiData.body = notiData.body.replace(
            '@Detail@',
            `Số thứ tự của bạn là ${appointment.order_num}. Phòng ${appointment.clinic}. Ngày ${moment(
              appointment.appoint_date
            )}`
          );
          notiData.type = '1';
          notiData.extra.schedule = appointment._id;
          try {
            var sendNoti = await PushNotification.SendNotificationWithPromise(notiData, firebaseToken.token);
          } catch (error) {
            console.error('[Reminder] Error: ', error, ' - data: ', JSON.stringify(notiData, null, 2));
          }
          // Send SMS
          var smsData = ScheduleConst.SMS.Schedule.REMIND;
          smsData = smsData.replace('@Date@', 'Hôm nay');
          smsData = smsData.replace(
            '@Detail@',
            `So thu tu cua ban la ${appointment.order_num}. Phong ${appointment.clinic}. Ngay ${moment(
              appointment.appoint_date
            )}`
          );
          var SMS = await SMSService.SendSMS(user.username, smsData);
        }
      }
    } catch (ex) {
      console.error(ex);
      return false;
    }
  }
};
