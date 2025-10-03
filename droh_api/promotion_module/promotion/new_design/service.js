var path           = require("path");
var formatCurrency = require("format-currency");
var moment         = require("moment");
var Helper         = require("../../../helper/helper");
// Promotion Module
var PromotionModel = require("./../promotionModel");
var ExchangeModel  = require("./../../exchange/exchangeVoucher");
// Helper
var CustomError    = require('../../../helper/custom_error');
var config         = require("../../../config/config.json");

module.exports = {  
  listGift: async (user, query, filter, promotion_filter) => {
    try {
      var today = moment(new Date())
        .hours(0)
        .minutes(0)
        .second(1);
      var limit = parseInt(query['limit']) || 20,
        page = parseInt(query['page']) || 1,
        sort = query['sort'] || {
          created_time: -1
        };

      var skip = (page - 1) * limit;
      // var filter = {
      //   expire: {
      //     $gte: new Date(today)
      //   },
      //   status: 'new',
      //   buyer: user._id,
      //   delete: false
      // };

      // var promotion_filter = {
      //   $or: [
      //     { "promotion.serviceType": "promo_exam" },
      //     { "promotion.serviceType": "service" },
      //     { "promotion.serviceType": "allService" }
      //   ]
      // }

      var fields = {
        expire: 1,
        created_time: 1,
        'promotion._id': 1,
        'promotion.title': 1,
        'promotion.discount': 1,
        'promotion.serviceType': 1,
        'promotion.banner': 1,
        'promotion.payment': 1,
        promotionCode: 1,
        'exchangeId': '$_id'
      };

      let listGifts =  await ExchangeModel.Model.aggregate({
        $match: filter
      })
        .sort(sort)
        .skip(skip)
        .limit(limit)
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
        .match(promotion_filter)
        .lookup({
          from: 'images',
          localField: 'promotion.banner',
          foreignField: '_id',
          as: 'promotion.banner'
        })
        .unwind({
          path: '$promotion.banner',
          preserveNullAndEmptyArrays: true
        })
        .project(fields);

      listGifts = JSON.parse(JSON.stringify(listGifts));
      console.log("listGifts ======================", listGifts);
      for (var i = 0; i < listGifts.length; i++) {
        let gift = listGifts[i];
        if (gift.promotion.banner && gift.promotion.banner.url)
          listGifts[i].promotion.image = {
            url: config.image.url + gift.promotion.banner.url
          };
        delete listGifts[i].promotion.banner;
      }
      return listGifts;
    } catch (ex) {
      throw new CustomError(ex);
    }
  }
}