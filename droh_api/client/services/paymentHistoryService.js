/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('PaymentHistoryService',function ($http) {
    var TotalCashIn = function (type,callback,options) {
        try{
            var url  = "/payment-his/cash-in/total?"
            var splitSymbol = "";
            if(type){
                url += splitSymbol + "type=" + type;
                splitSymbol = "&"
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

    var CashInStat = function (callback) {
        try{
            var url  = "/payment-his/cash-in/stat?"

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


    var CashInStatMonthsInYear = function (year,callback) {
        if(!year  ){
            callback("Year is null");
            return;
        }

        var url  = "/payment-his/cash-in/stat/inYear?year=" + year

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
    }
    return {
        TotalCashIn : TotalCashIn,
        CashInStat : CashInStat,
        CashInStatMonthsInYear : CashInStatMonthsInYear
    }
})