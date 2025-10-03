/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory('SpecialityService',function ($http) {
    var GetAll = function (callback,options) {
        var url = "/specialities?"
        var splitSymbol = ""
        if(options){
            if(options.page){
                url += splitSymbol + 'page='+options.page;
                splitSymbol = "&";
            }
        }
        $http({
            method : "GET",
            url : url,
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });

    }

    var FindByID  = function (id,callback) {
        $http({
            method : "GET",
            url : "/specialities/"+ id,
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var UpdateByID = function (id,speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }

        $http({
            method : "PUT",
            url : "/specialities/"+ id,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var Create = function(speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }

        $http({
            method : "POST",
            url : "/specialities",
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var DeleteByID = function (id,callback) {
        $http({
            method : "DELETE",
            url : "/specialities/"+id
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var FindByName =  function (search,callback,options) {
        var url = "/specialities/find?";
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
        $http({
            method : "POST",
            url : url,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var GetPageCountByOption  = function(condition,callback) {
        try{
            var data = {
                one_health_msg : {
                    search : condition
                }
            }
            $http({
                method : "POST",
                url : "/specialities/page-count",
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