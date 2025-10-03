/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('ICDService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/icd?"
            var spilitSymbol = "";
            if(options){
                if(options.page){
                    url += spilitSymbol + "page=" + options.page;
                    spilitSymbol = "&"
                }

                if(options.show_all){
                    url += spilitSymbol + "show_all=" + options.show_all;
                    spilitSymbol = "&"
                }
            }
            commonService.sendDataWithPermission('medical_support.icd_code.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindOneByID =  function (id,callback,options) {
        try{
            var url = "/icd/"+ id;
            commonService.sendDataWithPermission('medical_support.icd_code.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var UpdateByID = function (id,updateInfo,callback) {
        try{
            var url = "/icd/"+ id;
            var data = {
                one_health_msg : {
                    data : updateInfo
                }
            }
            commonService.sendDataWithPermission('medical_support.icd_code.update', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var Create = function (icd,callback) {
        try{
            var url = "/icd"
            var data = {
                one_health_msg : {
                    data : icd
                }
            }
            commonService.sendDataWithPermission('medical_support.icd_code.add', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var DeleteByID = function (id,callback) {
        try {
            var url = "/icd/" + id;
            commonService.sendDataWithPermission('medical_support.icd_code.remove', {}, url, 'DELETE', callback);
        } catch (ex) {
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        FindOneByID : FindOneByID,
        UpdateByID : UpdateByID,
        Create : Create,
        DeleteByID : DeleteByID
    }
})