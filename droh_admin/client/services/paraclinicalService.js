/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('ParaclinicalService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/paraclinical?"
            var spilitSymbol = "";
            if(options){
                if(options.page){
                    url += spilitSymbol + "page=" + options.page;
                }
            }
            commonService.sendDataWithPermission('paraclinical.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetDetail = function (id,callback) {
        try{
            var url = "/paraclinical/"+ id;
            commonService.sendDataWithPermission('paraclinical.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var StatRevenue = function (callback) {
        try{
            var url = "/paraclinical/stat/revenue";
            commonService.sendDataWithPermission('paraclinical.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetImage = function (url,callback) {
        try{
            commonService.sendDataWithPermission('/paraclinical/pac/result/url/:id', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetReport = function (url,callback) {
        try{
            commonService.sendDataWithPermission('/pac/result/report/:id', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var GetListAndCount = function (callback,options) {
        var url  = "/paraclinical/get-list-and-count"
        commonService.sendDataWithPermission('paraclinical.get-list-and-count', options, url, 'POST', callback)
    }
    
    var GetListAndPrint = function (callback,options) {
        var url  = "/paraclinical/get-list-and-print"
        commonService.sendDataWithPermission('paraclinical.get-list-and-print', options, url, 'POST', callback)
    }

    var GetListAndExportExcel = function (callback,options) {
        var url  = "/paraclinical/export-excel"
        commonService.sendDataWithPermission('paraclinical.export-excel', options, url, 'POST', callback)
    }
    
    return {
        GetAll : GetAll,
        GetDetail : GetDetail,
        StatRevenue : StatRevenue,
        GetImage : GetImage,
        GetReport : GetReport,
        GetListAndCount : GetListAndCount,
        GetListAndPrint : GetListAndPrint,
        GetListAndExportExcel : GetListAndExportExcel
    }
})
