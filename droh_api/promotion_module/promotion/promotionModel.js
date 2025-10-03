/**
 * @name promotion
 * @param type normal or auto
 * @param content
 * @param title required for promotion
 * @param start date
 * @param end date
 * @param promotionCodes object code, primary is  status used
 * @param options 'one for all': each code is used more allow counts   . 'only one' : Each code is only used once
 * @param target is allowed to use
 * @param discountType option discount allow percent or amount
 * @param discount
 */

var mongoose = require('mongoose');
var Q = require('q');
var Helper = require('../../helper/helper');
var logger = require('../../helper/logger');
var moment = require('moment');
var Config = require('../../config/config.json');
var logModel = {
  funcName: '',
  fileName: 'promotion',
  type: 'model'
};
var logObj = '';

var Schema = mongoose.Schema;

var ExchangeModel = require('../exchange/exchangeVoucher');

var Email = require('../mail');
var TemplatePromotion = require('../emailSendNotiPromotion');

var ServiceModel = require('../../models/service');

var User = require('../../models/user');
const _ = require('underscore');
const UserGroupMapping = require('../../groups_user/groupMapping/groupMapping');
const SchemaMiddleware = require('../../helper/schema_middleware');

const PromotionSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['auto', 'normal'],
      default: 'normal',
      required: true
    },
    options: {
      type: String,
      enum: ['one for all', 'only one'],
      default: 'one for all',
      required: true
    },
    count: {
      type: Number,
      min: 0,
      max: 20000,
      default: 0,
      required: () => {
        return this.options === 'one for all' ? true : false;
      }
    },
    used: {
      type: Number,
      default: 0
    },
    content: String,
    banner: {
      type: Schema.Types.ObjectId
    },
    title: {
      type: String,
      required: true
    },
    start: {
      type: Date,
      default: Date.now,
      required: true
    },
    end: {
      type: Date
    },
    active: {
      type: Boolean,
      required: true,
      default: true
    },
    targetType: {
      type: String,
      enum: ['all', 'private', 'special']
    },
    targets: {
      type: Array
    },
    userGroups: [Schema.Types.ObjectId],
    promotionCodes: [
      {
        code: String,
        isUsed: {
          type: Boolean,
          default: false
        }
      }
    ],
    promotionCodeSendVoucher: [
      {
        code: String,
        user: Schema.Types.ObjectId,
        _id: false
      }
    ],
    serviceType: {
      type: String,
      enum: [
        'video',
        'chat',
        'service',
        'prescription',
        'paraclinical',
        'appointment',
        'promo_exam',
        'schedule_appointment',
        'referal',
        'other',
        'allService',
        'urbox_tet2020',
        'dice_game',
        'video_call_schedule'
      ],
      required: true
    },
    source: { type: String, enum: ['hong_duc', 'nhi_dong', 'ung_buou', 'drkhoa'] },
    serviceId: {
      type: Schema.Types.ObjectId
    },
    servicePackageId: {
      type: Schema.Types.ObjectId
    },
    urboxId: {
      type: Schema.Types.ObjectId,
      required: function() {
        return this.serviceType === 'urbox_tet2020';
      }
    },
    discountType: {
      type: String,
      enum: ['percent', 'amount'],
      required: function() {
        return !['urbox_tet2020', 'promo_exam'].includes(this.serviceType);
      }
    },
    payment: {
      type: String,
      enum: ['all', 'prepay', 'postpaid'],
      required: function() {
        return !['urbox_tet2020', 'promo_exam'].includes(this.serviceType);
      }
    },
    discount: {
      type: Number, // example 100.0000 (vnd) or 20 (%),
      required: function() {
        return !['urbox_tet2020', 'promo_exam'].includes(this.serviceType);
      }
    },
    createdById: {
      type: Schema.Types.ObjectId,
      required: function() {
        if (!this.createdBySystem) return true;
        else return false;
      }
    },
    createdBySystem: {
      type: Boolean,
      default: false
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    update: [
      {
        time: Date,
        user: Schema.Types.ObjectId
      }
    ],
    delete: {
      type: Boolean,
      default: false
    },
    useMore: {
      type: Boolean,
      default: false
    },
    isFristTime: { type: Boolean, default: false },
    disable_search: { type: Boolean, default: false },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
  },
  {
    versionKey: false,
    collection: 'promotion_new'
  }
);

/*PromotionSchema.index({
    promotionCodes : 1,
    created_time : -1,
    discount : 1,
    createdById : 1,
    action : 1,
    discountType : 1,
    service : 1,
    voucher : 1,
    start : -1,
    end : -1,
    serviceType : 1
})*/
// PromotionModel.pre('update', function (next) {

//     console.log('update ===>', this)
//     next()

// })
//Middle ware
SchemaMiddleware.pre(PromotionSchema);

PromotionSchema.pre('save', function(next) {
  var self = this;
  self.modified_time = new Date();
  //Disable customer search and apply:
  if(self.serviceType == "dice_game" || self.serviceType == "urbox_tet2020"){
    self.disable_search = true;
  }
  if (self.isNew) {
    var promotionCodes = self.promotionCodes.map(function(element) {
      return element.code;
    });
    console.log('promotionCodes create admin', promotionCodes);

    var today = moment(new Date())
      .hours(0)
      .minutes(0)
      .second(1);
    self.constructor
      .find({
        active: true,
        delete: false,
        end: {
          $gte: new Date(today)
        },
        'promotionCodes.code': {
          $in: promotionCodes
        }
      })
      .then(function(data) {
        console.log('datapromotionCodes', data);
        if (data && data.length > 0) return next(new Error('Có mã khuyến mãi đã được tạo cho chương trình khác'));
        else next();
      });
  } else next();
});

PromotionSchema.pre('findOneAndUpdate', function(next) {
  var self = this;
  self.disable_search = false;
  if(self.serviceType == "dice_game" || self.serviceType == "urbox_tet2020"){
    self.disable_search = true;
  }
  next();
});

PromotionSchema.post('save', function(post, next) {
  console.log('new save promotion');
  if (post.title) {
    User.Model.findById(post.createdById, function(err, result) {
      var creator = '';
      if (result) {
        creator = (result.first_name || '') + ' ' + (result.last_name || '');
      }
      Email.transporterEmail(Config.emailsPromotion, 'New Promotion', '', TemplatePromotion(post, creator));
    });
  }
  next();
});

var PromotionModel = mongoose.model('promotion', PromotionSchema, 'promotion_new');

module.exports = {
  Model: PromotionModel,
  GetList: function(options, limit, skip, sort) {
    return Q.Promise(function(resolve, reject) {
      options = options || {
        delete: false
      };
      console.log('opntsopn', options);

      var condition = options;
      var fileds = {
        _id: 1,
        title: 1,
        count: 1,
        targetType: 1,
        start: 1,
        end: 1,
        type: 1,
        created_time: 1,
        serviceType: 1,
        discount: 1,
        discountType: 1,
        active: 1,
        used: 1,
        promotionCodes: 1,
        payment: 1
      };
      var data = {
        totals: 0,
        result: []
      };
      try {
        PromotionModel.count(condition).then(function(counts) {
          console.log('counts', counts);
          if (!counts) {
            return resolve(data);
          }
          PromotionModel.aggregate()
            .match(condition)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .project(fileds)
            .exec(function(err, result) {
              if (err) {
                console.log('error ', err);
                logger.error(err, logObj);
                return reject(err);
              }
              data.totals = counts;
              data.result = result;
              resolve(data);
            });
        });
      } catch (ex) {
        console.log('exception  ', ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  Create: function(promotion) {
    return Q.Promise(function(resolve, reject) {
      try {
        PromotionModel.create(promotion, function(err, result) {
          if (err) {
            console.log('error ', err);
            logger.error(err, logObj);
            return reject(err);
          }

          console.log('result == ', result);
          resolve(result);
        });
      } catch (ex) {
        console.log('exception  ', ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  FindIdAndUpdate: function(id, updateInfo) {
    return Q.Promise(function(resolve, reject) {
      try {
        PromotionModel.findByIdAndUpdate(
          id,
          {
            $set: updateInfo
          },
          {
            new: true
          },
          function(err, result) {
            if (err) {
              console.log('error ', err);
              logger.error(err, logObj);
              return reject(err);
            }

            console.log('result == ', result);
            resolve(result);
          }
        );
      } catch (ex) {
        console.log('exception  ', ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  CheckApplyUseCode: async (owner, code, isSearch, cb) => {
    try {
      code = code ? code.toUpperCase() : ''
      var today = moment(new Date())
        .hours(0)
        .minutes(0)
        .second(1);

      let checkGroup;
      var filter = {
        $and: [
          { promotionCodes: { $elemMatch: { code: code, isUsed: false } } },
          { active: true },
          { end: { $gte: new Date(today) } },
          { delete: false }
        ]
      };
      console.log( JSON.stringify(filter))
      let promo = await PromotionModel.findOne(filter);

      console.log('promo  === ', promo);
      if (!promo) return cb(new Error('PromitionCodeNotExits'));
      else {
        if (promo.serviceType === 'urbox_tet2020') {
          const ExModel = require('../exchange/exchangeVoucher');
          return await UseUpdateCode(ExModel, promo, cb);
        }

        if (promo.userGroups && promo.userGroups.length > 0)
          checkGroup = await UserGroupMapping.CheckUserInGroup(promo.userGroups, owner._id);
        if (promo.isFristTime) {
          return cb(new Error('FristTimeError'));
        }
        if (promo.targetType == 'all' || promo.targets.indexOf(owner.username) > -1 || checkGroup) {
          return await countinueCheck(promo, owner, isSearch, cb);
        } else {
          return cb(new Error('CanNotUseThisCode'));
        }
      }
    } catch (error) {
      console.log('error check code', error);
      return cb(error);
    }

    async function countinueCheck(promo, owner, isSearch, cb) {
      if (promo.options == 'one for all') {
        return await checkOptionsPromotion(owner, promo, isSearch);
      } else {
        var codeSendVouchers = _.map(promo.promotionCodeSendVoucher, function(item) {
          if (item.code == code) return item;
        })[0];
        if (!codeSendVouchers || (codeSendVouchers && codeSendVouchers.user.toString() == owner._id.toString())) {
          return await checkOptionsPromotion(owner, promo, isSearch, 'new');
        } else {
          return cb(new Error('cannot use code'));
        }
      }
    }

    async function checkOptionsPromotion(owner, promo, isSearch, status) {
      try {
        var ExModel = require('../exchange/exchangeVoucher');
        var filter = { buyer: owner._id, promotion: promo._id };

        if (promo.useMore || status) filter['status'] = 'new';

        let data = await ExModel.Model.find(filter);
        if (data) {
          if (data.isFristTime) {
            return cb(new Error('FristTimeError'));
          }
          if (
            (data.length && data[0].status === 'new') ||
            (data.length && promo.options == 'one for all' && !promo.useMore)
          ) {
            return cb(new Error('UsedCodeError'));
          }
        }
        // if ((data && data.length && data[0].status === "new") ||
        // (data.length && promo.options == "one for all" && !promo.useMore))
        // { return cb(new Error("can not use code " + code)); }
        console.log('data', data, isSearch);
        if (isSearch) {
          return cb(null, promo);
        } else {
          // Check referal
          if (promo.serviceType == 'referal') {
            // Check Exchage
            var exchangeReferal = await ExModel.Model.findOne({ isReferal: true, buyer: owner._id });
            console.log('referal exchangeReferal', exchangeReferal);

            if (exchangeReferal) {
              return cb('ReferalUsed');
            }
          }
          return await UseUpdateCode(ExModel, promo, cb);
        }
      } catch (error) {
        console.error('[checkOptionsPromotion] has error', error.message);
      }
    }

    async function UseUpdateCode(ExModel, promo, cb) {
      try {
        var counts = await ExModel.Model.count({ promotion: promo._id }).then();
        var used = counts || 0;
        // let updateData = { isFristTime: false };
        let updateData = {};
        if (promo.used <= used) used += 1;
        if (used < promo.used) used = promo.used;

        if (promo.options == 'one for all') {
          if (promo.count == promo.used) {
            return cb('PR404');
          }
          updateData.used = used;
          PromotionModel.update({ _id: promo._id }, { $set: updateData }, { new: true }).then(function(updated) {
            console.log('updated', updated);
            return cb(null, promo);
          });
        } else {
          if (promo.promotionCodes.length == promo.used) {
            return cb('PR404');
          }

          var _codes = JSON.parse(JSON.stringify(promo.promotionCodes));
          _codes.forEach(function(element) {
            if (element && element.code === code) {
              element.isUsed = true;
            }
          }, this);
          updateData.promotionCodes = _codes;
          updateData.used = used;
          PromotionModel.update({ _id: promo._id }, { $set: updateData }, { new: true }).then(function(updated) {
            console.log('updated', updated);
            return cb(null, promo);
          });
        }
      } catch (error) {
        return cb(error);
      }
    }
  },
  CheckUseCode: async (owner, code, isSearch, cb) => {
    try {
      var today = new Date()
      today.setHours(0,0,0,1)

      let checkGroup;
      var filter = {
        "promotionCodes":{"$elemMatch":{"code": new RegExp(`^${code}$`, 'i'),"isUsed":false}},
        "end":{"$gte":new Date(today)},
        "active":true,
        "delete":{"$ne":true}
      }
      let promo = await PromotionModel.findOne(filter).lean();

      console.log('promo  === ', promo, 'owner.username ', owner.username);
      if (!promo) return cb(new Error('promitionCode no exits'));
      else {
        if (promo.userGroups && promo.userGroups.length > 0)
          checkGroup = await UserGroupMapping.CheckUserInGroup(promo.userGroups, owner._id);
        if (promo.isFristTime) {
          return cb(new Error('FristTimeError'));
        }
        if (promo.disable_search) {
          return cb(new Error('This promotion is disabled Search'));
        }
        if (promo.targetType == 'all' || promo.targets.indexOf(owner.username) > -1 || checkGroup) {
          return await countinueCheck(promo, owner, isSearch, cb);
        } else {
          return cb(new Error('Can not use this code'));
        }
      }
    } catch (error) {
      console.log('error check code', error);
      return cb(error);
    }

    async function countinueCheck(promo, owner, isSearch, cb) {
      if (promo.options == 'one for all') {
        return await checkOptionsPromotion(owner, promo, isSearch);
      } else {
        var codeSendVouchers = _.map(promo.promotionCodeSendVoucher, function(item) {
          if (item.code == code) return item;
        })[0];
        if (!codeSendVouchers || (codeSendVouchers && codeSendVouchers.user.toString() == owner._id.toString())) {
          return await checkOptionsPromotion(owner, promo, isSearch, 'new');
        } else {
          return cb(new Error('cannot use code'));
        }
      }
    }

    async function checkOptionsPromotion(owner, promo, isSearch, status) {
      try {
        var ExModel = require('../exchange/exchangeVoucher');
        var filter = { buyer: owner._id, promotion: promo._id };

        if (promo.useMore || status) filter['status'] = 'new';

        let data = await ExModel.Model.find(filter);
        if (
          (data.length && data[0].status === 'new') ||
          (data.length && promo.options == 'one for all' && !promo.useMore)
        ) {
          return cb(new Error('can not use code ' + code));
        }
        // if ((data && data.length && data[0].status === "new") ||
        // (data.length && promo.options == "one for all" && !promo.useMore))
        // { return cb(new Error("can not use code " + code)); }
        console.log('data', data, isSearch);
        if (isSearch) {
          return cb(null, promo);
        } else {
          // Check referal
          if (promo.serviceType == 'referal') {
            // Check Exchage
            var exchangeReferal = await ExModel.Model.findOne({ isReferal: true, buyer: owner._id });
            console.log('referal exchangeReferal', exchangeReferal);

            if (exchangeReferal) {
              return cb('ReferalUsed');
            }
          }
          return await UseUpdateCode(ExModel, promo, cb);
        }
      } catch (error) {
        console.error('[checkOptionsPromotion] has error', error.message);
      }
    }

    async function UseUpdateCode(ExModel, promo, cb) {
      try {
        var counts = await ExModel.Model.count({ promotion: promo._id }).then();
        var used = counts || 0;
        // let updateData = { isFristTime: false };
        let updateData = {};
        if (promo.used <= used) used += 1;
        if (used < promo.used) used = promo.used;

        if (promo.options == 'one for all') {
          if (promo.count == promo.used) {
            return cb('PR404');
          }
          updateData.used = used;
          PromotionModel.update({ _id: promo._id }, { $set: updateData }, { new: true }).then(function(updated) {
            console.log('updated', updated);
            return cb(null, promo);
          });
        } else {
          if (promo.promotionCodes.length == promo.used) {
            return cb('PR404');
          }

          var _codes = JSON.parse(JSON.stringify(promo.promotionCodes));
          _codes.forEach(function(element) {
            if (element && element.code === code) {
              element.isUsed = true;
            }
          }, this);
          updateData.promotionCodes = _codes;
          updateData.used = used;
          PromotionModel.update({ _id: promo._id }, { $set: updateData }, { new: true }).then(function(updated) {
            console.log('updated', updated);
            return cb(null, promo);
          });
        }
      } catch (error) {
        return cb(error);
      }
    }
  }
};
