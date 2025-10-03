const Helper = require('../../helper/helper');
const drugStoreModel = require('../models/drugStore');
const ErrUtil = require('../../error_code');

module.exports = {
  Create: async function (req, res, next) {
    try {
      var data = (req.body && req.body.one_health_msg) ? req.body.one_health_msg : {};
      if (!data.name)
        return Helper.successHandler(res, false)

      var drug = new drugStoreModel({
        name: data.name
      })

      var createdDrugStore = await drugStoreModel.create(drug);
      return Helper.successHandler(res, true, 200, createdDrugStore);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'))
    }
  },
  List: async function (req, res, next) {
    try {
      var query = req.query || {};
      var opts = Helper.DefaultListOption(query);
      var condtion = {
        delete: {
          $ne: true
        }
      }
      var result = await drugStoreModel.find(condtion)
        .sort(opts.sort)
        .skip(opts.skip)
        .limit(opts.limit)

      var count = await drugStoreModel.count(condtion);
      Helper.successHandler(res, true, 200, {
        list: result,
        count: count
      });
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  Detail: async function (req, res, next) {
    try {
      var params = req.params || {};
      if (!params.id)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      var result = await drugStoreModel.findOne({
        _id: params.id
      });
      Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  Update: async function (req, res, next) {
    try {
      var params = req.params || {};
      var data = req.body.one_health_msg;
      if (!params.id)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      var update = {}
      if (data.code_pha)
        update.code_pha = data.code_pha;

      if (data.name)
        update.name = data.name

      update.modified_time = new Date();

      var update = await drugStoreModel.update({
        _id: params.id
      }, {
        $set: update
      })
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'))
    }
  },
  Searching: async (req, res, next) => {
    try {
      const queries = req.query;
      const specialKey = ['name', 'code'];
      const queryCond = Object.keys(queries).reduce((rs, queryKey) => {
        if (specialKey.includes(queryKey)) {
          rs[queryKey] = {
            $regex: new RegExp(queries[queryKey], 'i')
          }
        } else {
          rs[queryKey] = queries[queryKey]
        }
        return rs;
      }, {});
      console.log(queryCond)
      const searchResult = await drugStoreModel.find(queryCond)
      Helper.successHandler(res, true, 200, searchResult);
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  }
}