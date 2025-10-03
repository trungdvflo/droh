/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('AccountService',function (commonService) {
    var GetAccountByUserID = function (userID,callback,options){
        try{
            var url = "/accounts/user/" + userID;
            commonService.sendDataWithPermission('accounts',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        GetAccountByUserID : GetAccountByUserID
    }
})