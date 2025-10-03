/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
  funcName: '',
  fileName: 'config',
  type: 'model'
};
var logObj = '';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var onlineListSchema = new Schema({
  list_online: [],
  created_time: Date,
  modified_time: Date,
  deleted: Number
});

//var onlineListModel = mongoose.model('OnlineDetect',onlineListSchema,'online_detect')
try {
  var onlineListModel = require('../schema/index')['online_detect'];
  //console.log(UserModelDB)
} catch (ex) {
  console.log(ex);
}
var OnlineDetect = {
  GetOnline: function(callback) {
    logModel.funcName = 'GetOnline';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call GetOnline!!!",logObj);
    try {
      var query = onlineListModel
        .find({})
        .limit(1)
        .sort({ modified_time: -1 });
      query.exec(function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          //logger.error(err,logObj);
          return;
        }

        if (result.length == 0) {
          Helper.ConsoleLog('Not found list online please update database');
          logger.error('Not found list online please update database', logObj);
          callback('Not found list online please update database');
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      callback(ex);
    }
  },
  GetOnlinePromise: async () => {
    try {
      return await onlineListModel
        .find({})
        .sort({ modified_time: -1 })
        .limit(1);
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  UpdateByID: function(id, list_online, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call UpdateByID!!!",logObj);
    try {
      var query = onlineListModel.update({ _id: id }, { $set: { list_online: list_online } }, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      callback(ex);
    }
  },
  UpdateList: function(list_online, callback) {
    logModel.funcName = 'UpdateList';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call UpdateList!!!",logObj);
    try {
      OnlineDetect.GetOnline(function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        if (result.length == 0) {
          callback('Not found list online please update database');
          return;
        }

        var query = onlineListModel.update(
          { _id: result[0]._id },
          { $set: { list_online: list_online, modifed_time: Helper.GetCurrentDate() } },
          function(err, result) {
            if (err) {
              callback(err);
              Helper.ConsoleLog(err);
              logger.error(err, logObj);
              return;
            }

            callback(null, result);
          }
        );
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      callback(ex);
    }
  },
  UpdateListPromise: async list_online => {
    try {
      const onlDetectList = await OnlineDetect.GetOnlinePromise();
      if (onlDetectList.length == 0) {
        throw new Error('Not found list online please update database');
      }
      const updateResult = await onlineListModel.update(
        { _id: onlDetectList[0]._doc._id },
        { $set: { list_online: list_online, modifed_time: Helper.GetCurrentDate() } }
      );
      return updateResult;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  }
};

module.exports = OnlineDetect;
