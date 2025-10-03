var mongoose = require('mongoose');
var Helper = require('../../helper/helper');
var logger = require('../../helper/logger');
var ErrUtil = require('../../error_code');
var logModel = {
  funcName: '',
  fileName: 'point',
  type: 'model'
};
var logObj = '';
var Schema = mongoose.Schema;

var HisPointModel = require('./hisPointModel');
var PushNoti = require('../../helper/push_notification');
var UserModel = require('../../models/user');

var PointSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true
    },
    balance: {
      type: Number,
      default: 0
    },
    delete: {
      type: Boolean,
      default: false
    },
    updated_time: [],
    created_time: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false,
    collection: 'point_account',
    usePushEach: true
  }
);

var PointAccountModel = mongoose.model('point_account', PointSchema, 'point_account');
const pointTypes = require('./types_const');

module.exports = {
  Model: PointAccountModel,
  Deposit_Balance: function(owner, data, createdBy = null, cb) {
    var point = data.point,
      type = data.type,
      other_inv_code = data.invoice_code || '',
      note = data.note || '',
      amount = data.amount,
      invoiceId = data.invoiceId || null;
    var createdById = (createdBy && createdBy._id) || null;
    if (!Number.isInteger(point)) return cb(new Error('Point have to Integer!'));
    if (point == 0) return cb(new Error('Point have to difference 0!'));
    try {
      var contentPushNoti = {
        extra: {},
        type: 201,
        title: 'Điểm thưởng'
      };

      var content = '',
        withdraw = false,
        deposit = false;
      if (point < 0) {
        content = 'Refund';
        withdraw = true;
        contentPushNoti.body =
          point + ' điểm thưởng từ giao dịch ' + contentType(type) + ' của bạn bị trừ do huỷ dịch vụ';
      } else {
        content = 'Chiết khấu từ thanh toán';
        deposit = true;
        contentPushNoti.body = 'Bạn được cộng ' + point + contentType(type);
      }

      PointAccountModel.findOne({
        user: owner._id
      }).then(
        async function(data) {
          //Check Exist with type royal tea
          if (type == 'royal_tea') {
            var hisPoint = await HisPointModel.Model.findOne({
              other_inv_code: other_inv_code.toUpperCase()
            });
            if (hisPoint) return cb(new Error('Mã HĐ đã tồn tại không thể tạo.'));
          }

          if (data) {
            data.balance += point;
            if (data.balance < 0) data.balance = 0;
            data.updated_time.push(new Date());
            data.save().then(function(success) {
              HisPointModel.CreateHis(
                owner._id,
                content,
                point,
                success._id,
                type,
                invoiceId,
                withdraw,
                deposit,
                createdById,
                function(err, his) {
                  PushNoti.UseNotificationOnSocial(owner.token, owner._id, contentPushNoti, 'default', function(
                    error,
                    success
                  ) {
                    console.log('EXchangevoucher');
                  });
                },
                other_inv_code,
                note,
                amount
              );
              return cb(false, success);
            });
          } else {
            if (point < 0) return cb(new Error('Không thể tạo account point từ số âm'));
            var newAccount = {
              balance: point,
              user: owner._id,
              updated_time: [new Date()]
            };
            PointAccountModel.create(newAccount).then(function(success) {
              HisPointModel.CreateHis(
                owner._id,
                content,
                point,
                success._id,
                type,
                invoiceId,
                false,
                true,
                createdById,
                function(err, his) {
                  PushNoti.UseNotificationOnSocial(owner.token, owner._id, contentPushNoti, 'default', function(
                    error,
                    success
                  ) {
                    console.log('EXchangevoucher');
                  });
                },
                other_inv_code,
                note,
                amount
              );
              return cb(false, success);
            });
          }
        },
        function(error) {
          return cb(error);
        }
      );
    } catch (error) {
      console.error(error);
      x;
      return cb(error);
    }
  },
  Owner_Account: function(owner, cb) {
    try {
      PointAccountModel.findOne({
        user: owner._id
      }).then(function(data) {
        if (data && (data.balance || data.balance == 0)) return cb(null, data.balance);
        else return cb(null, false);
      });
    } catch (error) {
      return cb(error);
    }
  },
  Owner_AccountPromise: async owner => {
    try {
      let result = null;
      const pointAccount = await PointAccountModel.findOne({
        user: owner._id
      });
      if (pointAccount && (pointAccount.balance || pointAccount.balance == 0)) {
        result = pointAccount.balance;
      }
      return result;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  DoPay: async (owner, voucher, cb) => {
    try {
      var rewards = voucher.rewards;
      var data = await PointAccountModel.findOne({
        user: owner._id
      }).then();
      if (!data) {
        if (rewards == 0)
          data = await PointAccountModel.create({
            user: owner._id
          }).then();
        else return cb(new Error('Problem with data'));
      }
      if (data) {
        var balance = data.balance - rewards;
        PointAccountModel.update(
          {
            _id: data._id
          },
          {
            $set: {
              balance: balance
            },
            $addToSet: {
              updated_time: new Date()
            }
          },
          {
            new: true
          }
        ).then(
          function(success) {
            var content = 'Mua voucher ' + voucher.title;
            var setType = voucher.pointType || 'buy_voucher';
            HisPointModel.CreateHis(
              owner._id,
              content,
              0 - rewards,
              data._id,
              setType,
              null,
              true,
              false,
              null,
              function(err, his) {
                console.log('his', his);
                var data = {
                  title: 'Đổi voucher thành công',
                  body: 'Voucher ' + voucher.title + ' đã được thêm vào quà của bạn',
                  type: 200,
                  extra: {}
                };

                PushNoti.UseNotificationOnSocial(owner.token, owner._id, data, 'default', function(error, success) {
                  console.log('EXchangevoucher');
                });
              }
            );

            return cb(null, success);
          },
          function(error) {
            return cb(error);
          }
        );
      }
    } catch (error) {
      return cb(error);
    }
  },
  GetHistory: async function(req, res, next) {
    try {
      var query = req.query || {};
      var userId = req.user._id;
      var limit = parseInt(query['limit']) || 20,
        page = parseInt(query['page']) || 1,
        sort = query['sort'] || {
          created_time: -1
        };

      var skip = (page - 1) * limit;
      var condition = {
        user: userId
      };
      if (req.user.type != 2 && req.user.type != 3) {
        userId = null;
        condition = {};
        if (query.user) condition.user = query.user;
      }

      console.log('hello');

      if (userId)
        PointAccountModel.findOne(condition).then(function(data) {
          if (!data) return Helper.ResponseFormat(res, true, []);
          else
            HisPointModel.Model.aggregate([
              {
                $match: {
                  user: userId,
                  pointAccount: data._id
                }
              },
              {
                $sort: sort
              },
              {
                $skip: skip
              },
              {
                $limit: limit
              }
            ])
              // .sort(sort)
              // .skip(skip)
              // .limit(limit)
              .exec(async function(err, data) {
                if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                if (!data) return Helper.ResponseFormat(res, true, []);
                data = JSON.parse(JSON.stringify(data));
                data.forEach((item, index) => {
                  data[index].type_des = TypeDesReturn(item.type);
                  if (item.type == 'gym' || item.type == 'royal_tea' || item.type == 'drugStore')
                    item.type = 'promotion';
                });

                return Helper.ResponseFormat(res, true, data);
              });
        });
      else {
        if (query.from) {
          if (!condition['$and']) condition['$and'] = [];

          condition['$and'].push({
            created_time: { $gte: new Date(query.from) }
          });
        }

        if (query.to) {
          if (!condition['$and']) condition['$and'] = [];

          condition['$and'].push({
            created_time: { $lte: new Date(query.to) }
          });
        }

        if (query.other_inv_code) condition.other_inv_code = query.other_inv_code;

        if (query.phone) {
          var queryUser = await UserModel.Model.findOne({
            username: query.phone
          });
          condition.user = queryUser._id;
        }

        if (query.type) condition.type = query.type;

        console.log('condition == ', condition);
        var data = await HisPointModel.Model.aggregate([
          {
            $match: condition
          },
          {
            $sort: sort
          },
          {
            $skip: skip
          },
          {
            $limit: limit
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user'
            }
          },
          { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from: 'users',
              localField: 'createdBy',
              foreignField: '_id',
              as: 'createdBy'
            }
          },
          { $unwind: { path: '$createdBy', preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 1,
              'user.first_name': 1,
              'user.last_name': 1,
              'user.username': 1,
              'createdBy.first_name': 1,
              'createdBy.last_name': 1,
              'createdBy.username': 1,
              type: 1,
              content: 1,
              deposit: 1,
              other_inv_code: 1,
              amount: 1,
              note: 1,
              created_time: 1
            }
          }
        ]);
        // .sort(sort)
        // .skip(skip)
        // .limit(limit)
        // .lookup({
        //     "from": "users",
        //     "localField": "user",
        //     "foreignField": "_id",
        //     "as": "user"
        // })
        // .unwind({ path: '$user', preserveNullAndEmptyArrays: true })
        // .lookup({
        //     "from": "users",
        //     "localField": "createdBy",
        //     "foreignField": "_id",
        //     "as": "createdBy"
        // })
        // .unwind({ path: '$createdBy', preserveNullAndEmptyArrays: true })
        // .project({
        //     "_id": 1,
        //     "user.first_name": 1,
        //     "user.last_name": 1,
        //     "user.username": 1,
        //     "createdBy.first_name": 1,
        //     "createdBy.last_name": 1,
        //     "createdBy.username": 1,
        //     "type": 1,
        //     "content": 1,
        //     "deposit": 1,
        //     "other_inv_code": 1,
        //     "amount": 1,
        //     "note": 1,
        //     "created_time": 1
        // })

        data = JSON.parse(JSON.stringify(data));
        data.forEach((item, index) => {
          data[index].type_des = TypeDesReturn(item.type);
          if (item.type == 'gym' || item.type == 'royal_tea' || item.type == 'drugStore') item.type = 'promotion';
        });

        var count = await HisPointModel.Model.count(condition);
        var report = {};
        if (query.report) {
          report = await HisPointModel.Model.aggregate()
            .match(condition)
            .group({
              _id: null,
              total_money: { $sum: '$amount' },
              total_point_withdraw: { $sum: '$withdraw' },
              total_point_deposit: { $sum: '$deposit' }
            });
          if (report.length > 0) {
            report = report[0];
            delete report._id;
          }
        }
        Helper.ResponseFormat(res, true, {
          count: count,
          data: data,
          report: report
        });
      }
    } catch (error) {
      console.error(error);
      return Helper.ResponseFormat(
        res,
        false,
        {},
        Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'en'))
      );
    }
  },
  HisPointMangement: function(req, res, next) {
    var query = req.headers || {};
    var limit = parseInt(query['limit']) || 20,
      page = parseInt(query['page']) || 1,
      sort = query['sort'] || {
        created_time: -1
      };
    var skip = (page - 1) * limit;
    var userId = req.params.userId;
    if (!userId) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
    GetHistoryPoint(res, userId, sort, skip, limit);
  },
  List_Types: function(req, res, next) {
    try {
      var listTypeRes = [];
      pointTypes.forEach(pointType => {
        if (pointType.web_show)
          listTypeRes.push({
            key: pointType.key,
            value: pointType.value
          });
      });

      return Helper.ResponseFormat(res, true, listTypeRes);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
    }
  },
  GET_BY_OTHER_INV: async function(req, res, next) {
    try {
      var params = req.params;
      var query = req.query;
      if (!params || !params.code)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      var hisPoint = await HisPointModel.Model.findOne({
        other_inv_code: params.code.trim().toUpperCase()
      });
      if (!hisPoint) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('CodeInvalid', 'en'));

      Helper.successHandler(res, true, 200, hisPoint);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  Pay: async (owner, amount, type) => {
    try {
      var pointAcct = await PointAccountModel.findOne({ user: owner._id });
      if (!pointAcct) return false;

      if (pointAcct.balance < amount) return false;

      if (type == 'oh_foundation') {
        var balance = pointAcct.balance - amount;
        var update = await PointAccountModel.update(
          { _id: pointAcct._id },
          {
            $set: {
              balance: balance
            },
            $addToSet: {
              updated_time: new Date()
            }
          },
          {
            new: true
          }
        );

        console.log('update ==', update);

        var content = 'Quyên góp từ thiện';
        if (!update) return false;

        HisPointModel.CreateHis(
          owner._id,
          content,
          0 - amount,
          pointAcct._id,
          'oh_foundation',
          null,
          true,
          false,
          null,
          function(err, his) {
            console.log('his', his);
            var data = {
              title: 'Quyên góp thành công',
              body: `bạn vừa quyên góp thành công ${amount} điểm.`,
              type: 1,
              extra: {}
            };

            PushNoti.UseNotificationOnSocial(owner.token, owner._id, data, 'default', function(error, success) {
              console.log('EXchangevoucher');
            });
          }
        );

        return true;
      } else return false;
    } catch (ex) {
      console.error(ex);
      return false;
    }
  }
};

function GetHistoryPoint(res, userId, sort, skip, limit) {
  PointAccountModel.findOne({
    user: userId
  }).then(function(data) {
    if (!data) return Helper.ResponseFormat(res, true, []);
    else {
      var reData = {
        balance: data.balance,
        data: []
      };
      var filter = {
        $and: [
          {
            user: userId
          },
          {
            pointAccount: data._id
          }
        ]
      };
      HisPointModel.Model.count(filter).then(function(count) {
        reData.totals = count;
        if (count == 0) {
          return Helper.ResponseFormat(res, true, reData);
        }

        HisPointModel.Model.aggregate({
          $match: filter
        })
          .lookup({
            from: 'users',
            localField: 'createdBy',
            foreignField: '_id',
            as: 'createdBy'
          })
          .unwind({
            path: '$createdBy',
            preserveNullAndEmptyArrays: true
          })
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .project({
            'createdBy.password': 0,
            'createdBy.his_info': 0,
            'createdBy.connections': 0,
            'createdBy.secret': 0,
            'createdBy.token': 0,
            'createdBy.removeDiacriticsArray': 0,
            'createdBy.seq': 0,
            'createdBy.removeDiacriticsFirstname': 0,
            'createdBy.removeDiacriticsLastname': 0,
            'createdBy.code': 0,
            'createdBy.keywords': 0
          })
          .exec(function(err, his) {
            if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
            if (!data) return Helper.ResponseFormat(res, true, []);
            reData.data = JSON.parse(JSON.stringify(his));
            return Helper.ResponseFormat(res, true, reData);
          });
      });
    }
  });
}

function contentType(type) {
  var text = ' điểm cho giao dịch ';
  for (var i = 0; i < pointTypes.length; i++) {
    pointType = pointTypes[i];
    if (type && pointType) {
      if (pointType.key.trim().toUpperCase() == type.toUpperCase()) return ' điểm cho giao dịch ' + pointType.text;
    }
  }

  return text;
}

function TypeDesReturn(type) {
  for (var i = 0; i < pointTypes.length; i++) {
    pointType = pointTypes[i];
    if (type && pointType) {
      if (pointType.key.trim().toUpperCase() == type.toUpperCase()) return pointType.value;
    }
  }

  return '';
}
