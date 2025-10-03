var mongoose = require("mongoose");
var Q = require("q");
var Helper = require("../../helper/helper");
// var logger = require("../../helper/logger");
var PushNoti = require("../../helper/push_notification");
var logModel = {
  funcName: "",
  fileName: "gift",
  type: "model"
};
var logObj = "";
var SchemaMiddleware = require("../../helper/schema_middleware");
const { clearDataByKey, scanAllKey } = require("../../helper/redis_connect");

var Schema = mongoose.Schema;

const VoucherSchema = new Schema(
  {
    title: {
      type: String,
      required: true
    },
    image: {
      type: Schema.Types.ObjectId
    },
    content: {
      type: String,
      required: true
    },
    total: {
      type: Number
    },
    rewards: {
      type: Number
    },
    start: {
      type: Date,
      required: function() {
        if (this.urbox || this.isUrBox) {
          return false;
        }
        return true;
      }
    },
    end: {
      type: Date
    },
    active: {
      type: Boolean,
      required: true,
      default: true
    },
    createdById: {
      type: Schema.Types.ObjectId,
      required: function() {
        if (this.urbox || this.isUrBox) {
          return false;
        }
        return true;
      }
    },
    created_time: {
      type: Date,
      default: Date.now,
      required: function() {
        if (this.urbox || this.isUrBox) {
          return false;
        }
        return true;
      }
    },
    modified_time: { type: Date, default: Date.now },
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
    used: {
      type: Number,
      default: 0
    },
    codeThirdParty: {
      type: String
    },
    promotionId: {
      type: Schema.Types.ObjectId
    },
    contentNotiThirdParty: {
      type: String
    },
    userGroups: [Schema.Types.ObjectId],
    exChangeTime: [],
    pointType: String,
    unshowMobile: Boolean,
    voucherTypeId: { type: Schema.Types.ObjectId },
    isUrBox: {
      type: Boolean,
      default: false
    },
    urboxInfo: {},
    urbox_update_time: { type: Number }
  },
  {
    versionKey: false,
    collection: "voucher"
  }
);

// Setup clear cache
const allKey = [
  "route:/api/voucher/mobile/summary.*",
  "route:/api/voucher/mobile/list.*",
  "route:/api/voucher/mobile/detail.*"
];
const keyById = voucherId => ["/api/voucher/mobile/detail"].map(route => `${route}/${voucherId.toString()}`);

VoucherSchema.statics.clearAllCaches = async function() {
  try {
    const allKeyInRedis = await scanAllKey();
    for (let i = 0; i < allKey.length; i++) {
      const clearKey = allKey[i];
      const regex = RegExp(clearKey);
      for (const redisKey of allKeyInRedis) {
        if (regex.test(redisKey)) {
          await clearDataByKey(redisKey);
        }
      }
    }
    return true;
  } catch (error) {
    console.error("[clearAllCaches]", error);
  }
};

VoucherSchema.statics.clearOneCache = async function(keyName) {
  try {
    await clearDataByKey(keyById(keyName));
  } catch (error) {
    console.error("[clearOneCache]", error);
  }
};
//Middle ware
SchemaMiddleware.pre(VoucherSchema);
var VoucherModel = mongoose.model("voucher", VoucherSchema, "voucher");

module.exports = {
  Model: VoucherModel,
  Update_Exchange_Evoucher: function(id, cb) {
    VoucherModel.update(
      {
        _id: id
      },
      {
        $inc: {
          used: 1
        },
        $addToSet: {
          exChangeTime: {
            time: new Date(),
            type: "Exchange"
          }
        }
      },
      {
        new: true
      }
    ).then(
      function(data) {
        console.log("data $inc", data);
        return cb(null, data);
      },
      function(error) {
        console.log("Update_Exchange_Evoucher error", error);
        return cb(error);
      }
    );
  },
  RollBack_Exchange: function(id, cb) {
    VoucherModel.findById({
      _id: id
    }).then(function(voucher) {
      var used = voucher.used - 1;
      VoucherModel.update(
        {
          _id: id
        },
        {
          $set: {
            used: used
          },
          $addToSet: {
            exChangeTime: {
              time: new Date(),
              type: "RollBack"
            }
          }
        },
        {
          new: true
        }
      ).then(
        function(data) {
          console.log("data rollback", data);
          return cb(null, data);
        },
        function(error) {
          console.log("RollBack_Exchange error", error);
          return cb(error);
        }
      );
    });
  }
};
