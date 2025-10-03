/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('RoleService',function (commonService) {
    var GetAll = function (callback) {
        try{
            var url  = "/roles";
            commonService.sendDataWithPermission('manage_system.roles.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var SearchOption = function (search,callback,options) {
        try{
            var url = "/roles/search";
            var data = {
                one_health_msg : {
                    search : search
                }
            }
            commonService.sendDataWithPermission('manage_system.roles.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }

    }
    return {
        GetAll : GetAll,
        SearchOption : SearchOption
    }
})