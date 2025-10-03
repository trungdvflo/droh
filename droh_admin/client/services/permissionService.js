/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory('PermissionService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/permissions";
            commonService.sendDataWithPermission('manage_system.permissions.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindOneByID = function (id,callback) {
        try{
            var url = "/permissions/"+id;
            commonService.sendDataWithPermission('manage_system.permissions.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByGroupID = function (groupId,callback){
        try{
            var url = "/permissions/group/"+groupId;
            commonService.sendDataWithPermission('manage_system.permissions.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }


    return  {
        GetAll : GetAll,
        FindOneByID : FindOneByID,
        FindOneByGroupID : FindByGroupID
    }
})