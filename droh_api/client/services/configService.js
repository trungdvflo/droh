/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('ConfigService',function ($http) {
    var GetConfig = function (callback) {
        try{
            var url = "/config";
            $http({
                method : "GET",
                url : url
            }).then(function success(result) {
                console.log(result);
                callback(null,result);
            },function fail(err) {
                console.log(err);
                callback(err);
            })
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    var UpdateConfig = function (update,callback) {
        try{
            var url = "/config";
            var data = {
                one_health_msg : {
                    config : update
                }
            }

            $http({
                method : "PUT",
                data : data,
                url : url
            }).then(function Success(result) {
                console.log(result);
                callback(null,result);
            },function Fail(err) {
                console.log(err);
                callback(err);
            })

        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    return  {
        GetConfig : GetConfig,
        UpdateConfig : UpdateConfig
    }
})