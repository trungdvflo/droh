/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('RoleService',function ($http) {
    var GetAll = function (callback) {
        try{
            var url  = "/roles"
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
            var url = "/roles/search";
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
    return {
        GetAll : GetAll,
        SearchOption : SearchOption
    }
})