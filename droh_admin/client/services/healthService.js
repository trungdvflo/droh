/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('HealthService',function (commonService) {
    var GetList = function (callback,options){
        try{
            var url = "/healthService?";
            var symbol = "";
            var param = "";
            if(options){
                if(options.page){
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.group){
                    url += symbol + "group=" + options.group;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }

                if(options.warning){
                    url += symbol + "warning=" + options.warning;
                    symbol = "&"
                }

                if(options.source){
                    url += symbol + "source=" + options.source;
                    symbol = "&"
                }

                if(options.categoryType){
                    url += symbol + "categoryType=" + options.categoryType;
                    symbol = "&"
                }

                if (options.show_all){
                    url += symbol + "showAll=" + options.show_all;
                    symbol = "&"
                }

            }
            commonService.sendDataWithPermission('manage_service.health_service.list', {}, url, 'GET', callback);
            //commonService.sendData("",url,"GET",callback);
        }catch (ex){
            callback(ex);
        }
    }

    var Create = function (newService,callback) {
        try{
            var url = "/healthService";
            var data = {
                one_health_msg : newService
            }
            commonService.sendDataWithPermission('manage_service.health_service.add', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback) {
        try{
            var url = "/healthService/" + id + "?";
            //commonService.sendDataWithPermission('manage_service.health_service.list', {}, url, 'GET', callback);
            commonService.sendData("",url,"GET", callback)
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    var UpdateByID = function (id,updateInfo,callback) {
        try{
            var url = "/healthService/" + id + "?";
            var data = {
                one_health_msg : updateInfo
            }
            commonService.sendDataWithPermission('manage_service.health_service.update', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    var GetPageCount = function (callback,options) {
        try{
            var url = "/healthService/page?";
            var symbol = "";
            if(options){
                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.group){
                    url += symbol + "group=" + options.group;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }

                if(options.warning){
                    url += symbol + "warning=" + options.warning;
                    symbol = "&"
                }
                
                if(options.source){
                    url += symbol + "source=" + options.source;
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('manage_service.health_service.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    return {
        GetList : GetList,
        Create : Create,
        FindByID : FindByID,
        UpdateByID : UpdateByID,
        GetPageCount : GetPageCount
    }
})