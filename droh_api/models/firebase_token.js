/**
 * Created by Admin on 3/24/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
  funcName: '',
  fileName: 'firebase_token',
  type: 'model'
};
var logObj = '';
var mongoose = require('mongoose');
mongoose.Promise = global.Promise;
var Schema = mongoose.Schema;
var limit = 100;
try {
  var firebaseTokenModel = require('../schema/index')['firebase_token'];
  //console.log(UserModelDB)
} catch (ex) {
  console.log(ex);
  throw new Error(ex);
}
// other Model
var UserModel = require('./user');

var FirebaseToken = {
  Model: firebaseTokenModel,
  GetAll: function(callback) {
    logModel.funcName = 'getAll';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call get all!!!', logObj);
    try {
      firebaseTokenModel
        .find({})
        .populate({
          path: 'user',
          select: ['username', 'first_name', 'last_name']
        })
        .exec(function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  Create: function(firebaseToken, callback) {
    logModel.funcName = 'Create';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog(firebaseToken);
    try {
      firebaseToken.created_time = Helper.GetCurrentDate();
      firebaseToken.modified_time = Helper.GetCurrentDate();
      firebaseTokenModel.create(firebaseToken, function(err, result) {
        if (err) {
          callback(err, null);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByID: function(id, callback) {
    logModel.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByID!!!', logObj);
    try {
      firebaseTokenModel
        .find({ _id: id })
        .populate({
          path: 'user',
          select: ['username', 'first_name', 'last_name']
        })
        .exec(function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByPhone: function(phone, callback) {
    logModel.funcName = 'FindOneByPhone';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByPhone!!!', logObj);
    try {
      var fields = {
        'user._id': 1,
        'user.username': 1,
        'user.first_name': 1,
        'user.last_name': 1,
        _id: 1,
        token: 1,
        created_time: 1,
        modified_time: 1,
        os: 1
      };
      firebaseTokenModel.aggregate(
        [
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $match: { 'user.username': phone }
          },
          {
            $project: fields
          }
        ],
        function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(err, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByUser: function(userid, callback) {
    logModel.funcName = 'FindOneByUser';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByUser!!!', logObj);
    try {
      firebaseTokenModel
        .find({ user: userid })
        .populate({
          path: 'user',
          select: ['username', 'first_name', 'last_name']
        })
        .exec(function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(err, result);
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByUserPromise: async userid => {
    try {
      return await firebaseTokenModel.find({ user: userid }).populate({
        path: 'user',
        select: ['username', 'first_name', 'last_name']
      });
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  FindOneByUserOrToken: function(userid, token, callback) {
    logModel.funcName = 'FindOneByUserOrToken';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByUserOrToken!!!', logObj);
    try {
      firebaseTokenModel
        .find({ $or: [{ user: userid }, { token: token }] })
        .sort({ created_time: -1 })
        .populate({
          path: 'user',
          select: ['username', 'first_name', 'last_name']
        })
        .exec(function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(err, result);
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByUserOrTokenPromise: async (userid, token) => {
    try {
      return await firebaseTokenModel
        .find({ $or: [{ user: userid }, { token: token }] })
        .sort({ created_time: -1 })
        .populate({
          path: 'user',
          select: ['username', 'first_name', 'last_name']
        });
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  UpdateByID: function(id, token, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByID!!!', logObj);
    try {
      firebaseTokenModel.update(
        { _id: id },
        {
          $set: {
            token: token
          }
        },
        function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  DeleteByID: function(id, callback) {
    logModel.funcName = 'DeleteByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call DeleteByID!!!', logObj);
    try {
      firebaseTokenModel.remove({ _id: id }, function(err, result) {
        if (err) {
          callback(err, null);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  DeleteByOption: function(condition, callback) {
    logModel.funcName = 'DeleteByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call DeleteByID!!!', logObj);
    try {
      return firebaseTokenModel.remove(condition, function(err, result) {
        if (err) {
          callback(err, null);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateByOption: function(condition, setOption, callback, options) {
    logModel.funcName = 'UpdateByOption';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByOption!!!', logObj);
    try {
      var offset = 0;
      var query = firebaseTokenModel.update(condition, { $set: setOption }, function(err, result) {
        if (err) {
          callback(err, null);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  GetList: function(callback, options) {
    logModel.funcName = 'GetList';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetList!!!', logObj);
    try {
      var condition = {};
      var offset = 0;
      var limitRecord = 100;
      var showAll = false;
      var sort = {
        created_time: -1
      };
      if (options) {
        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limit;
        }

        if (options.phone) {
          condition['user.username'] = options.phone;
        }

        if (options.showAll) {
          showAll = true;
        }

        if (options.listUser) {
          for (var i = 0; i < options.listUser.length; i++) {
            options.listUser[i] = mongoose.Types.ObjectId(options.listUser[i]);
          }

          condition['user._id'] = { $in: options.listUser };
        }
      }

      if (showAll) {
        limitField = 1000;
        offset = 0;
      } else {
        limitField = limit;
      }
      var limitField = {
        'user.username': 1,
        _id: 1,
        token: 1,
        created_time: 1,
        modified_time: 1,
        os: 1
      };
      firebaseTokenModel.aggregate(
        [
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $match: condition
          },
          {
            $sort: sort
          },
          {
            $skip: offset
          },
          {
            $limit: limitRecord
          },
          {
            $project: limitField
          }
        ],
        function(err, result) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  FindByToken: function(token, callback) {
    logModel.funcName = 'FindByToken';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindByToken!!!', logObj);
    try {
      var query = firebaseTokenModel.find({ token: token });
      query.populate({ path: 'user', select: ['token', 'username'] });
      query.exec(function(err, result) {
        if (err) {
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      console.log(ex);
      callback(ex);
    }
  },
  FindByTokenPromise: async token => {
    try {
      return await firebaseTokenModel.find({ token }).populate({ path: 'user', select: ['token', 'username'] });
    } catch (error) {
      console.error('[FindByTokenPromise]', error);
      throw new Error(error.message);
    }
  },
  FindByUserIdPromise: async user => {
    try {
      return await firebaseTokenModel.find({ user }).populate({ path: 'user', select: ['token', 'username'] });
    } catch (error) {
      console.error('[FindByTokenPromise]', error);
      throw new Error(error.message);
    }
  }
};

module.exports = FirebaseToken;
