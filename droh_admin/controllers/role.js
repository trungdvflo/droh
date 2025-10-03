// controllers/RoleController
var roleModel = require('../models/role');
var repoAcl = require('../service/acl');

var Helper = require('../helper/helper');
var Error = require('../helper/error');
var logger = require('../helper/logger');
var logController = {
    funcName : "",
    fileName : "role",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";


var RoleController = {
    GetAll: function (req,res) {
        logController.funcName = "GetAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAll!!!",logObj);
        Helper.ConsoleLog("GetAll - Promotion Code Controller", req.headers, req.body);
        try{
            var options = {}
            roleModel.GetAll(function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            },options)

        }catch (ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
        }
    },
    remove: function (request, response) {
        var data = {_id: request.param('id')};
        return roleModel.remove(data, function(result) {
            Helper.ResponseFormat(response, true, true);
        });
    },
    get: function (request, response) {},
    update: function (request, response) {
        var data = request.body;
        var role = repoAcl.roleAttachPermissions(data.updateitem, data.updateitem.permissions);
        data.updateitem = role;
        return roleModel.update(data, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    add: function (request, response) {
        var data = request.body;
        data = repoAcl.roleAttachPermissions(data, data.permissions);
        return roleModel.add(data, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    getAllPermissions: function (request, response) {
        
    },
    getPermissionByRole: function (request, response) {
        var id = request.param('id');
        return repoAcl.getPermissionByRole({id : id}, function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
    search: function(request, response) {
        var searchvalue = request.body.searchvalue;
        return roleModel.search( [
            { name: new RegExp(searchvalue, 'i') }, 
            { description: new RegExp(searchvalue, 'i') }
        ], function(result) {
            Helper.ResponseFormat(response, true, result);
        });
    },
}

module.exports = RoleController;