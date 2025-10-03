var mongoose = require("mongoose");
var Q = require("q");
var Helper = require("../../helper/helper");
var logger = require("../../helper/logger");
var moment = require("moment");
var logModel = {
  funcName: "",
  fileName: "promotion",
  type: "model"
};
var logObj = "";

var Schema = mongoose.Schema;

const SearchSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true
    },
    key_search: String,
    promotion: {
      type: Schema.Types.ObjectId
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    update_time: []
  },
  { versionKey: false, collection: "search_promotion" }
);

var SearchModel = mongoose.model(
  "search_promotion",
  SearchSchema,
  "search_promotion"
);

module.exports = {
  Model: SearchModel,
  WritterSearch: function(searchResult, cb) {
    try {
      SearchModel.findOne({ user: searchResult.user }).then(function(success) {
        if (!success)
          SearchModel.create(searchResult).then(function(data) {
            cb(null, data);
          });
        else {
          // var cpdata = JSON.parse(JSON.stringify(success));
          SearchModel.update(
            { _id: success._id },
            {
              $set: {
                key_search: searchResult.key_search,
                promotion: searchResult.promotion
              },
              $addToSet: { update_time: { time: new Date() } }
            },
            { isNew: true }
          ).then(function(data) {
            cb(null, data);
          });
        }
      });
    } catch (error) {
      console.log("error", error);
      cb(error);
    }
  },
  CompareSearch: function(ownerId, promotionId, cb) {
    try {
      return SearchModel.findOne({
        user: ownerId,
        promotion: promotionId
      }).then(function(result) {
        console.log("result", result);
        return cb(null, result);
      });
    } catch (error) {
      console.log("error", error);
      return cb(error);
    }
  }
};
