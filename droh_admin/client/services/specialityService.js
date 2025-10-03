/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory('SpecialityService',function (commonService) {
    var GetAll = function (callback,options) {
        var url = "/specialities?"
        var splitSymbol = ""
        if(options){
            if(options.page){
                url += splitSymbol + 'page='+options.page;
                splitSymbol = "&";
            }

            if(options.show_all){
                url += splitSymbol + 'show_all='+options.show_all;
                splitSymbol = "&";
            }
        }
        commonService.sendDataWithPermission('category.speciality.list', {}, url, 'GET', callback);
    }

    var FindByID  = function (id,callback) {
        var url = "/specialities/"+ id;
        commonService.sendDataWithPermission('category.speciality.detail', {}, url, 'GET', callback);
    }

    var UpdateByID = function (id,speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }
        var url = "/specialities/"+ id;
        commonService.sendDataWithPermission('category.speciality.update', data, url, 'PUT', callback);
    }

    var Create = function(speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }
        var url = "/specialities"
        commonService.sendDataWithPermission('category.speciality.add', data, url, 'POST', callback);
    }

    var DeleteByID = function (id,callback) {
        var url = "/specialities/"+id;
        commonService.sendDataWithPermission('category.speciality.remove', {}, url, 'DELETE', callback);
    }

    var FindByName =  function (search,callback,options) {
        var url = "/specialities/find";
        var splitSymbol = ""
        var data = {
            one_health_msg : {
                search : search
            }
        }
        if(options){
            if (options.page){
                url += splitSymbol  + "page=" + options.page;
                splitSymbol = "&";
            }
        }
        
        commonService.sendDataWithPermission('category.speciality.detail', data, url, 'POST', callback);
    }

    var GetPageCountByOption  = function(condition,callback) {
        try{
            var data = {
                one_health_msg : {
                    search : condition
                }
            }
            var url = "/specialities/page-count";
            commonService.sendDataWithPermission('category.speciality.count', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }
    return {
        GetAll : GetAll,
        FindByID :FindByID,
        UpdateByID : UpdateByID,
        Create : Create,
        DeleteByID : DeleteByID,
        FindByName : FindByName,
        GetPageCountByOption : GetPageCountByOption
    }
})