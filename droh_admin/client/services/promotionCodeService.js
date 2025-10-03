/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory('PromotionCodeService', function ($sessionStorage,$localStorage,commonService) {
    var GetList = function (callback, options) {
        try {
            var url = "/promotions?"
            var symbol = ""
            if (options) {
                if (options.page) {
                    url += symbol + "page=" + options.page;
                    symbol = "&";
                }

                if (options.search) {
                    url += symbol + "search=" + options.search;
                    symbol = "&";
                }

                if (options.status) {
                    url += symbol + "status=" + options.status;
                    symbol = "&";
                }
            }
            commonService.sendDataWithPermission('manage_promotion.list', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
        }
    }

    var GetOneByID = function (id, callback, options) {
        try {
            var url = "promotions/" + id + "?";
            commonService.sendDataWithPermission('manage_promotion.detail', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
        }

    }

    var GetPageCount = function (callback, options) {
        try {
            var url = "/promotions/page"
            var symbol = ""
            var param = ""
            if (options) {
                if (options.search) {
                    param += symbol + "search=" + options.search;
                    symbol = "&";
                }

                if (options.status) {
                    param += symbol + "status=" + options.status;
                    symbol = "&";
                }
            }

            commonService.sendData(param, url, "GET", callback);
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
        } catch (ex) {
            callback(ex);
        }
    }

    var UpdateByID = function (id, updateInfo, callback, options) {
        try {
            var url = "promotions/" + id + "?";
            var data = {
                one_health_msg: updateInfo
            }
            commonService.sendDataWithPermission('manage_promotion.update', data, url, 'PUT', callback);
        } catch (ex) {
            callback(ex);
        }
    }

    var Create = function (data, callback, options) {
        commonService.sendRequestWithPermission('manage_promotion.add', data, 'promotions', 'POST', callback);
    }

    var ExportExcelByID = function (options) {
        var url = "/promotions/" + options.id + "/export-excel";
        var strParams = "?oh_token=" + $localStorage.token;
        url += strParams;
        return url
    }

    var ExportExcel = function (options) {
        var url = "/promotions/export-excel";
        var strParams = commonService.genParamsURL(options);
        if (strParams > "") {
            strParams += "&oh_token=" + $localStorage.token;
        }else{
            strParams += "?oh_token=" + $localStorage.token;
        }
        url += strParams;
        return url
    }

    return {
        GetList: GetList,
        GetOneByID: GetOneByID,
        GetPageCount: GetPageCount,
        UpdateByID: UpdateByID,
        Create: Create,
        ExportExcelByID: ExportExcelByID,
        ExportExcel : ExportExcel
    }
})