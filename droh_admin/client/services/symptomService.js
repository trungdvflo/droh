/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('SymptomService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url = "/symptoms?"
            var spilitSymbol = "";
            if(options){
                if(options.page){
                    url += spilitSymbol + "page=" + options.page;
                }
            }
            commonService.sendDataWithPermission('medical_support.symptom.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
    }
})