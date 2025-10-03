/**
 * Created by Admin on 3/24/2017.
 */
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "firebase_token",
  type: "model"
};
var logObj = "";
var mongoose = require("mongoose");
mongoose.Promise = global.Promise;
var Schema = mongoose.Schema;

var firebaseTokenSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  token: String,
  os: String,
  created_time: Date,
  modified_time: Date
});

//var firebaseTokenModel = mongoose.model("FirebaseToken",firebaseTokenSchema,"firebase_token");
try {
  var firebaseTokenModel = require("../schema")["firebase_token"];
} catch (ex) {
  console.log(ex);
}
// other Model
//var UserModel = require('./user');

var FirebaseToken = {
  Model: firebaseTokenModel,
  GetAll: function(callback) {
    logModel.funcName = "getAll";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call get all!!!", logObj);
    try {
      firebaseTokenModel
        .find({})
        .populate({
          path: "user",
          select: ["username", "first_name", "last_name"]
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
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call Create!!!", logObj);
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
    logModel.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByID!!!", logObj);
    try {
      firebaseTokenModel
        .find({ _id: id })
        .populate({
          path: "user",
          select: ["username", "first_name", "last_name"]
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
    logModel.funcName = "FindOneByPhone";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByPhone!!!", logObj);
    try {
      firebaseTokenModel
        .find({})
        .populate({
          path: "user",
          select: ["username", "first_name", "last_name"],
          match: { username: phone }
        })
        .where("user")
        .ne(null)
        .exec(function(err, results) {
          if (err) {
            callback(err, null);
            logger.error(err, logObj);
            return;
          }

          results = results.filter(function(result) {
            if (result.user) {
              callback(err, result);
              return;
            }
          });

          //  callback(null,results);
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  FindOneByUser: function(userid, callback) {
    logModel.funcName = "FindOneByUser";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByUser!!!", logObj);
    try {
      firebaseTokenModel
        .find({ user: userid })
        .populate({
          path: "user",
          select: ["username", "first_name", "last_name"]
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
  FindOneByUserOrToken: function(userid, token, callback) {
    logModel.funcName = "FindOneByUserOrToken";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindOneByUserOrToken!!!", logObj);
    try {
      firebaseTokenModel
        .find({ $or: [{ user: userid }, { token: token }] })
        .sort({ created_time: -1 })
        .populate({
          path: "user",
          select: ["username", "first_name", "last_name"]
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
  UpdateByID: function(id, token, callback) {
    logModel.funcName = "UpdateByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call UpdateByID!!!", logObj);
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
    logModel.funcName = "DeleteByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call DeleteByID!!!", logObj);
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
    logModel.funcName = "DeleteByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call DeleteByID!!!", logObj);
    try {
      firebaseTokenModel.remove(condition, function(err, result) {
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
  FindByOption: function(condition, callback, options) {
    logModel.funcName = "FindByOption";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindByOption!!!", logObj);
    try {
      var query = firebaseTokenModel.find(condition);
      query.populate([{ path: "user", select: ["type"] }]);
      query.exec(function(err, result) {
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
  FindByToken: function(token, callback) {
    logModel.funcName = "FindByToken";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call FindByToken!!!", logObj);
    try {
      return firebaseTokenModel
        .find({ token: token })
        .populate({ path: "user", select: ["token", "username"] })
        .exec(function(err, result) {
          if (err) {
            callback(err);
            logger.error(err, logObj);
            return;
          }
          return callback(null, result);
        });
    } catch (ex) {
      logger.error(ex, logObj);
      console.log(ex);
      callback(ex);
    }
  }
};

module.exports = FirebaseToken;
