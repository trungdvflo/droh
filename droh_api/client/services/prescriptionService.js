/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('PrescriptionService',function ($http) {
    var GetAll = function (callback) {
        try{
            var url  = "/prescriptions"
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

    var GetPageCount  =function () {

    }

    var GetDetail = function (id,callback) {
        try{
            var url = "/prescriptions/"+ id;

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

    var StatPrescription= function (options,callback) {
        try{
            var url = "/prescriptions/stat?"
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
    return {
        GetAll : GetAll,
        SearchOption : SearchOption,
        GetPageCount : GetPageCount,
        GetDetail : GetDetail,
        StatPrescription : StatPrescription
    }
})