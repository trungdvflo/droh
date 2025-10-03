/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('ParaclinicalService',function ($http) {
    var GetAll = function (callback,options) {
        try{
            var url = "/paraclinical?"
            var spilitSymbol = "";
            if(options){
                if(options.page){
                    url += spilitSymbol + "page=" + options.page;
                }
            }
            $http({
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

    var GetDetail = function (id,callback) {
        try{
            var url = "/paraclinicals/"+ id;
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

    return {
        GetAll : GetAll,
        GetDetail : GetDetail
    }
})
