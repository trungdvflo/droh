var mongoose = require("mongoose");
var Q = require("q");
var Helper = require("../../helper/helper");
var logger = require("../../helper/logger");
var logModel = {
  funcName: "",
  fileName: "exchange-voucher",
  type: "model"
};
var logObj = "";
var VoucherModel = require("../voucher/voucherModel");
var PushNoti = require("../../helper/push_notification");
var UserModel = require("../../models/user");
var PromotionModel = require("../promotion/promotionModel");
const _ = require("underscore");
const { clearDataByKey, scanAllKey } = require("../../helper/redis_connect");

/**
 * @name Exchange point to voucher (gift, e-voucher), input promotion exchange discount
 */

var Schema = mongoose.Schema;

const Exchange = new Schema(
  {
    voucher: {
      type: Schema.Types.ObjectId
    },
    status: {
      type: "String",
      enum: ["used", "expire", "new"],
      required: true
    },
    expire: {
      type: Date
    },
    buyer: {
      type: Schema.Types.ObjectId,
      required: true
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: true
    },
    delete: {
      type: Boolean,
      default: false
    },
    updated_time: [],
    promotion: {
      type: Schema.Types.ObjectId,
      ref: 'promotion'
    },
    promotionCode: {
      type: String
    },
    payment: {
      type: String
    },
    urBoxVoucher: Object,
    invoiceCode: String,
    isReferal: { type: Boolean, default: false },
    isFristTime: { type: Boolean, default: false }
  },
  {
    versionKey: false,
    collection: "exchangeVoucher"
  }
);

// const allKey = ["user:5bfcc35c73e07e1ba2ebe79a_route:/api/exchange/owner_gifts.*"];
// const keyById = voucherId => ["/api/voucher/mobile/detail"].map(route => `${route}/${voucherId.toString()}`);
const keyByUserId = userId => [`user:${userId}_route:/api/exchange/owner_gifts.*`];

Exchange.statics.clearAllCaches = async function(userId) {
  try {
    const allKeyInRedis = await scanAllKey();
    const clearKeyArr = keyByUserId(userId);
    for (let i = 0; i < clearKeyArr.length; i++) {
      const clearKey = clearKeyArr[i];
      const regex = RegExp(clearKey);
      for (const redisKey of allKeyInRedis) {
        if (regex.test(redisKey)) {
          await clearDataByKey(redisKey);
        }
      }
    }
    return true;
  } catch (error) {
    console.error("[ExchangeSchema clearAllCaches]", error);
  }
};

// VoucherSchema.statics.clearOneCache = async function(keyName) {
//   try {
//     await clearDataByKey(keyById(keyName));
//   } catch (error) {
//     console.error("[clearOneCache]", error);
//   }
// };

const pushNoti = (userToken, userId, notiData) => {
  return new Promise((resolve, reject) => {
    return PushNoti.UseNotificationOnSocial(userToken, userId, notiData, "default", function(error, success) {
      console.log("[pushNoti]", success);
      if (error) {
        return reject();
      }
      resolve(success);
    });
  });
};

async function notiSendCode(ex, code, content, promoId) {
  try {
    var data = {
      title: "Mã khuyến mãi " + code + " đã được thêm vào quà của tôi",
      body: content,
      type: 1,
      extra: {}
    };
    var user = await UserModel.Model.findById(ex.buyer);
    await pushNoti(user.token, user._id, data);
    console.log("noSendCodes promoId", promoId);
    if (promoId) {
      await PromotionModel.Model.update(
        {
          _id: promoId
        },
        {
          $addToSet: {
            promotionCodeSendVoucher: {
              code: code,
              user: user._id
            }
          }
        }
      );
    }
    return true;
  } catch (error) {
    throw new Error("[notiSendCode]" + error);
  }
}

Exchange.post("update", async function(doc, next) {
  var sef = this;

  if (sef._conditions._id) {
    const ex = await sef.model.findOne({
      _id: sef._conditions._id
    });
    console.log("UseNotificationOnSocial ex", ex);
    if (ex.status && ex.status == "used" && ex.voucher) {
      const v = await VoucherModel.Model.findById(ex.voucher);
      console.log("UseNotificationOnSocial voucher", v);
      if (v.codeThirdParty) {
        var code = v.codeThirdParty;
        var promo = await PromotionModel.Model.findOne({
          $and: [
            {
              promotionCodes: {
                $elemMatch: {
                  code: code,
                  isUsed: false
                }
              }
            },
            {
              active: true
            },
            {
              delete: false
            }
          ]
        });
        console.log("promo", promo);
        if (promo) {
          var inputPromotion = {
            promotion: promo._id,
            promotionCode: code,
            buyer: ex.buyer,
            expire: promo.end,
            status: "new"
          };
          var new_data = await sef.model.create(inputPromotion);
          console.log("new_data", new_data);

          await notiSendCode(ex, code, v.contentNotiThirdParty, promo._id);
        }
      } else {
        if (v.promotionId) {
          var promo = await PromotionModel.Model.findById(v.promotionId);
          var noSendCodes =
            _.map(promo.promotionCodeSendVoucher, function(item) {
              return item.code;
            }) || [];
          var prCode = _.filter(promo.promotionCodes, function(item) {
            if (!item.isUsed && noSendCodes.indexOf(item.code) < 0) return item;
          })[0];

          var code = prCode.code;
          // await v.save()

          var inputPromotion = {
            promotion: promo._id,
            promotionCode: code,
            buyer: ex.buyer,
            expire: promo.end,
            status: "new"
          };
          var new_data = await sef.model.create(inputPromotion);
          console.log("new_data", new_data);

          await notiSendCode(ex, code, v.contentNotiThirdParty, promo._id);
        }
      }
    }
  }

  next();
});

var ExchangeModel = mongoose.model("exchangeVoucher", Exchange, "exchangeVoucher");

module.exports = {
  Model: ExchangeModel,
  Exchange: function(eVoucher, cb) {
    try {
      ExchangeModel.create(eVoucher).then(
        function(ex) {
          if (ex) {
            VoucherModel.Update_Exchange_Evoucher(ex.voucher, function(error, success) {
              if (error || !success) {
                ExchangeModel.remove({
                  _id: ex._id
                }).then(function() {
                  return cb(new Error("Can not exchange"));
                });
              } else {
                return cb(null, ex);
              }
            });
          }
        },
        function(error) {
          console.log("error", error);
          return cb(error);
        }
      );
    } catch (error) {
      console.log("error", error);
      return cb(error);
    }
  },
  Roll_Back: function(eVoucher, cb) {
    VoucherModel.RollBack_Exchange(eVoucher.voucher, function(error, data) {
      ExchangeModel.remove({
        _id: eVoucher._id
      }).then(function() {
        console.log("call back", error, data);

        return cb(error, data);
      });
    });
  },
  FindByBuyerID: function(userId, options) {
    return new Promise(function(resolve, reject) {
      try {
        options = options || {};
        userId = mongoose.Types.ObjectId(userId);
        var limit = 100;
        var skip = 0;
        var sort = {
          created_time: 1
        };
        var condition = {
          buyer: userId,
          status: "new"
        };

        if (options.promotionid) condition.promotion = mongoose.Types.ObjectId(options.promotionid);

        if (options.limit) {
          limit = parseInt(options.limit);
        }

        if (options.page && options.page > 1) {
          skip = (options.page - 1) * limit;
        }

        if (options.skip) {
          skip = options.skip;
        }

        if (options.all) {
          limit = 1000;
          skip = 0;
        }

        if (condition.promotion) {
          delete condition.status;
        }

        console.log("condition == ", condition);
        ExchangeModel.aggregate()
          .match(condition)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lookup({
            from: "promotion_new",
            localField: "promotion",
            foreignField: "_id",
            as: "promotion"
          })
          .unwind({
            path: "$promotion",
            preserveNullAndEmptyArrays: true
          })
          .then(function(result) {
            resolve(result);
          })
          .catch(function(err) {
            throw err;
          });
      } catch (ex) {
        console.log(ex);
        reject(ex);
      }
    });
  }
};
