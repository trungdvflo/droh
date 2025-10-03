/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
  funcName: '',
  fileName: 'group_user',
  type: 'model'
};
var logObj = '';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var ObjectId = mongoose.Schema.Types.ObjectId;

var groupUserSchema = new Schema({
  role: {
    type: ObjectId,
    ref: 'Role'
  },
  name: String,
  description: String,
  connections: [
    {
      kind: String,
      item: { type: ObjectId, refPath: 'connections.kind' }
    }
  ],
  type: {
    type: Number,
    default: 3
  },
  status: Number,
  created_time: Date,
  modified_time: Date
});

var groupUserModel = mongoose.model('GroupUser', groupUserSchema, 'group_users');
var roleModel = require('./role');
var db = require('./db');

var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var limit = 25;
if (nconf.get('paging_option')) {
  var paging_option = nconf.get('paging_option');
  if (paging_option.limit) {
    limit = paging_option.limit;
  }
}

var GroupUser = {
  Model: groupUserModel,
  GetAll: function(callback, options) {
    // logModel.funcName = "getAll";
    // logObj = Helper.NewObjLogType(logModel);
    // logger.info("call get all!!!",logObj);
    try {
      var offset = 0;
      var role = null;
      var showAll = false;
      var condition = {};
      if (options) {
        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limit;
        }

        if (options.role) {
          switch (options.role.toString()) {
            case '1':
              role = parseInt(options.role);
              break;
            case '2':
              role = parseInt(options.role);
              break;
            case '3':
              role = parseInt(options.role);
              break;
            case '4':
              role = parseInt(options.role);
              break;
          }
        }

        if (options.showAll && options.showAll == 1) {
          showAll = true;
        }

        if (options.name) {
          condition['name'] = { $regex: `${options.name}`, $options: 'i' };
        }
      }

      var conditionRole = {};
      if (role) {
        conditionRole = { 'role.type': role };
      }
      // Helper.ConsoleLog("test")
      // Helper.ConsoleLog(conditionRole)
      var localLimit = limit;
      if (showAll) {
        localLimit = 1000;
        offset = 0;
      }
      var query = groupUserModel.aggregate(
        [
          {
            $match: condition
          },
          {
            $lookup: {
              from: 'roles',
              localField: 'role',
              foreignField: '_id',
              as: 'role'
            }
          },
          {
            $unwind: { path: '$role', preserveNullAndEmptyArrays: true }
          },
          {
            $match: conditionRole
          }
          // ,
          // { $skip : offset },
          // { $limit : localLimit }
        ],
        function(err, result) {
          // console.log('result: ', result);
          if (err) {
            // Helper.ConsoleLog(err);
            // logger.error(err,logObj)
            callback(err);
            return;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  Create: function(group_user, callback) {
    logModel.funcName = 'Create';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call Create!!!', logObj);
    try {
      group_user.created_time = Helper.GetCurrentDate();
      group_user.modified_time = Helper.GetCurrentDate();
      var query = groupUserModel.create(group_user, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  GetGroupByType: function(type, callback, options) {
    logModel.funcName = 'GetGroupByType';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetGroupByType!!!', logObj);
    try {
      /*var query = groupUserModel.aggregate([
                {
                    $lookup: {
                        from: "roles",
                        localField: "role",
                        foreignField: "_id",
                        as: "group_roles_doc"
                    }
                },
                {
                    $match: { "group_roles_doc.type": { $eq:  type } }
                }
            ])*/
      var query = groupUserModel.aggregate([
        {
          $match: { type: { $eq: type } }
        }
      ]);
      query.exec(function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  FindOneByID: function(id, callback) {
    logModel.funcName = 'GetGroupByType';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetGroupByType!!!', logObj);
    try {
      var query = groupUserModel.find({ _id: id });
      query.populate([{ path: 'role' }]);
      query.exec(function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  UpdateByID: function(id, group, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByID!!!', logObj);
    try {
      groupUserModel.update({ _id: id }, { $set: group }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  AccessRolesByID: function(id, roles, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByID!!!', logObj);
    try {
      var connections = [];
      for (var i = 0; i < roles.length; i++) {
        var item = {
          kind: 'modelRoles',
          item: roles[i]
        };
        connections.push(item);
      }

      groupUserModel.update({ _id: id }, { $set: { connections: connections } }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  AddToSetRoleByID: function(group, role, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByID!!!', logObj);
    try {
      var connection = {
        kind: 'modelRole',
        item: role
      };

      groupUserModel.update({ _id: group }, { $addToSet: { connections: connection } }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  PullById: function(group, role, callback) {
    logModel.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByID!!!', logObj);
    try {
      var connection = {
        kind: 'modelRole',
        item: role
      };

      groupUserModel.update({ _id: group }, { $pull: { connections: connection } }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          callback(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex);
      logger.error(ex, logObj);
    }
  },
  search: function(data, callback) {
    console.log('data================', data);
    db.findItem(groupUserModel, data, callback);
  }
};

module.exports = GroupUser;
