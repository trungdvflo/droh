const mongoose = require('mongoose');
const request = require('request');
const VoucherModel = require('../voucher/voucherModel');
const moment = require('moment');
const ExchangeModel = require('./exchangeVoucher');
const PointAccount = require('../point/pointModel');
const PromotionModel = require('../promotion/promotionModel');
const HISPointModel = require('../point/hisPointModel');
const UserModel = require('../../models/user');
const PushNoti = require('../../helper/push_notification');
const cosntApp = require('../../contants');
const { exchangeGift, getUrboxForPromotion } = require('../../urbox/helper');
var Helper = require('../../helper/helper');
var CustomError = require('../../helper/error');
var logger = require('../../helper/logger');
var logController = {
  funcName: '',
  fileName: 'exchange',
  type: 'controller'
};
var logObj = '';
var ObjectID = mongoose.Types.ObjectId;
var config = require('../../config/config.json');

const UrBoxVoucher = require('../voucher/urBoxVoucher');
const { setValueFromKey, durationList } = require('../../helper/redis_connect');

const clearCache = req => {
  return ExchangeModel.Model.clearAllCaches(req.user._id);
  // const clearCacheArr = [];
  // const clearCacheExchangePromise = ExchangeModel.Model.clearAllCaches(req.user._id);
  // const clearCacheVoucherPromise = VoucherModel.Model.clearAllCaches();
  // clearCacheArr.push(clearCacheExchangePromise);
  // clearCacheArr.push(clearCacheVoucherPromise);
  // return await Promise.all(clearCacheArr);
};

module.exports = {
  EXCHANGE_VOUCHER: async function(req, res, next) {
    var voucherId = req.params.voucherId;
    if (!voucherId) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));

    try {
      // let checkId = UrBoxVoucher.CheckIdUrBox(voucherId);
      // let checkId = await VoucherModel.Model.findOne({
      //   _id: voucherId
      // });
      // // console.log("checkcheckId", checkId);
      // if (checkId.urbox) {
      //   // try {
      //   // var detail = await UrBoxVoucher.detail(voucherId);
      //   //   console.log("detail", detai);
      //   // } catch (error) {
      //   //   console.log("has error", error);
      //   // }

      //   // console.log("checkcheckId", detail);
      //   let pointAcc = await PointAccount.Model.findOne({
      //     user: req.user._id
      //   });
      //   // console.log("account", pointAcc);
      //   if (!pointAcc || pointAcc.balance < checkId.rewards)
      //     return Helper.ResponseFormat(res, false, {}, Error.GetError("PVCT005"));

      //   let data = {
      //     username: req.user.username,
      //     last_name: req.user.last_name,
      //     first_name: req.user.first_name,
      //     voucherId: checkId.urboxId,
      //     dataBuy: {
      //       id: checkId.urboxId,
      //       priceId: checkId.urboxPriceId
      //     }
      //   };

      //   console.log("data send order", data);
      //   let result = await UrBoxVoucher.Exchange(data);
      //   result = (result && JSON.parse(result)) || null;
      //   console.log("result", result);
      //   if (result && result.done === 1) {
      //     return PointAccount.DoPay(req.user, checkId, async function(err, sucess) {
      //       if (err) {
      //         return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
      //       } else {
      //         let newUrBoxVoucher = {
      //           ...checkId._doc
      //         };
      //         newUrBoxVoucher.cart = result.data.cart;
      //         let exData = {
      //           urBoxVoucher: newUrBoxVoucher,
      //           buyer: req.user._id,
      //           status: "new",
      //           expire: moment().add(1, "months")
      //         };
      //         let newExchangeTime = {
      //           time: new Date(),
      //           type: "Exchange"
      //         };
      //         await ExchangeModel.Model.create(exData);
      //         await VoucherModel.Model.updateOne(
      //           {
      //             _id: checkId._id
      //           },
      //           {
      //             $set: {
      //               used: parseInt(checkId.used) + 1
      //             },
      //             $push: {
      //               exChangeTime: newExchangeTime
      //             }
      //           }
      //         );
      //         return Helper.ResponseFormat(res, true);
      //       }
      //     });
      //   } else return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
      // } else {
      var today = moment(new Date())
        .hours(0)
        .minutes(0)
        .second(1);
      return VoucherModel.Model.findOne({
        _id: voucherId,
        active: true,
        delete: false,
        end: {
          $gte: new Date(today)
        }
      }).then(
        function(data) {
          console.log('data', JSON.stringify(data));
          if (!data || data.used == data.total) {
            console.log('Limited voucher !!!!');
            return Helper.ResponseFormat(res, false, {}, CustomError.GetError('V404'));
          } else {
            if (data.codeThirdParty) {
              return ExchangeModel.Model.findOne({
                voucher: data._id,
                buyer: req.user._id
              }).then(function(checkHasBuy) {
                if (checkHasBuy && checkHasBuy._id)
                  return Helper.exceptionHandler(res, new Error('Voucher này chỉ được đổi 1 lần duy nhất !'));
                else return countinueExchange(req, res, data);
              });
            } else return countinueExchange(req, res, data);
          }
        },
        function(error) {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
        }
      );
      // }
    } catch (error) {
      console.log('catch exvoucher', error);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }

    function countinueExchange(req, res, data) {
      console.log('[countinueExchange] data', JSON.stringify(data));
      return PointAccount.Owner_Account(req.user, async function(err, balance) {
        if (err) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
        else {
          if (data.pointType) {
            let cmpSpendPointWithType = await HISPointModel.CheckPointWithType(
              data.pointType,
              req.user._id,
              data.rewards
            );
            console.log('pointFollowType', cmpSpendPointWithType);
            if (cmpSpendPointWithType) {
              return EXVCHER(balance, data, req, res);
            } else return Helper.ResponseFormat(res, false, {}, CustomError.GetError('PVCT005'));
          } else return EXVCHER(balance, data, req, res);
        }
      });
    }

    function EXVCHER(balance, data, req, res) {
      if (balance >= data.rewards || (!balance && data.rewards == 0)) {
        var newEVoucher = {
          voucher: data._id,
          status: 'new',
          expire: data.end,
          buyer: req.user._id
        };
        return ExchangeModel.Exchange(newEVoucher, function(error, eVoucher) {
          if (error || !eVoucher) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
          else {
            return PointAccount.DoPay(req.user, data, function(error, success) {
              if (error || !success) {
                return ExchangeModel.Roll_Back(eVoucher, function() {
                  return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
                });
              } else {
                return ExchangeModel.Model.clearAllCaches(req.user._id).then(rs => {
                  return Helper.ResponseFormat(res, true, eVoucher);
                });
              }
            });
          }
        });
      } else {
        console.log('Balance not enough !!!!');
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('P404'));
      }
    }
  },
  LIST_GIFTS: function(req, res, next) {
    try {
      var query = req.query || {};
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
      var filter = {
        expire: {
          $gte: new Date(today)
        },
        status: 'new',
        buyer: req.user._id,
        delete: false
      };
      var fields = {
        expire: 1,
        created_time: 1,
        'voucher._id': 1,
        'voucher.start': 1,
        'voucher.end': 1,
        'voucher.title': 1,
        'voucher.image': 1,
        'promotion._id': 1,
        'promotion.title': 1,
        'promotion.discount': 1,
        'promotion.serviceType': 1,
        'promotion.banner': 1,
        'promotion.payment': 1,
        promotionCode: 1,
        urBoxVoucher: 1
      };

      // console.log("req.user._id,", req.user._id);
      // console.log("test", JSON.stringify(filter));
      return ExchangeModel.Model.aggregate({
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
        .lookup({
          from: 'voucher',
          localField: 'voucher',
          foreignField: '_id',
          as: 'voucher'
        })
        .unwind({
          path: '$voucher',
          preserveNullAndEmptyArrays: true
        })
        .lookup({
          from: 'images',
          localField: 'voucher.image',
          foreignField: '_id',
          as: 'voucher.image'
        })
        .unwind({
          path: '$voucher.image',
          preserveNullAndEmptyArrays: true
        })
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
        .lookup({
          from: 'images',
          localField: 'urBoxVoucher.image',
          foreignField: '_id',
          as: 'urBoxVoucher.image'
        })
        .unwind({
          path: '$urBoxVoucher.image',
          preserveNullAndEmptyArrays: true
        })
        .project(fields)
        .exec(async function(err, data) {
          if (err) {
            console.log('error', err);
            return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
          }

          var reData = JSON.parse(JSON.stringify(data));

          reData.forEach(function(element) {
            if (element.voucher && element.voucher._id) {
              if (element.voucher.image && element.voucher.image.url)
                element.voucher.image.url = config.image.url + element.voucher.image.url;
              element.type = 'voucher';
            }
            if (element.promotion && element.promotion._id) {
              if (element.promotion.banner && element.promotion.banner.url)
                element.promotion.image = {
                  url: config.image.url + element.promotion.banner.url
                };
              element.type = 'promotion';
            }
            delete element.promotion.banner;
            if (element.urBoxVoucher && Object.keys(element.urBoxVoucher).length) {
              element.voucher = element.urBoxVoucher;
              element.voucher.image = {};
              element.voucher.image.url = element.urBoxVoucher.urboxInfo.image || '';
              element.voucher.title = element.urBoxVoucher.urboxInfo.title || '';
              delete element['urBoxVoucher'];
              delete element['voucher']['urboxInfo'];
              element.type = 'voucher';
            }
          }, this);
          // console.log("data", reData);
          if (req.redisKey) {
            await setValueFromKey(req.redisKey, reData, durationList.ONE_HOUR * 3);
          }
          return Helper.ResponseFormat(res, true, reData);
        });
    } catch (error) {
      console.log('error', error);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  INPUT_PROMOTION: async function(req, res, next) {
    return await _INPUT_PROMOTION(req, res, next);
  },
  LIST_USER_EXCHANGE_PROMOTION: async (req, res, next) => {
    var promotionId = req.params.promotionId || null;
    var query = req.query || {};
    if (!promotionId) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));

    try {
      var headers = req.headers || {};
      var limit = parseInt(headers['limit']) || 10,
        page = parseInt(headers['page']) || 1,
        active = headers['active'],
        sort = headers['sort'] || {
          created_time: -1
        };

      var skip = (page - 1) * limit;
      var fields = {
        status: 1,
        _id: 1,
        updated_time: 1,
        expire: 1,
        created_time: 1,
        promotion: 1,
        promotionCode: 1,
        'buyer.username': 1,
        'buyer.first_name': 1,
        'buyer.last_name': 1
      };

      let condition = { promotion: mongoose.Types.ObjectId(promotionId) };
      console.log('limit skip', limit, skip);
      // find user use time
      if (query.use_from) {
        var dateFrom = null;
        if (query.use_from.length == 10) dateFrom = new Date(moment(query.use_from, 'DD/MM/YYYY'));
        else dateFrom = new Date(query.use_from);
        if (!condition.created_time) condition.created_time = {};
        condition.created_time.$gte = dateFrom;
      }

      if (query.use_to) {
        if (!condition.created_time) condition.created_time = {};
        var dateTo = null;
        if (query.use_to.length == 10) dateTo = new Date(moment(query.use_to, 'DD/MM/YYYY'));
        else dateTo = new Date(query.use_to);
        condition.created_time['$lte'] = new Date(dateTo);
      }

      if (query.phone) {
        var userFind = await UserModel.Model.findOne(
          {
            username: query.phone
          },
          {
            _id: 1
          }
        );
        console.log('userFind ==', userFind);
        if (userFind) condition.buyer = userFind._id;
      }

      if (query.code) {
        condition.promotionCode = query.code;
      }

      if (query.status) {
        condition.status = query.status;
      }

      console.log('condition exchange', condition);

      let aggregate = [
        { $match: condition },
        { $unwind: { path: '$buyer' } },
        { $lookup: { from: 'users', localField: 'buyer', foreignField: '_id', as: 'buyer' } },
        { $unwind: { path: '$buyer', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'invoices', localField: 'buyer._id', foreignField: 'user', as: 'invoice' } },
        { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
        {
          $lookup: { from: 'health_service', localField: 'invoice.service', foreignField: '_id', as: 'invoice.service' }
        },
        { $unwind: { path: '$invoice.service', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'promotion_new',
            localField: 'invoice.promotion',
            foreignField: '_id',
            as: 'invoice.promotion'
          }
        },
        { $unwind: { path: '$invoice.promotion', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: '$buyer.username',
            name: { $last: { $concat: ['$buyer.last_name', ' ', '$buyer.first_name'] } },
            promotionCode: { $last: '$promotionCode' },
            created_time: { $last: { $add: ['$created_time'] } },
            status: { $last: '$status' },
            invoices: { $addToSet: '$invoice' }
          }
        }
      ];

      let counts = await ExchangeModel.Model.count(condition);
      let data = await ExchangeModel.Model.aggregate(aggregate);

      if (data && data.length) {
        data.forEach(item => {
          let invoices = item.invoices;
          if (invoices && invoices.length !== 0) {
            let codeServices = [];
            let services = [];
            invoices.forEach(invoice => {
              if (
                invoice.service &&
                Object.keys(invoice.service).length &&
                invoice.promotion &&
                invoice.promotion._id == promotionId
              ) {
                if (codeServices.indexOf(invoice.service.code) === -1) {
                  codeServices.push(invoice.service.code);
                  services.push(invoice.service);
                }
              }
              // invoice.invoices = services;
            });
            item.invoices = services;
          }
        });
      }

      if (!query.export || query.export != 'pdf') {
        return Helper.ResponseFormat(res, true, { data: data, totals: counts });
      } else {
        var dataExport = {
          request_date: moment().format('DD/MM/YYYY HH:mm:ss'),
          from: '',
          to: '',
          data: [],
          totals: 0
        };

        data.forEach(item => {
          item.created_time = moment(item.created_time).format('DD/MM/YYYY HH:mm:ss');
        });

        dataExport.data = data;
        dataExport.totals = counts;

        if (query.use_from) {
          dataExport.from = moment(query.use_from).format('DD/MM/YYYY');
        }

        if (query.use_to) {
          dataExport.to = moment(query.use_to).format('DD/MM/YYYY');
        }

        var route = '/pdf?';
        var bodyData = { template: 'OH_REFERAL_PDF', data: dataExport };

        return request({ url: cosntApp.SERVER_REPORT + route, method: 'POST', body: bodyData, json: true }).pipe(res);
      }
      // ExchangeModel.Model.aggregate()
      //   .match(condition)
      //   .skip(skip)
      //   .limit(limit)
      //   .sort(sort)
      //   .unwind({
      //     path: "$buyer"
      //   })
      //   .lookup({
      //     from: "users",
      //     localField: "buyer",
      //     foreignField: "_id",
      //     as: "buyer"
      //   })
      //   .unwind({
      //     path: "$buyer",
      //     preserveNullAndEmptyArrays: true
      //   })
      //   .lookup({
      //     from: "promotion_new",
      //     localField: "promotion",
      //     foreignField: "_id",
      //     as: "promotion"
      //   })
      //   .unwind({
      //     path: "$promotion",
      //     preserveNullAndEmptyArrays: true
      //   })
      //   .project(fields)
      //   .project({
      //     status: 1,
      //     _id: "$old_id",
      //     updated_time: 1,
      //     expire: 1,
      //     created_time: 1,
      //     promotion: 1,
      //     promotionCode: 1,
      //     "buyer.username": 1,
      //     "buyer.first_name": 1,
      //     "buyer.last_name": 1
      //   })
      //   .exec(function(error, data) {
      //     // console.log("error, data", error, data);
      //     if (error) return Helper.ResponseFormat(res, false, {}, CustomError.GetError("002"));
      //     else if (!query.export || query.export != "pdf") {
      //       return Helper.ResponseFormat(res, true, {
      //         data: data,
      //         totals: counts
      //       });
      //     } else {
      //       var dataExport = { request_date: moment().format("DD/MM/YYYY HH:mm:ss"), from: "", to: "", data: [], totals: 0 };

      //       if (query.use_from) {
      //         if (query.use_from) {
      //           dataExport.from = moment(query.use_from).format("DD/MM/YYYY");
      //         }
      //       }

      //       if (query.use_to) {
      //         if (query.use_to) {
      //           dataExport.to = moment(query.use_to).format("DD/MM/YYYY");
      //         }
      //       }

      //       var listExport = [];
      //       data.forEach(item => { item.created_time = moment(item.created_time).format("DD/MM/YYYY HH:mm:ss"); });
      //       dataExport.data = data;
      //       dataExport.totals = counts;

      //       var route = "/pdf?";
      //       var bodyData = { template: "OH_REFERAL_PDF", data: dataExport };

      //       return request({url: cosntApp.SERVER_REPORT + route,method: "POST",body: bodyData,json: true}).pipe(res);
      //     }
      //   });
    } catch (error) {
      console.log('catch error LIST_USER_EXCHANGE_PROMOTION', error);
      console.log(error);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  LIST_USER_EXCHANGE_VOUCHER: async (req, res, next) => {
    var voucherId = req.params.voucherId || null;
    if (!voucherId) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));

    try {
      var headers = req.headers || {};
      var limit = parseInt(headers['limit']) || 10,
        page = parseInt(headers['page']) || 1,
        active = headers['active'],
        sort = headers['sort'] || {
          created_time: -1
        };

      var skip = (page - 1) * limit;
      var fields = {
        status: 1,
        _id: 1,
        updated_time: 1,
        expire: 1,
        urBoxVoucher: 1,
        created_time: 1,
        'voucher.title': 1,
        'buyer.username': 1,
        'buyer.first_name': 1,
        'buyer.last_name': 1
      };
      // console.log("limit skip", limit, skip);
      const arrPromise = [];
      const countPromise = ExchangeModel.Model.count({
        voucher: voucherId
      });

      if (req.params.isExport) {
        limit = 9999;
      }

      const dataPromise = ExchangeModel.Model.aggregate()
        .match({
          voucher: mongoose.Types.ObjectId(voucherId)
        })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .unwind({
          path: '$buyer'
        })
        .lookup({
          from: 'users',
          localField: 'buyer',
          foreignField: '_id',
          as: 'buyer'
        })
        .unwind({
          path: '$buyer',
          preserveNullAndEmptyArrays: true
        })
        .lookup({
          from: 'voucher',
          localField: 'voucher',
          foreignField: '_id',
          as: 'voucher'
        })
        .unwind({
          path: '$voucher',
          preserveNullAndEmptyArrays: true
        })
        .lookup({
          from: 'promotion_new',
          localField: 'voucher.promotionId',
          foreignField: '_id',
          as: 'promotion'
        })
        .unwind({
          path: '$promotion',
          preserveNullAndEmptyArrays: true
        })
        .project(fields);
      arrPromise.push(countPromise);
      arrPromise.push(dataPromise);
      const [counts, data] = await Promise.all(arrPromise);
      data.forEach(dataItem => {
        if (dataItem.urBoxVoucher) {
          dataItem['isUrbox'] = true;
          delete dataItem['urBoxVoucher']['urboxInfo'];
        }
      });
      return Helper.ResponseFormat(res, true, {
        data,
        totals: counts
      });
    } catch (error) {
      console.log('catch error LIST_USER_EXCHANGE_VOUCHER', error);

      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  LIST_USER_EXCHANGE_VOUCHER_PROMOTION: async (req, res, next) => {
    var promotionId = req.params.promotionId || null;
    if (!promotionId) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));

    try {
      let listUser = await ExchangeModel.Model.aggregate()
        .match({ promotion: mongoose.Types.ObjectId(promotionId) })
        .unwind({ path: '$buyer' })
        .lookup({ from: 'users', localField: 'buyer', foreignField: '_id', as: 'buyer' })
        .unwind({ path: '$buyer', preserveNullAndEmptyArrays: true })
        .lookup({ from: 'voucher', localField: 'voucher', foreignField: '_id', as: 'voucher' })
        .unwind({ path: '$voucher', preserveNullAndEmptyArrays: true })
        .lookup({ from: 'promotion_new', localField: 'voucher.promotionId', foreignField: '_id', as: 'promotion' })
        .unwind({ path: '$promotion', preserveNullAndEmptyArrays: true })
        .project({
          _id: 0,
          invoiceCode: 1,
          promotionCode: 1,
          urBoxVoucher: 1,
          created_time: { $dateToString: { format: '%d/%m/%Y', date: { $add: ['$created_time', 7 * 60 * 60000] } } },
          username: '$buyer.username',
          name: { $concat: ['$buyer.last_name', ' ', '$buyer.first_name'] }
        });

      return Helper.ResponseFormat(res, true, { list: listUser });
    } catch (error) {
      console.log('catch error LIST_USER_EXCHANGE_VOUCHER', error);

      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  FIND_PROMOTION_BY_USERID: function(req, res, next) {
    try {
      var params = req.params;
      var userId = params.userid || null;
      if (!userId) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('001'));
      }

      return ExchangeModel.FindByBuyerID(userId, req.query)
        .then(function(result) {
          var listPromo = [];
          result.forEach(function(item) {
            if (item.promotion) {
              item.promotion.exchangeId = item._id;
              item.promotion.promotionCode = item.promotionCode;
              item.promotion.exchangeStatus = item.status;
              item.promotion.exchangeExpire = item.expire;
            }

            listPromo.push(item.promotion);
          });
          listPromo = listPromo.filter(item => item);
          return Helper.ResponseFormat(res, true, listPromo);
        })
        .catch(function(err) {
          throw err;
        });
    } catch (ex) {
      console.log('ERROR', ex);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },

  CHANGE_STATUS_USED: function(req, res, next, isApplyVoucher) {
    try {
      var exchangeId = req.params.id;

      if (!exchangeId) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));

      var today = moment(new Date())
        .hours(0)
        .minutes(0)
        .second(1);

      console.log('req.user._id', exchangeId);

      var filter = {
        _id: mongoose.Types.ObjectId(exchangeId),
        expire: {
          $gte: new Date(today)
        },
        status: 'new',
        delete: false
      };
      if (isApplyVoucher) filter.buyer = req.user._id;

      ExchangeModel.Model.findOne(filter).then(
        function(data) {
          if (data) {
            ExchangeModel.Model.update(
              {
                _id: data._id
              },
              {
                $set: {
                  status: data.urBoxVoucher ? 'new' : 'used'
                },
                $addToSet: {
                  updated_time: {
                    time: new Date(),
                    type: 'use code'
                  }
                }
              }
            ).then(async function(success) {
              await clearCache(req);
              if (data.urBoxVoucher && data.urBoxVoucher.cart) {
                // console.log("data.urBoxVoucher", JSON.stringify(data.urBoxVoucher, null, 2));
                const linkGift = data.urBoxVoucher.cart.link_gift[0];
                return Helper.ResponseFormat(res, true, linkGift);
              }
              return Helper.ResponseFormat(res, true);
            });
          } else return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
        },
        function(error) {
          console.log('error', error);

          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
        }
      );
    } catch (error) {
      console.log('err', error);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  APPLY_FOR_USER_BY_ADMIN: async function(req, res, next) {
    try {
      var body = req.body['one_health_msg'] || {};
      if (!body || !body.code || !body.username)
        return res.send({
          result: false,
          error: 'code and username is required'
        });
      var user = await UserModel.Model.findOne({
        username: body.username,
        status: 2,
        type: 3
      }).then();
      if (!user)
        return res.send({
          result: false,
          error: 'username is not exits'
        });
      else {
        req.user = user;
        await _INPUT_PROMOTION(req, res, next);
      }
    } catch (error) {
      console.log('ERROR', error);
      return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    }
  },
  APPLY_WITH_USERNAME: (user, code) => {
    return new Promise((resolve, reject) => {
      try {
        PromotionModel.CheckUseCode(user, code, null, function(error, data) {
          if (error) return reject(error);

          var inputPromotion = {
            promotion: data._id,
            promotionCode: code,
            buyer: user._id,
            expire: data.end,
            status: 'new'
          };
          ExchangeModel.Model.create(inputPromotion).then(function(success) {
            return resolve(success);
          });
        });
      } catch (ex) {
        console.log(ex);
        return reject(ex);
      }
    });
  },
  SearchVoucher: async function(req, res, next) {
    try {
      let { code, phone } = req.body.one_health_msg;
      let user;
      if (phone)
        user = await UserModel.Model.findOne({
          username: phone
        });

      let filter = {
        $and: [
          {
            promotionCodes: {
              $elemMatch: {
                code: code.toUpperCase()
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
      };
      let promo = await PromotionModel.Model.findOne(filter);
      if (!promo)
        return Helper.ResponseFormat(res, false, {
          message: 'Voucher hết hạn hoặc không tồn tại'
        });
      else {
        if (promo.options == 'one for all') {
          if (!user) {
            return Helper.ResponseFormat(res, false, {
              message: 'Cần nhập thêm số điện thoại'
            });
          } else {
            let check = await ExchangeModel.Model.findOne({
              buyer: user._id,
              promotionCode: code.toUpperCase(),
              promotion: promo._id
            });
            console.log('>>', user, check);

            return Helper.ResponseFormat(res, true, {
              ex: check,
              promotion: promo,
              user: user
            });
          }
        } else {
          let check = await ExchangeModel.Model.findOne({
            promotionCode: code.toUpperCase(),
            promotion: promo._id
          });
          if (check) {
            user = await UserModel.Model.findOne({
              _id: check.buyer
            });
          }

          return Helper.ResponseFormat(res, true, {
            ex: check,
            promotion: promo,
            user: user
          });
        }
      }
    } catch (error) {
      return next(error);
    }
  },
  UseAfterSearch: async (req, res, next) => {
    try {
      let id = req.params.id;
      let invoiceCode = req.body.one_health_msg.invoiceCode;
      const promiseArr = [];
      const clearCachePromise = clearCache(req);
      const updatePromise = ExchangeModel.Model.findOneAndUpdate(
        {
          _id: mongoose.Types.ObjectId(id)
        },
        {
          $set: {
            status: 'used',
            invoiceCode: invoiceCode
          }
        },
        {
          new: true
        }
      );
      promiseArr.push(clearCachePromise);
      promiseArr.push(updatePromise);
      const [clearCacheResolve, update] = await Promise.all(promiseArr);
      return Helper.ResponseFormat(res, true, update);
    } catch (error) {
      return next(error);
    }
  },
  LIST_EXCHANGE_CODE: async (req, res, next) => {
    try {
      var query = req.query || {};
      var condition = { detele: { $ne: true } };
      let exchangeAggregate = [];
      if (query.promotionCode) {
        condition.promotionCode = query.promotionCode;
      }

      if (query.referal_code) {
        condition.isReferal = true;
        condition.promotionCode = query.referal_code;
      }

      if (query.type && query.type == 'referal') {
        condition.isReferal = true;
      }

      if (query.users) {
        var users = JSON.parse(query.users);
        console.log(users);
        users.forEach((item, index) => {
          users[index] = mongoose.Types.ObjectId(item);
        });
        condition.buyer = { $in: users };
      }
      if (query.isReport) {
        exchangeAggregate = aggregateExchage(condition, true);
      } else {
        exchangeAggregate = aggregateExchage(condition);
      }

      //console.log(JSON.stringify(condition));

      var exchange = await ExchangeModel.Model.aggregate(exchangeAggregate);
      if (!exchange) {
        return Helper.successHandler(res, false, 500, {}, { code: 'ProblemData', message: 'Problem with data' });
      }
      //console.log('exchange',exchange);
      Helper.successHandler(res, true, 200, exchange);
    } catch (ex) {
      console.error(ex);
    }
  }
};

async function _INPUT_PROMOTION(req, res, next) {
  try {
    var owner = req.user,
      body = req.body['one_health_msg'] || {};
    var code = body.code || null,
      username = body.username || null;
    if (owner.type != 3 && owner.type != 2 && body.user) {
      owner = await UserModel.Model.findById(body.user);
    }
    if (!code) return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
    return await PromotionModel.CheckApplyUseCode(owner, code, null, async function(error, promo) {
      console.log('Errr ===', error);
      if (error || !promo) {
        if (error && error.message == 'FristTimeError') {
          return Helper.ResponseFormat(
            res,
            false,
            {},
            {
              code: 'FristTimeError',
              description: 'Chương trình khuyến mãi này không được áp dụng với tài khoản của bạn.'
            }
          );
        }
        if (error && error == 'PR404') {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('PR404'));
        }
        if (error && error == 'ReferalUsed') {
          return Helper.ResponseFormat(
            res,
            false,
            {},
            { code: 'ReferalUsed', description: 'Mã giới thiệu đã sữ dụng' }
          );
        }
        if (error && error.message == 'UsedCodeError') {
          return Helper.ResponseFormat(
            res,
            false,
            {},
            { code: 'UsedCodeError', description: 'Mã ' + code + ' đã được nhập' }
          );
        }
        if (error && error.message == 'PromitionCodeNotExits') {
          return Helper.ResponseFormat(
            res,
            false,
            {},
            { code: 'PromitionCodeNotExits', description: 'Mã ' + code + ' không tồn tại trong hệ thống' }
          );
        }
        if (error && error.message == 'CanNotUseThisCode') {
          return Helper.ResponseFormat(
            res,
            false,
            {},
            { code: 'CanNotUseThisCode', description: 'Mã ' + code + ' không thể sử dụng với tài khoản này' }
          );
        }
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
      } else {
        let inputPromotion = {
          promotion: promo._id,
          promotionCode: code,
          buyer: body.user ? body.user : owner._id,
          expire: promo.end,
          status: 'new'
        };

        if (promo.serviceType == 'referal') {
          inputPromotion.isReferal = true;
        }

        if (promo.serviceType === 'urbox_tet2020') {
          try {
            const voucherInfo = await VoucherModel.Model.findById(promo.urboxId);
            const giftId = voucherInfo.urboxInfo.id;
            const dataBuy = [
              {
                priceId: giftId,
                quantity: '1'
              }
            ];
            let exchangeRequest = await exchangeGift(owner, dataBuy);
            if (typeof exchangeRequest === 'string') {
              exchangeRequest = JSON.parse(exchangeRequest);
            }
            if (exchangeRequest.done !== 1) {
              console.error('ERROR', error);
              return Helper.ResponseFormat(res, false, {}, exchangeRequest.msg);
            }
            const urboxData = await getUrboxForPromotion(voucherInfo._doc, exchangeRequest);
            if (!urboxData) {
              throw new Error('Không tìm thấy thông tin urbox !');
            }
            inputPromotion = { ...inputPromotion, ...urboxData, status: 'new' };
          } catch (error) {
            console.error('[Update Tet Urbox] failed with error: ', error);
          }
          // await handleAfterPay(voucherInfo._doc, exchangeRequest, owner._id);
          // await ExchangeModel.Model.findByIdAndUpdate(promo._id, {
          //   $set:{
          //     status: 'used'
          //   }
          // })
        }

        console.log(' inputPromotion  ', inputPromotion);

        return ExchangeModel.Model.create(inputPromotion).then(function(success) {
          success.serviceType = promo.serviceType;
          if (promo.serviceId) success.serviceId = promo.serviceId;
          if (username) {
            var data = {
              title: 'Tặn bạn khuyến mãi ' + promo.title,
              body: 'Chúc mừng bạn đã nhận được khuyến mãi ' + promo.title + ' . Dùng ngay kẻo hết hạn!',
              type: 200, //promotion exchange my gift
              extra: {}
            };
          } else {
            var data = {
              title: 'Nhập mã khuyến mãi thành công',
              body: 'Chúc mừng bạn đã nhập thành công khuyến mãi ' + promo.title,
              type: 200,
              extra: {}
            };
          }
          PushNoti.UseNotificationOnSocialPromise(owner.token, owner._id, data, 'default')
            .then(success => {
              console.log('Send noti success');
            })
            .catch(err => {
              console.error('Send noti fail with error:', err.message);
            });
          const newResp = {
            _id: promo['_doc']['_id'],
            title: promo['_doc']['title'],
            content: promo['_doc']['content'],
            promotionCode: code,
            exchangeId: success._doc._id
          };
          return Helper.ResponseFormat(res, true, newResp);
          // return PushNoti.UseNotificationOnSocial(owner.token, owner._id, data, 'default', async function(
          //   error,
          //   success
          // ) {
          //   console.log('UseNotificationOnSocial');
          //   await clearCache(req);
          //   const newResp = {
          //     ...promo['_doc'],
          //     exchangeId: success._doc._id
          //   };
          //   return Helper.ResponseFormat(res, true, newResp);
          // });
        });
      }
    });
  } catch (error) {
    console.log('ERROR', error);
    return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002'));
  }
}

function aggregateExchage(condition, isReport = false) {
  let aggregateExchageTemplate = [
    { $match: condition },
    { $lookup: { from: 'promotion_new', localField: 'promotion', foreignField: '_id', as: 'promotion' } }
  ];

  if (isReport) {
    aggregateExchageTemplate.push(
      { $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, buyer: 1 } }
    );
  } else {
    aggregateExchageTemplate.push(
      { $match: { 'promotion.serviceType': 'referal' } },
      { $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true } },
      { $project: { _id: 1, buyer: 1, promotionCode: 1, 'promotion._id': 1, 'promotion.serviceType': 1 } }
    );
  }

  return aggregateExchageTemplate;
}
