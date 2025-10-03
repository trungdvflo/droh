/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var groupUserModel = require('../models/group_user');
var UserModel = require('../models/user');
var RoleModel = require('../models/role');
var logController = {
  funcName: '',
  fileName: 'group_user',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';

var GroupUserController = {
  GetAll: function(req, res) {
    // logController.funcName = "GetAll";
    // logObj = Helper.NewObjLogType(logController);
    // logger.info("call GetAll!!!", logObj);
    // Helper.ConsoleLog("GetAll - Group Controller", req.headers, req.body);
    try {
      var page = req.query.page;
      var query = req.query;
      var options = {};
      if (page) {
        options.page = page;
      }

      if (query) {
        if (query.page) {
          options.page = page;
        }

        if (query.role) {
          options.role = query.role;
        }

        if (query.showAll) {
          options.showAll = query.showAll;
        }
        if (query.name) {
          options.name = query.name;
        }
      }

      // Helper.ConsoleLog("Options !!!")
      // Helper.ConsoleLog(options);

      return groupUserModel.GetAll(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'), false);
        }

        return Helper.ResponseFormat(res, true, result, null, false);
      }, options);
    } catch (ex) {
      //   Helper.ConsoleLog(ex);
      //   logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', ex.message));
    }
  },
  GetGroupByType: function(req, res) {
    logController.funcName = 'GetGroupByType';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call GetGroupByType!!!', logObj);
    Helper.ConsoleLog('GetGroupByType - Group Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var search = body.one_health_msg.search;
      if (!search || !search.type) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      console.log('======search.type=======', search.type);

      groupUserModel.GetGroupByType(search.type, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindOneByID: function(req, res) {
    logController.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call FindOneByID!!!', logObj);
    Helper.ConsoleLog('FindOneByID - Group Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      groupUserModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  Create: function(req, res) {
    logController.funcName = 'Create';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call Create!!!', logObj);
    Helper.ConsoleLog('Create - Group Controller', req.headers, req.body);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidGroupUser(data);
      if (!valid.status) {
        Helper.ResponseFormat(req, false, {}, valid.error);
        return;
      }
      //Check User
      UserModel.GetOneByID(data.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid'));
          return;
        }

        // Permission
        var userInfo = result[0];
        if (userInfo.type != 1 && userInfo.type != 4) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('CG001', 'User have not permission'));
          return;
        }

        groupUserModel.Create(data.group, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  UpdateByID: function(req, res) {
    logController.funcName = 'UpdateByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call UpdateByID!!!', logObj);
    Helper.ConsoleLog('UpdateByID - Group Controller', req.headers, req.body);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }
      // valid group update
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!data) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      //Check user
      UserModel.GetOneByID(data.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid'));
          return;
        }

        // Permission
        var userInfo = result[0];
        if (userInfo.type != 1 && userInfo.type != 4) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('CG001', 'User have not permission'));
          return;
        }

        groupUserModel.UpdateByID(id, data.group, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  AccessRolesByID: function(req, res) {
    logController.funcName = 'AccessRolesByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call AccessRolesByID!!!', logObj);
    Helper.ConsoleLog('AccessRolesByID - Group Controller', req.headers, req.body);
    try {
      var param = req.param;
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!data) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      groupUserModel.AccessRolesByID(param.id, data, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  AccessRoleByID: function(req, res) {
    logController.funcName = 'AccessRoleByID';
    logObj = Helper.NewObjLogType(logController);
    logger.info('call AccessRoleByID!!!', logObj);
    Helper.ConsoleLog('AccessRoleByID - Group Controller', req.headers, req.body);
    try {
      var param = req.params;
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!param || !param.id || !param.role) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var action = data.push ? groupUserModel.AddToSetRoleByID : groupUserModel.PullById;
      action(param.id, param.role, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  }
};

module.exports = GroupUserController;
