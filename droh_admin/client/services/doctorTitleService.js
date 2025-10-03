/**
 * Created by Admin on 5/30/2017.
 */
angular.module("myApp").factory ('DoctorTitleService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/doctor-titles?";
            var splitSymbol = ""
            if(options){
                if(options.page){
                    url += splitSymbol + "page="+ options.page;
                    splitSymbol = "&";
                }
            }
            commonService.sendDataWithPermission('category.doctor_title.list', {}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var FindOneByID = function (id,callback) {
        try{
            var url = "/doctor-titles/" + id;
            commonService.sendDataWithPermission('category.doctor_title.detail', {}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var UpdateByID = function (id,doctor_title,callback) {
        try{
            var url = "/doctor-titles/" + id;
            var data = {
                one_health_msg : {
                    doctor_title : doctor_title
                }
            }
            commonService.sendDataWithPermission('category.doctor_title.update', data, url, 'PUT', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var Search = function (search,callback,options) {
        try{
            var url = "/doctor-titles/find?";
            var splitSymbol = "";
            var data = {
                one_health_msg : {
                    search : search
                }
            }
            if (options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }
            commonService.sendDataWithPermission('category.doctor_title.find', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var DeleteByID = function (id,callback) {
        try{
            var url = "/doctor-titles/" + id;
            commonService.sendDataWithPermission('category.doctor_title.remove', {}, url, 'DELETE', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetPageCount = function (condition,callback) {
        try{
            var url = "/doctor-titles/page-count";
            var data = {
                one_health_msg : {
                    search : condition
                }
            }
            commonService.sendDataWithPermission('category.doctor_title.count', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var Create = function (doctor_title,callback) {
        try {
            var url = "/doctor-titles";
            var data = {
                one_health_msg: {
                    doctor_title: doctor_title
                }
            }
            commonService.sendDataWithPermission('category.doctor_title.add', data, url, 'POST', callback);
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        FindOneByID : FindOneByID,
        UpdateByID :UpdateByID,
        Search : Search,
        DeleteByID  : DeleteByID,
        GetPageCount : GetPageCount,
        Create : Create
    }
});
