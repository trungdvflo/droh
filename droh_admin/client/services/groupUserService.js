/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('GroupUserService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url  = "/groups?";
            var split_synal = "";
            if(options){
                if(options.page){
                    url += split_synal + "page=" + options.page;
                    split_synal = "&";
                }

                if (options.showAll){
                    url += split_synal + "showAll=" + options.showAll;
                    split_synal = "&";
                }

                if (options.role){
                    url += split_synal + "role=" + options.role;
                    split_synal = "&";
                }
            }
            commonService.sendDataWithPermission('manage_service.health_service.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var SearchOption = function (search,callback,options) {
        try{
            var url = "/groups/search";
            var data = {
                one_health_msg : {
                    search : search
                }
            }
            commonService.sendDataWithPermission('manage_system.user_group.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
        
    }

    var Create = function (data,callback) {
        try{
            var url = "/groups";
            var data = {
                one_health_msg : data
            }
            commonService.sendDataWithPermission('manage_system.user_group.add', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback) {
        try{
            var url = "/groups/" + id;
            commonService.sendDataWithPermission('manage_system.user_group.detail', {}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var UpdateByID  = function (id,data,callback) {
        try{
            var url = "/groups/" + id;
            var data = {
                one_health_msg : data
            }
            commonService.sendDataWithPermission('manage_system.user_group.list', data, url, 'PUT', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var AccessRole = function(group,role,data,callback){
        try{
            var url = "/groups/" + group+"/access/"+ role;
            var data = {
                one_health_msg : data
            }
            console.log("AccessRole");
            console.log(url);
            commonService.sendDataWithPermission('manage_system.user_group.access', data, url, 'PUT', callback);
        }catch(ex){
            console.log(ex);
            callback(ex);
        }
    }
    return {
        GetAll : GetAll,
        SearchOption : SearchOption,
        Create : Create,
        FindByID : FindByID,
        UpdateByID : UpdateByID,
        AccessRole : AccessRole
    }
})