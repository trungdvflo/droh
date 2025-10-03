'use strict'

const Helper = require('../../helper/helper');
const mongoose = require('mongoose');
const constantHelper = require('../../helper/constantHelper');

module.exports = {
  GetHistoryList: (options) => {
    options = Helper.DefaultListOption(options);
    
    let match = queryParser(options);
    
    match = Object.assign({ type : 'PLAYED' }, match);

    let aggregate = [
      { $match : match },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "dice_gift", localField: "gift.gift", foreignField: "_id", as: "gift_data" } },
      { $unwind: { path: "$gift_data", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "exchangeVoucher", localField: "gift.exchangeVoucher", foreignField: "_id", as: "exchangeVoucher_data" } },
      { $unwind: { path: "$exchangeVoucher_data", preserveNullAndEmptyArrays: true } },
      { $sort: { created_time: -1 } },
      { $skip: options.offset },
      { $limit: options.limit }
    ];
    
    return aggregate;
  },
  GetHistoryCount: (options) => {
    let match = queryParser(options);

    match = Object.assign({ type : 'PLAYED' }, match);

    return match;
  }
}

function queryParser(options) {
  let condition = {};
  let lstOperationAnd = [];

  if (options.user) { condition["user"] = options.user; }

  if (options.from) { lstOperationAnd.push(Helper.QueryAggregateTemplate("from",options.from)); }

  if (options.to) { lstOperationAnd.push(Helper.QueryAggregateTemplate("to",options.to)); }

  if (lstOperationAnd.length !== 0) { condition[Helper.MONGO_OPERATION.AND] = lstOperationAnd; }

  if (options.filterBy) {
    condition = convertFilterBy(options.filterBy);
  }

  return condition;
}

function convertFilterBy(key) {
  switch (key) {
    case "gift":
      return { gift : { $nin : [null,""] } };
    case "wishes":
      return { 'wishes.wishes' : { $nin : [null,""] } };
    default:
      return {};
  }
}