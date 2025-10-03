var mongoose = require('mongoose');
var Helper = require('../../helper/helper');
var Error = require('../../helper/error');
var logger = require('../../helper/logger');
var config = require('../../config/config.json');
var logController = {
  funcName: '',
  fileName: 'promotionModule',
  type: 'controller'
};
var logObj = '';
var ObjectID = mongoose.Types.ObjectId;
var PromotionModel = require('./promotionModel');
var ImageModel = require('../../models/image');
var SearchPromotionBehaviorModel = require('./promotionSearchbehavior');
var ExchangeModel = require('../exchange/exchangeVoucher');

const GroupMappingUser = require('../../groups_user/groupMapping/groupMapping');
module.exports = {
  GetList: function(req, res, next) {
    logController.funcName = 'GetList';
    logObj = Helper.NewObjLogType(logController);
    // logger.info("GetList!!!", logObj);
    try {
      // var options = (req.query.query && JSON.parse(decodeURI(req.query.query))) || {};
      let options = req.query;
      if(options.query && typeof options.query === 'string'){
        let queryObj = {}
        try {
          queryObj = JSON.parse(options.query);
          delete options['query'];
          options = Object.assign(options, queryObj)
        } catch (error) {
          console.log('JSON parse fail !')
        }
      }
      var headers = req.headers;
      var limit = parseInt(headers['limit']) || 10,
        page = parseInt(headers['page']) || 1,
        sort = {
          created_time: -1
        };
      console.log('limit, skip, sort', limit, skip, sort);
      var skip = (page - 1) * limit;

      if (options.from) {
        if (!options['$and']) {
          options['$and'] = [];
        }

        options['$and'].push({ created_time: { $gte: options.from } });

        delete options.from;
      }

      if (options.to) {
        if (!options['$and']) {
          options['$and'] = [];
        }

        options['$and'].push({ created_time: { $lte: options.to } });

        delete options.to;
      }

      if (options.code) {
        options['promotionCodes'] = { $elemMatch: { code: options.code } };

        delete options.code;
      }

      PromotionModel.GetList(options, limit, skip, sort)
        .then(result => {
          return Helper.ResponseFormat(res, true, result);
        })
        .catch(err => {
          console.log('err', err);

          return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        });
    } catch (ex) {
      console.log('have exception ', ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  Create: function(req, res, next) {
    console.log('heeeerrreee');
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    // logger.info("Create!!!", logObj);
    // console.log('herer')
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var newPromotion = data;
      newPromotion.createdById = req.user._id;

      if(newPromotion.serviceType && (newPromotion.serviceType == 'dice_game' || newPromotion.serviceType == 'urbox_tet2020')){
        newPromotion.disable_search = true;
      }

      if (newPromotion._id) {
        var id = JSON.parse(JSON.stringify(newPromotion._id));
        delete newPromotion._id;
        if (newPromotion.active === false || newPromotion.delete === true) {
          const queryCond = {
            delete: false,
            $or: [
              {
                promotion: id
              }
            ]
          };
          if (newPromotion.urboxId) {
            queryCond['$or'].push({
              voucher: newPromotion.urboxId
            });
          }
          ExchangeModel.Model.updateMany(queryCond, {
            $set: {
              delete: true
            }
          })
            .then(updatedResult => {
              console.log('Inactived promotions !');
            })
            .catch(err => {
              console.error('Update exchangeVoucher failed with error: ', err);
            });
        } else if (newPromotion.active === true) {
          const queryCond = {
            delete: true,
            $or: [
              {
                promotion: id
              }
            ]
          };
          if (newPromotion.urboxId) {
            queryCond['$or'].push({
              voucher: newPromotion.urboxId
            });
          }
          ExchangeModel.Model.updateMany(queryCond, {
            $set: {
              delete: false
            }
          })
            .then(updatedResult => {
              console.log('Actived promotions !');
            })
            .catch(err => {
              console.error('Update exchangeVoucher failed with error: ', err);
            });
        }
        PromotionModel.FindIdAndUpdate(id, newPromotion)
          .then(result => {
            let update = {
              time: new Date(),
              user: req.user._id
            };

            PromotionModel.Model.update(
              {
                _id: result._id
              },
              {
                $addToSet: {
                  update: update
                }
              }
            ).then();

            return Helper.ResponseFormat(res, true, result);
          })
          .catch(err => {
            console.log(err);
            return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          });
      } else {
        newPromotion.update = [
          {
            time: new Date(),
            user: req.user._id
          }
        ];

        return PromotionModel.Create(newPromotion)
          .then(result => {
            Helper.ResponseFormat(res, true, result);
          })
          .catch(err => {
            console.log(err);
            Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          });
      }
    } catch (ex) {
      console.log('have exception ', ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  FindIdAndUpdate: function(req, res, next) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('UpdateByID!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg || {};
      var id = req.params.id || null;
      if (!id && !data.updateById) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      }

      data.update = {
        time: Date.now(),
        user: ObjectID(data.updateById)
      };
      delete data.updateById;

      console.log('update data ', data);
      return PromotionModel.FindIdAndUpdate(id, data)
        .then(result => {
          Helper.ResponseFormat(res, true, result);
        })
        .catch(err => {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        });
    } catch (ex) {
      console.log('have exception ', ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  FindById: function(req, res, next) {
    logController.funcName = 'id';
    logObj = Helper.NewObjLogType(logController);
    logger.info('UpdateByID!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg || {};
      var id = req.params.id || null;
      if (!id) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
      }

      return PromotionModel.Model.findById(id)
        .then(result => {
          var promotion = JSON.parse(JSON.stringify(result));
          ImageModel.Model.findOne({
            _id: result.banner
          }).then(function(img) {
            console.log('img === ', img);
            if (img) promotion.bannerUrl = config.image.url + img.url;

            Helper.ResponseFormat(res, true, promotion);
          });
        })
        .catch(err => {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
        });
    } catch (ex) {
      console.log('have exception ', ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  Delete: function(req, res, next) {
    var id = req.params.id || null;
    if (!id) {
      return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
    }

    try {
      let update = {
        time: new Date(),
        user: req.user._id
      };

      PromotionModel.Model.update(
        {
          _id: id
        },
        {
          $set: {
            delete: true
          },
          $addToSet: {
            update: update
          }
        }
      ).then(function(data) {
        console.log('data', data);

        return Helper.ResponseFormat(res, true, data);
      });
    } catch (error) {
      console.log('have exception ', error);
      logger.error(error, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
    }
  },
  Search: function(req, res, next) {
    var code = (req.params.code && req.params.code.toUpperCase()) || null;
    console.log('search code', code);

    if (!code) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));

    return PromotionModel.CheckUseCode(req.user, code, true, function(error, data) {
      if (error || !data) {
        console.error(error);
        return Helper.ResponseFormat(res, true, []);
      } else {
        var search = { user: req.user._id, key_search: code, promotion: data._id };

        return SearchPromotionBehaviorModel.WritterSearch(search, function(error, scc) {
          var reData = {
            created_time: data.created_time,
            title: data.title,
            _id: data._id,
            serviceType: data.serviceType,
            discountType: data.discountType,
            discount: data.discount,
            start: data.start,
            end: data.end,
            content: data.content,
            type: 'promotion',
            promotionCode: code,
            payment: data.payment
          };
          if (data.banner) {
            return ImageModel.Model.findOne({ _id: data.banner }).then(function(img) {
              console.log('img === ', img);

              if (img) {
                reData.image = { url: config.image.url + img.url };
              }

              return Helper.ResponseFormat(res, true, [reData]);
            });
          } else return Helper.ResponseFormat(res, true, [reData]);
        });
      }
    });
  },
  DetailMobile: function(req, res, next) {
    try {
      var id = req.params.id;

      return PromotionModel.Model.findById(id).then(function(data) {
        if (data) {
          return ExchangeModel.Model.findOne({
            promotion: data._id,
            status: 'new',
            buyer: req.user._id,
            delete: false
          }).then(function(ex) {
            if (ex) {
              return returnData(data, ex.promotionCode);
            } else
              return SearchPromotionBehaviorModel.CompareSearch(req.user._id, data._id, function(err, sc) {
                if (err) {
                  return Helper.ResponseFormat(res, true, {});
                }
                return returnData(data, sc.key_search);
              });
          });
        } else return Helper.ResponseFormat(res, true, {});
      });

      function returnData(data, code) {
        var reData = {
          created_time: data.created_time,
          title: data.title,
          _id: data._id,
          serviceType: data.serviceType,
          discountType: data.discountType,
          discount: data.discount,
          start: data.start,
          end: data.end,
          content: data.content,
          payment: data.payment
        };
        if (data.serviceId) reData.serviceId = data.serviceId;
        if (code) reData.promotionCode = code;

        if (data.banner) {
          ImageModel.Model.findOne({
            _id: data.banner
          }).then(function(img) {
            console.log('img === ', img);
            if (img)
              reData.image = {
                url: config.image.url + img.url
              };

            return Helper.ResponseFormat(res, true, reData);
          });
        } else return Helper.ResponseFormat(res, true, reData);
      }
    } catch (error) {
      console.log('error', error);
    }
  }
};
