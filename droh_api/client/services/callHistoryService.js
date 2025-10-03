/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('CallHistoryService',function ($http) {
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

            $http({
                method : "GET",
                url : url
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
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

        $http({
            method : "GET",
            url : url
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var GetPageCount = function (condition,callback) {
        try{
            var url = "/call-history/page-count";
            var data = {
                one_health_msg : {
                    search : condition
                }
            }
            $http({
                method: "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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
            $http({
                method: "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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

            $http({
                url : url,
                method : "GET"
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });

        }catch (ex){
            callback(ex);
        }
    }

    var GetTop5DoctorHaveManyCall = function (callback,options) {
        try{
            var url = "/call-history/doctor/top?"
            var splitSymbol = ""

            $http({
                url : url,
                method : "GET"
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });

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
        GetTop5DoctorHaveManyCall : GetTop5DoctorHaveManyCall
    }
})