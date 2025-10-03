/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('SymptomService',function ($http) {
    var GetAll = function (callback,options) {
        try{
            var url = "/symptoms?"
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

    return {
        GetAll : GetAll,
    }
})