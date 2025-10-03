/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").factory('NewService', function($http) {
    var Create = function (newObj,callback) {
        try{
            var data = {
                one_health_msg : newObj
            }

            $http({
                method : "POST",
                url : "/news",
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

    var FindByID = function(id,callback){
        try{
            $http({
                method : "GET",
                url : "/news/"+ id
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

    var GetList = function(callback,options){
        var url = "/news?"
        var symbol ="";
        if(options){
            if(options.pages){
                url += symbol + "page=" + options.page;
                symbol = "&";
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

    var UpdateByID = function(id,updateInfo,callback,options){
        var url = "/news/" + id;
        var symbol ="";
        var data = {
            one_health_msg : updateInfo
        }
        try{
            $http({
                method : "PUT",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch(ex){
            console.log(err);
            callback(err);
        }
    }

    var GetPageCountByOption = function(callback,options){
        
    }

    return {
       GetList : GetList,
       Create : Create,
       UpdateByID : UpdateByID,
       FindByID : FindByID
    }
})