var schedule = require('node-schedule');
var _ = require('underscore');
var moment = require('moment');
var ExchangeModel = require('./exchange/exchangeVoucher');
var Mail = require('./mail');
var app = require('../app');
var PushNoti = require('../helper/push_notification');

module.exports.ChangeExpire = function(app) {
  console.log('start schedule');
  var j = schedule.scheduleJob('0 0 * * *', function() {
    // Run daily
    console.log('Schedule run', moment().format('DD-MM-YYYY HH:mm:ss'));
    updateExpire();
  });
};

module.exports.NotiBeforeExpire = function(app) {
  console.log('start schedule noti');
  var f = schedule.scheduleJob({ hour: 08, minute: 00 }, function() {
    console.log('Run daily 8 am');
    NotiForUserBeforeExpire();
  });
};

function NotiForUserBeforeExpire() {
  var day = moment()
    .hours(23)
    .minutes(59)
    .seconds(59);
  var afterDay = day.add(1, 'day');

  ExchangeModel.Model.aggregate()
    .match({
      status: 'new',
      expire: { $lt: new Date(afterDay) }
    })
    .lookup({
      from: 'buyer',
      localField: 'users',
      foreignField: '_id',
      as: 'buyer'
    })
    .lookup({
      from: 'promotion_new',
      localField: 'promotion',
      foreignField: '_id',
      as: 'promotion'
    })
    .unwind({
      path: '$promotion',
      preserveNullAndEmptyArrays: true
    })
    .lookup({
      from: 'voucher',
      localField: 'voucher',
      foreignField: '_id',
      as: 'voucher'
    })
    .unwind({
      path: '$voucher',
      preserveNullAndEmptyArrays: true
    })
    .unwind({
      path: '$buyer',
      preserveNullAndEmptyArrays: true
    })
    .then(function(data) {
      if (data && data.length) {
        var i = 0,
          length = data.length;
        for (i; i < length; ++i) {
          const exchange = data[i];
          var user = exchange.buyer;
          var exName =
            (exchange.promotion && exchange.promotion.title) ||
            (exchange.voucher && exchange.voucher.title) ||
            'Quà của bạn';

          var noti = {
            title: 'Ưu đãi của bạn sắp hết hạn',
            body: exName + ' chỉ còn trong 1 ngày nữa.' + ' Dùng ngay kẻo hết hạn!',
            type: 200,
            extra: {
              exchangeId: exchange._id
            }
          };
          if (user)
            PushNoti.UseNotificationOnSocial(user.token, user._id, noti, 'default', function(error, success) {
              console.log('NotiForUserBeforeExpire');
            });
        }
      }
    });
}

function updateExpire() {
  var now = moment();
  var beforeDay = now.subtract(1, 'day');
  ExchangeModel.Model.find({
    status: 'new',
    expire: { $lt: new Date(now) }
  }).then(function(data) {
    if (data && data.length) {
      console.log('length', data.length);
      var i = 0,
        length = data.length;
      for (i; i < length; ++i) {
        var ex = data[i];
        ex.status = 'expire';
        ex.save();
        if (i == length - 1) break;
      }
    }
  });
}
