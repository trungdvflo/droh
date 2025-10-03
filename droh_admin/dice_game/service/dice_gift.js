'use strict'

const Helper = require('../../helper/helper');
const mongoose = require('mongoose');
const constantHelper = require('../../helper/constantHelper');
const Config = require('./../../config/config.json')
module.exports = {
  ListGiftSql: (options) => {
    options = Helper.DefaultListOption(options);
    let match = {};
    if (options.type) {
      match.type = options.type;
    }

    if (options.level) {
      match.level = options.level;
    }

    if (options.hasOwnProperty('status') && options.status != "") {
      match.active = options.status == "true" ? true : false;
    }
    console.log("Match -=======", match);
    let aggregate = [
      { $match: match },
      { $sort: { created_time: -1 } },
      { $skip: options.offset },
      { $limit: options.limit },
      { $lookup: { from: "promotion_new", localField: "promotion", foreignField: "_id", as: "promotion" } },
      { $unwind: { path: "$promotion", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'images', localField: 'image', foreignField: '_id', as: 'images' } },
      { $unwind: { path: '$images', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          active: 1,
          type: 1,
          level: 1,
          "total_code": { $cond: { if: { $isArray: "$gift_codes" }, then: { $size: "$gift_codes" }, else: 0}},
          created_time: 1,
          modified_time: 1,
          "promotion._id": "$promotion._id",
          "promotion.title": "$promotion.title",
          "promotion.end": "$promotion.end",
          "promotion.serviceType": "$promotion.serviceType",
          "promotion.discountType": "$promotion.discountType",
          "promotion.discount": "$promotion.discount",
          "promotion.payment": "$promotion.payment",
          "promotion.total_code": { $cond: { if: { $isArray: "$promotion.promotionCodes" }, then: { $size: "$promotion.promotionCodes" }, else: 0}},
          "image._id": "$images._id",
          "image.url": { $concat: [Config.image.url, "", "$images.url"] },
        }
      },
    ];

    if (options.sortBy) {
      aggregate.push({ $sort: {active: -1, created_time: -1} })
    }

    return aggregate;
  },
  GetUserByGift: (options) => {
    let aggregate = [
      { $match: { 'gift.gift': mongoose.Types.ObjectId(options.gift_id), type: "PLAYED" } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$user.username",
          "last_name": { $last: "$user.last_name" },
          "first_name": { $last: "$user.first_name" },
          "address": { $last: "$user.address" },
          "birthday": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.birthday", 7 * 60 * 60 * 1000] } } } },
          "created_time": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$created_time", 7 * 60 * 60 * 1000] } } } },
          "gifts" : { $sum : { $cond : [ { $ne : ["$gifts",null] }, 1, 0]  } },
        }
      },
      { $sort : { gifts : -1 } }
    ];
    return aggregate;
  },
}

function buildQuery(options) {
  let condition = {};

  return condition;
}

function buildSort(key) {
  let sort = {};
  switch (key) {
    case 'active':
      sort["active"] = -1;
      break;
    default:
      sort["created_time"] = -1;
      break;
  }
  return sort;
}
