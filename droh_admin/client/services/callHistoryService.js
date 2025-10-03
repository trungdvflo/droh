/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('CallHistoryService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/call-history?";
            var splitSymbol = "";
            if(options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol="&"
                }
            }
            commonService.sendDataWithPermission('callhistory.list',{}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }
    
    var Print = function (condition,callback) {
        var url = "/call-history/print"
        var data = {
            one_health_msg : {
                search : condition
            }
        }
        commonService.sendDataWithPermission('callhistory.print', data, url, 'POST', callback)
    }
    
    var Export = function (condition,callback) {
        var url = "/call-history/export"
        var data = {
            one_health_msg : {
                search : condition
            }
        }
        commonService.sendDataWithPermission('callhistory.export', data, url, 'POST', callback)
    }
    
    var Total = function (callback) {
        var url = "/call-history/count"
        commonService.sendDataWithPermission('chat.total', {}, url, 'GET', callback)
    }

    var FindByID = function (id,callback) {
        var url = "/call-history/"+ id;
        var splitSymbol = "";
        if(options){
            if(options.page){
                url += splitSymbol + url;
                splitSymbol="&"
            }
        }
        commonService.sendDataWithPermission('callhistory.detail',{}, url, 'GET', callback);
    }

    var GetPageCount = function (condition,callback) {
        try{
            var url = "/call-history/page-count";
            var data = {
                one_health_msg : {
                    search : condition
                }
            }
            commonService.sendDataWithPermission('callhistory.pagecount',data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var Search =  function (condition,callback,options) {
        try{
            var url = "/call-history/find?";
            var splitSymbol = "";
            var data = {
                one_health_msg : {
                    search : condition
                }
            }

            if(options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol="&"
                }
            }
            commonService.sendDataWithPermission('callhistory.find',data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var StatCallHistory= function (options,callback) {
        try{
            var url = "/call-history/stat?"
            var splitSymbol = ""
            if(options){
                if(options.type){
                    url += splitSymbol + "type=" + options.type;
                    splitSymbol = "&"
                }

                if(options.day){
                    url += splitSymbol + "day=" + options.day;
                    splitSymbol = "&"
                }

                if(options.month){
                    url += splitSymbol + "month=" + options.month;
                    splitSymbol = "&"
                }

                if(options.year){
                    url += splitSymbol + "year=" + options.year;
                    splitSymbol = "&"
                }
            }
            commonService.sendDataWithPermission('callhistory.stat',{}, url, 'GET', callback);

        }catch (ex){
            callback(ex);
        }
    }

    var GetTop5DoctorHaveManyCall = function (callback,options) {
        try{
            var url = "/call-history/doctor/top?"
            var splitSymbol = ""
            commonService.sendDataWithPermission('call_history.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        FindByID : FindByID,
        GetPageCount : GetPageCount,
        Search : Search,
        StatCallHistory : StatCallHistory,
        GetTop5DoctorHaveManyCall : GetTop5DoctorHaveManyCall,
        Print: Print,
        Export: Export,
        Total: Total
    }
})