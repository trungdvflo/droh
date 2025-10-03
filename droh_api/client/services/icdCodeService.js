/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('ICDService',function ($http) {
    var GetAll = function (callback,options) {
        try{
            var url = "/icd?"
            var spilitSymbol = "";
            if(options){
                if(options.page){
                    url += spilitSymbol + "page=" + options.page;
                    spilitSymbol = "&"
                }

                if(options.show_all){
                    url += spilitSymbol + "show_all=" + options.show_all;
                    spilitSymbol = "&"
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

    var FindOneByID =  function (id,callback,options) {
        try{
            var url = "/icd/"+ id;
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

    var UpdateByID = function (id,updateInfo,callback) {
        try{
            var url = "/icd/"+ id;
            var data = {
                one_health_msg : {
                    data : updateInfo
                }
            }

            $http({
                url : url,
                data : data,
                method : "PUT"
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
    
    var Create = function (icd,callback) {
        try{
            var url = "/icd"
            var data = {
                one_health_msg : {
                    data : icd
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

    var DeleteByID = function (id,callback) {
        try {
            var url = "/icd/" + id;
            $http({
                method: "DELETE",
                url: url
            }).then(function Success(res) {
                console.log(res);
                callback(null, res);
            }, function fail(err) {
                console.log(err);
                callback(err);
            });
        } catch (ex) {
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        FindOneByID : FindOneByID,
        UpdateByID : UpdateByID,
        Create : Create,
        DeleteByID : DeleteByID
    }
})