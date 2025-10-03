/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('GroupHealthService',function (commonService) {
    var GetList = function (callback,options){
        try{
            var url = "/groupHealthService";
            //commonService.sendDataWithPermission('manage_service.health_service.list', {}, url, 'GET', callback);
            commonService.sendData("",url,"GET",callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        GetList : GetList
    }
})