var mongoose = require("mongoose");
var Helper = require("../../helper/helper");
var logger = require("../../helper/logger");
var SchemaMiddleware = require("../../helper/schema_middleware");
var logModel = {
  funcName: "",
  fileName: "his-point",
  type: "model"
};
var logObj = "";
var Schema = mongoose.Schema;
var Q = require("q");

var HisPointSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true
    },
    content: {
      type: String
    },
    pointAccount: {
      type: Schema.Types.ObjectId,
      required: true
    },
    deposit: {
      type: Number
    },
    withdraw: {
      type: Number
    },
    type: {
      type: String
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    invoice: {
      type: Schema.Types.ObjectId
    },
    createdBy: {
      type: Schema.Types.ObjectId
    },
    other_inv_code: {
      type: String,
      default: ""
    },
    note: {
      type: String,
      default: ""
    },
    amount: {
      type: Number
    },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
  },
  {
    versionKey: false,
    collection: "his_point_account"
  }
);

//Middle ware
SchemaMiddleware.pre(HisPointSchema);

var HisPointAccountModel = mongoose.model("his_point_account", HisPointSchema, "his_point_account");

module.exports = {
  Model: HisPointAccountModel,
  CreateHis: function(
    userId,
    content,
    point,
    pointAccountId,
    type,
    invoiceId,
    withdraw,
    deposit,
    createdById,
    cb,
    inv_code = "",
    note = "",
    amount = 0
  ) {
    try {
      var his_deposit = {
        user: userId,
        pointAccount: pointAccountId,
        content: content
      };
      if (deposit) his_deposit.deposit = point;
      if (withdraw) his_deposit.withdraw = point;
      if (type) his_deposit.type = type;
      if (invoiceId) his_deposit.invoice = invoiceId;
      if (createdById) his_deposit.createdBy = createdById;
      if (inv_code) his_deposit.other_inv_code = inv_code;
      if (note) his_deposit.note = note;
      if (amount) his_deposit.amount = amount;

      return HisPointAccountModel.create(his_deposit).then(function(success) {
        return cb(null, success);
      });
    } catch (error) {
      return cb(error);
    }
  },
  CheckPointWithType: async (type, user, rewards) => {
    console.log("type cmpSpend", type, user);
    var exist = await HisPointAccountModel.find({
      user,
      type
    });
    let result = await HisPointAccountModel.aggregate()
      .match({
        user: user,
        type: type
      })
      .group({
        _id: "$type",
        totalWithdraw: {
          $sum: "$withdraw"
        },
        totalDeposit: {
          $sum: "$deposit"
        }
      });
    //let data = result && result[0];

    let data = null;
    if (exist && exist.length > 0) {
      data = result && result[0];
    } else {
      // not ever add point
      data = {
        _id: type,
        totalWithdraw: 0,
        totalDeposit: 0
      };
    }
    console.log("data cmpSpend", data);
    if (!data) return false;
    let cmpSpend =
      data.totalWithdraw < 0 ? data.totalDeposit + data.totalWithdraw : data.totalDeposit - data.totalWithdraw;
    if (cmpSpend >= rewards) return true;
    else return false;
  },
  GetPoint: async (type, user) => {
    var exist = await HisPointAccountModel.findOne({
      user,
      type
    });
    let result = await HisPointAccountModel.aggregate()
      .match({
        user: user,
        type: type
      })
      .group({
        _id: "$type",
        totalWithdraw: {
          $sum: "$withdraw"
        },
        totalDeposit: {
          $sum: "$deposit"
        }
      });
    //let data = result && result[0];

    let data;
    if (exist) {
      data = result && result[0];
    } else {
      // not ever add point
      data = {
        _id: type,
        totalWithdraw: 0,
        totalDeposit: 0
      };
    }
    return data.totalWithdraw < 0 ? data.totalDeposit + data.totalWithdraw : data.totalDeposit - data.totalWithdraw;
  }
};
