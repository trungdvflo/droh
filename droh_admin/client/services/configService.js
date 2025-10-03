/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('ConfigService',function (commonService) {
    var GetConfig = function (callback) {
        try{
            var url = "/config";
            commonService.sendDataWithPermission('config.list',{}, url, 'GET', callback);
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
            commonService.sendDataWithPermission('config.update',data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    var GetMoneyPerCredit = function (callback) {
        try{
            var url = "/config/MoneyPerCredit";
            commonService.sendDataWithPermission('config.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    return  {
        GetConfig : GetConfig,
        UpdateConfig : UpdateConfig,
        GetMoneyPerCredit : GetMoneyPerCredit
    }
})