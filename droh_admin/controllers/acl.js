// controllers/aclController
var Helper = require("../helper/helper");
var aclRepo = require("../service/acl");
var RoleModel = require("../models/role");
var PermissionModel = require("../models/permission");
var RedisService = require("../service/redis");

module.exports = {
  getPermission: function(data, user, response) {
    var permission = data.param("alias") || "";
    return aclRepo.hasPermission(
      permission,
      user,
      function(result) {
        return Helper.ResponseFormat(response, true, true, "");
      },
      function() {
        return Helper.ResponseFormat(
          response,
          true,
          false,
          "You have no permission"
        );
      }
    );
  },
  getPermissionByUser: async function(user, request, response) {
    try {
      // GET Cache
      // console.log('---------> TEST', {
      //   user
      // })
      var resultCache = await RedisService.GeTCacheJson(
        user.id + "_permission"
      );
      if (!resultCache) {
        aclRepo.getPermissionByUser(
          user,
          async function(result) {
              //console.log('------------------------1', result)
              Helper.ResponseFormat(response, true, result, "",true);
              await RedisService.SetCacheJson(user.id + "_permission", result);
            },
            function() {
              //console.log('------------------------2')
              Helper.ResponseFormat(
                response,
                true,
                false,
                "You have no permission"
              );
            }
        );
      } else {
        Helper.ResponseFormat(response, true, resultCache,"",true);
      }

      //Cache user
      if (user) {
        var userCache = await RedisService.GeTCacheJson(
          "permission_cache_user"
        );
        var usersWillCache = [];
        if (!userCache) {
          usersWillCache.push(user.id);
        } else {
          usersWillCache = userCache;
          if (usersWillCache.indexOf(user.id) == -1) {
            usersWillCache.push(user.id);
          }
        }

        console.log("Cache ==", usersWillCache);

        await RedisService.SetCacheJson(
          "permission_cache_user",
          usersWillCache,
          "Ex",
          60 * 20
        );
      }
    } catch (ex) {
      console.error(ex);
      Helper.ResponseFormat(
        response,
        false, {},
        Error.GetError("002", "problem with data")
      );
    }
  },
  toogleSelect: async function(request, response) {
    try {
      var permission = request.param("permissionid");
      var role = request.param("roleid");
      var isPush = request.body.push;
      var action = isPush ?
        aclRepo.attachPermissionToRole :
        aclRepo.detachPermissionFromRole;
      action(role, permission, function(result) {
        return Helper.ResponseFormat(response, true, result, "");
      });

      // Clear cache permission
      var usersCache = await RedisService.GeTCacheJson("permission_cache_user");
      if (usersCache && usersCache.length > 0) {
        usersCache.forEach(async user => {
          await RedisService.RemoveCache(user + "_permission");
        });
      }
    } catch (ex) {
      console.error(ex);
      Helper.ResponseFormat(
        res,
        false, {},
        Error.GetError("002", "problem with data")
      );
    }
  },
  toogleSelectAll: async function(req, res) {
    try {
      var role = req.param("roleid");
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var isPush = data.push;
      var options = {
        showAll: true
      };

      if (isPush) {
        PermissionModel.GetList(function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          var permissions = result;
          var connections = [];
          for (var i = 0; i < permissions.length; i++) {
            var item = {
              kind: "modelPermission",
              item: permissions[i]._id
            };
            connections.push(item);
          }

          RoleModel.UpdateByID(role, {
            connections: connections
          }, function(
            err,
            result
          ) {
            if (err) {
              Helper.ResponseFormat(
                res,
                false, {},
                Error.GetError("002", "problem with data")
              );
              return;
            }

            Helper.ResponseFormat(res, true, {
              all: true
            });
          });
        });
      } else {
        RoleModel.UpdateByID(role, {
          connections: []
        }, function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          Helper.ResponseFormat(res, true, {
            all: false
          });
        });
      }

      // Clear cache permission
      var usersCache = await RedisService.GeTCacheJson("permission_cache_user");
      if (usersCache && usersCache.length > 0) {
        usersCache.forEach(async user => {
          await RedisService.RemoveCache(user + "_permission");
        });
      }
    } catch (ex) {
      console.error(ex);
      Helper.ResponseFormat(
        res,
        false, {},
        Error.GetError("002", "problem with data")
      );
    }
  }
};