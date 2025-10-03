/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('CompanyInfoService',function ($http) {
    var GetCompany = function (callback) {
        try{
            var url = "/company";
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

    var UpdateCompany = function (update,callback) {
        try{
            var url = "/company";
            var data = {
                one_health_msg : {
                    company_info : update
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
        GetCompany : GetCompany,
        UpdateCompany : UpdateCompany
    }
})