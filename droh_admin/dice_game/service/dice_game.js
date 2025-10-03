'use strict'

const Helper = require('../../helper/helper');
const mongoose = require('mongoose');
const constantHelper = require('../../helper/constantHelper');

module.exports = {
  GetGamerList: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = queryParser(options);

    if (match && Object.keys(match).length !== 0) {
      aggregate.push({ $match: match })
    }

    let sort = buildSort(options.sortBy);

    sort = Object.assign(sort, { created_time: -1 });

    aggregate.push(
      { $sort: sort },
      { $skip: options.offset },
      { $limit: options.limit },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          total_turn: 1,
          reset_turn: 1,
          current_turn: 1,
          played_turn: 1,
          banned: 1,
          'user._id': 1,
          'user.username': 1,
          'user.last_name': 1,
          'user.first_name': 1,
          giftSize: { $cond: { if: { $isArray: "$gifts" }, then: { $size: "$gifts" }, else: "NA" } }
        }
      }
    );

    return aggregate;
  },
  GetGanerDetail: (options) => {
    return [
      { $match: { _id: options._id } }
    ]
  }
}

function queryParser(options) {
  let condition = {};

  if (options.user) { condition["user"] = options.user; }


  return condition;
}

function buildSort(key) {
  let sort = {};
  switch (key) {
    case 'total_turn':
      sort["total_turn"] = -1;
      break;
    case 'most_gift':
      sort["giftSize"] = -1;
      break;
  }
  return sort;
}
