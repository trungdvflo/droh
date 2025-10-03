/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory('ChatHistoryService', function (commonService) {
    var GetAll = function (callback, options) {
        var url = "/chat"
        commonService.sendDataWithPermission('chat.list', options, url, 'POST', callback)
    }

    var Print = function (callback, options) {
        var url = "/chat/printing"
        commonService.sendDataWithPermission('chat.printing', options, url, 'POST', callback)
    }

    var Export = function (callback, options) {
        var url = "/chat/export"
        commonService.sendDataWithPermission('chat.export', options, url, 'POST', callback)
    }

    var Total = function (callback, options) {
        var url = "/chat/count";
       
        commonService.sendDataWithPermission('chat.total', options, url, 'GET', callback)
    }

    var FindByID = function (id, callback) {
        var url = "/chat/" + id;
        var splitSymbol = "";
        if (options) {
            if (options.page) {
                url += splitSymbol + url;
                splitSymbol = "&"
            }
        }
        commonService.sendDataWithPermission('chat.detail', {}, url, 'GET', callback);
    }

    var GetPageCount = function (condition, callback) {
        try {
            var url = "/chat/page-count";
            var data = {
                one_health_msg: {
                    search: condition
                }
            }
            commonService.sendDataWithPermission('chat.pagecount', data, url, 'POST', callback);
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    }

    var Search = function (condition, callback, options) {
        try {
            var url = "/chat/find?";
            var splitSymbol = "";
            var data = {
                one_health_msg: {
                    search: condition
                }
            }

            if (options) {
                if (options.page) {
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }
            commonService.sendDataWithPermission('chat.find', data, url, 'POST', callback);
        } catch (ex) {
            console.log(ex);
            callback(ex);
        }
    }

    return {
        GetAll: GetAll,
        FindByID: FindByID,
        GetPageCount: GetPageCount,
        Search: Search,
        Print: Print,
        Export: Export,
        Total: Total
    }
})