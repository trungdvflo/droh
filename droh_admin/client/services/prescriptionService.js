/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('PrescriptionService',function (commonService) {
    var GetAll = function (callback,options) {
        try{
            var url  = "/prescriptions?"
            var sympol = "";
            if(options){
                if(options.page){
                    url += sympol + "page=" + options.page;
                    sympol ="&";
                }

                if(options.from){
                    url += sympol + "from=" + options.from;
                    sympol ="&";
                }

                if(options.to){
                    url += sympol + "to=" +options.to;
                    sympol ="&";
                }

                if(options.status){
                    url += sympol + "status=" + options.status;
                    sympol ="&";
                }

                if(options.sortFeild){
                    url += sympol + "sortFeild=" + options.sortFeild;
                    sympol ="&";
                }

                if(options.sortType){
                    url += sympol + "sortType=" + options.sortType;
                    sympol ="&";
                }
                
                if (options.search){
                    url += sympol + "search=" + options.search;
                    sympol ="&";
                }
            }
            commonService.sendDataWithPermission('prescription.list', {}, url, 'GET', callback);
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
            commonService.sendDataWithPermission('prescription.list', {}, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }

    }

    var GetPageCount  =function (callback,options) {
        try{
            var url  = "/prescriptions/page"
            /*var sympol = "";
            var param = "";
            if(options){
                if(options.from){
                    param += sympol + "from=" + options.from;
                    sympol ="&";
                }

                if(options.to){
                    param += sympol + "to=" +options.to;
                    sympol ="&";
                }

                if(options.status){
                    param += sympol + "status=" + options.status;
                    sympol ="&";
                }

                if(options.sortFeild){
                    param += sympol + "sortFeild=" + options.sortFeild;
                    sympol ="&";
                }

                if(options.sortType){
                    param += sympol + "sortType=" + options.sortType;
                    sympol ="&";
                }

                if (options.search){
                    param += sympol + "search=" + options.search;
                    sympol ="&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('prescription.list', {}, url, 'GET', callback);
            //commonService.sendData(param,url,"GET",callback)
            /*$http({
                method : "GET",
                url : url
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
            */
        }catch (ex){
            callback(ex);
        }
    }


    var GetDetail = function (id,callback) {
        try{
            var url = "/prescriptions/"+ id;
            commonService.sendDataWithPermission('prescription.detail', {}, url, 'GET', callback);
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
            commonService.sendDataWithPermission('prescription.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var StatRenvenue = function (callback) {
        try{
            var url = "/prescriptions/stat/revenue"
            commonService.sendDataWithPermission('prescription.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetDeliveryInfoByPrescription = function(id,callback){
        try{
            var url = "/deliveryInfo/prescription/" + id;
            commonService.sendData("",url,"GET",callback);
            /*$http({
                url : url,
                method : "GET"
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });*/
        }catch (ex){
            callback(ex);
        }
    }


    var UpdateStatus = function (id,status,callback) {
        try{
            var url = "/prescriptions/"+id+"/webAdmin/updateStatus"
            var data = {
                one_health_msg : {
                    status : status
                }
            }

            commonService.sendDataWithPermission('prescription.list', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        GetAll : GetAll,
        SearchOption : SearchOption,
        GetPageCount : GetPageCount,
        GetDetail : GetDetail,
        StatPrescription : StatPrescription,
        StatRenvenue : StatRenvenue,
        UpdateStatus : UpdateStatus,
        GetDeliveryInfoByPrescription : GetDeliveryInfoByPrescription
    }
})