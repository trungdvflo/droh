/**
 * Created by Admin on 5/31/2017.
 */
const REPORT_ACCOUNT_BALANCE_LIST = "/report/user/list";
const REPORT_ACCOUNT_BALANCE_PAGE = "/report/user/page";
angular.module("myApp").factory('BalanceAccountService', function ($http) {
    let GetList = function (option) {
        return $http({
                url: REPORT_ACCOUNT_BALANCE_LIST,
                method: "GET",
                params: option
            });
    }

    let GetPageCount = function (option){
        // return new Promise( function (resolve, reject) {
        //     let test = {"error":null,"result":"true","one_health_msg":{"total":3524,"pages":141,"page_size":25}};
        //     resolve({data:test});
        // });
        return $http({
                url: REPORT_ACCOUNT_BALANCE_PAGE,
                method: "GET",
                params: option
            });
    }

    return { GetList, GetPageCount}
})