/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory('DrugstoreService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url  = "/drugstore"
            var strParam = commonService.genParamsURL(options);
            url += strParam
            commonService.sendDataWithPermission('drugstore.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetPageCount  =function (callback,options) {
        try{
            var url  = "/drugstore/page"

            var strParam = commonService.genParamsURL(options);
            url += strParam
            
            commonService.sendDataWithPermission('drugstore.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetDetail = function (id,callback) {
        try{
            var url = "/drugstore/"+ id;
            commonService.sendDataWithPermission('drugstore.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var Create = function (drugstore,callback) {
        try {
            var url = "/drugstore";
            var data = {
                one_health_msg: {
                    drugstore: drugstore
                }
            }
            commonService.sendDataWithPermission('drugstore.add', data, url, 'POST', callback);
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    }

    var UpdateByID = function (id,drugstore,callback) {
        try{
            var url = "/drugstore/" + id;
            var data = {
                one_health_msg : {
                    drugstore: drugstore
                }
            }
            commonService.sendDataWithPermission('drugstore.update', data, url, 'PUT', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        GetPageCount : GetPageCount,
        GetDetail : GetDetail,
        Create : Create,
        UpdateByID : UpdateByID
    }
})