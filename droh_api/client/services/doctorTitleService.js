/**
 * Created by Admin on 5/30/2017.
 */
angular.module("myApp").factory ('DoctorTitleService',function ($http) {
    var GetAll = function (callback,options) {
        try{
            var url = "/doctor-titles?";
            var splitSymbol = ""
            if(options){
                if(options.page){
                    url += splitSymbol + "page="+ options.page;
                    splitSymbol = "&";
                }
            }

            $http({
                method: "GET",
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

    var FindOneByID = function (id,callback) {
        try{
            var url = "/doctor-titles/" + id;
            $http({
                method: "GET",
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

    var UpdateByID = function (id,doctor_title,callback) {
        try{
            var url = "/doctor-titles/" + id;
            var data = {
                one_health_msg : {
                    doctor_title : doctor_title
                }
            }
            $http({
                method: "PUT",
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

    var Search = function (search,callback,options) {
        try{
            var url = "/doctor-titles/find?";
            var splitSymbol = "";
            var data = {
                one_health_msg : {
                    search : search
                }
            }
            if (options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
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

    var DeleteByID = function (id,callback) {
        try{
            var url = "/doctor-titles/" + id;
            $http({
                method: "DELETE",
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

    var GetPageCount = function (condition,callback) {
        try{
            var url = "/doctor-titles/page-count";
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

    var Create = function (doctor_title,callback) {
        try {
            var url = "/doctor-titles";
            var data = {
                one_health_msg: {
                    doctor_title: doctor_title
                }
            }
            $http({
                method: "POST",
                url: url,
                data: data
            }).then(function Success(res) {
                console.log(res);
                callback(null, res);
            }, function fail(err) {
                console.log(err);
                callback(err);
            });
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        FindOneByID : FindOneByID,
        UpdateByID :UpdateByID,
        Search : Search,
        DeleteByID  : DeleteByID,
        GetPageCount : GetPageCount,
        Create : Create
    }
});
