let Helper = require('../helper/helper')
let logger = require('../helper/logger')
let logModel = {
  funcName: "",
  fileName: "drugstore",
  type: "model"
}
let logObj = "";
let nconf = require("nconf");

nconf.argv().env().file({
  file: appRoot + '/config/config.json'
});

if (nconf.get('paging_option')) {
  let paging_option = nconf.get('paging_option');
  if (paging_option.limit) {
    limit = paging_option.limit
  }
}
let drugstoreModel = null;
try {
  drugstoreModel = require("../schema")["drug_stores"];
} catch (error) {
  console.log(error);
}

let Drugstore = {
  GetList: (options) => {
    return new Promise(async (relsove, reject) => {
      logModel.funcName = "GetList";
      logObj = Helper.NewObjLogType(logModel);
      logger.info("call GetList!!!", logObj);
      try {
        let optionsQuery = Drugstore.optionBuilder(options);
        let result = [];
        let query = drugstoreModel.aggregate().match(optionsQuery.condition).sort(optionsQuery.sortCond);

        if (optionsQuery.haveLimit) {
          query.skip(optionsQuery.offset).limit(optionsQuery.limitRecord)
        };

        result = await query.exec();

        relsove(result);
      } catch (error) {
        Helper.ConsoleLog(error);
        logger.error(error, logObj);
        reject(error);
      }
    });
  },
  GetPageCount: function(options) {
    return new Promise(async (relsove, reject) => {
      try {
        logModel.funcName = "GetPageCount";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCount!!!", logObj);
        let optionsQuery = Drugstore.optionBuilder(options);
        let resposnse = {};
        let query = drugstoreModel.aggregate().match(optionsQuery.condition).group({
          _id: null,
          count: {
            $sum: 1
          }
        }).project({
          _id: 0,
          count: 1
        });
        result = await query.exec();
        if (result.length > 0) {
          count = result[0].count;
          resposnse = {
            total: count,
            pages: Math.ceil(count / limit),
            page_size: limit
          }
        }
        return relsove(resposnse);
      } catch (ex) {
        Helper.ConsoleLog(ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  Create: function(drugstoreData) {
    return new Promise(async (relsove, reject) => {
      try {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create Drugstore!!!", logObj);

        let drugstore = new drugstoreModel(drugstoreData);
        let newDrugstore = await drugstore.save();

        if (newDrugstore) {
          return relsove(newDrugstore);
        }
      } catch (ex) {
        Helper.ConsoleLog(ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  FindOneByID: function(drugstoreId) {
    return new Promise(async (relsove, reject) => {
      try {
        logModel.funcName = "FindOne";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOne Drugstore!!!", logObj);

        let drugstore = await drugstoreModel.findOne({
          _id: drugstoreId
        }).lean();

        if (drugstore) {
          return relsove(drugstore);
        }
      } catch (ex) {
        Helper.ConsoleLog(ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  UpdateByID: function(drugstoreId, drugstoreData) {
    return new Promise(async (relsove, reject) => {
      try {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create Drugstore!!!", logObj);

        let drugstoreUpdate = await drugstoreModel.findOneAndUpdate({
          _id: drugstoreId
        }, drugstoreData, {
          new: true,
          upsert: true
        }).lean(true);

        if (drugstoreUpdate) {
          return relsove(drugstoreUpdate);
        }
      } catch (ex) {
        Helper.ConsoleLog(ex);
        logger.error(ex, logObj);
        reject(ex);
      }
    });
  },
  optionBuilder(options, haveLimit = true) {
    let queryBuilder = {};
    var limitRecord = limit
    var conditionSearch = {}
    var offset = 0
    var showAll = true
    var sortFeild = null
    var sortType = null
    var condition = {
      deleted: {
        $ne: 1
      }
    }
    var sortCond = {}
    if (options) {
      if (options.page) {
        showAll = false;
        if (options.page > 1) {
          offset = (options.page - 1) * limitRecord;
        }
      }
      if (options.from) {
        if (
          condition["$and"]) {
          condition["$and"].push({
            'created_time': {
              $gte: new Date(options.from)
            }
          })
        } else {
          condition["$and"] = [{
            'created_time': {
              $gte: new Date(options.from)
            }
          }]
        }
      }

      if (options.to) {
        if (condition["$and"]) {
          condition["$and"].push({
            'created_time': {
              $lte: new Date(options.to)
            }
          })
        } else {
          {
            condition["$and"] = [{
              'created_time': {
                $lte: new Date(options.to)
              }
            }]
          }
        }
      }

      if (options.sortFeild) {
        sortFeild = options.sortFeild
      }
      if (options.sortType) {
        sortType = options.sortType
      }
      if (options.search) {
        condition["name"] = {
          $regex: options.search
        };
      }
      if (sortFeild) {
        sortCond[sortFeild.toString().toLowerCase()] = 1
        if (sortType && sortType == -1) {
          sortCond[sortFeild.toString().toLowerCase()] = -1
        }
      } else {
        sortCond.created_time = -1;
      }

      if (showAll) {
        limitRecord = 1000;
        offset = 0;
      }

      condition["deleted"] = {
        $ne: 1
      }

      queryBuilder.condition = condition;
      queryBuilder.conditionSearch = conditionSearch;
      queryBuilder.sortCond = sortCond;
      queryBuilder.sortType = sortType;
      queryBuilder.offset = offset;
      queryBuilder.haveLimit = haveLimit;
      queryBuilder.limitRecord = limitRecord;

      return queryBuilder;
    }
  },
  Model: drugstoreModel
}

module.exports = Drugstore;