/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('GroupUserService',function ($http) {
    var GetAll = function (callback,options) {
        try{
            var url  = "/groups?";
            var split_synal = "";
            if(options){
                if(options.page){
                    url += split_synal + "page=" + options.page;
                    split_synal = "&";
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
            $http({
                url : url,
                method : "POST",
                data : data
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

    var FindByID = function (id,callback) {
        try{
            var url = "/groups/" + id;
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
            $http({
                url : url,
                method : "PUT",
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
        SearchOption : SearchOption,
        Create : Create,
        FindByID : FindByID,
        UpdateByID : UpdateByID
    }
})