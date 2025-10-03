/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory('OrderService', function (commonService) {
    var GetList = function (callback, options) {
        try {
            var url = "/order?";
            var symbol = "";
            if (options) {
                if (options.status) {
                    switch(options.status){
                        case 'wait_regis':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break
                        case 'registed':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break;
                        case 'staff_called':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break;
                        default: 
                            url += symbol + "status=" + options.status;
                            symbol = "&"
                    }  
                }

                if (options.page) {
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if (options.user) {
                    url += symbol + "user=" + options.user;
                    symbol = "&"
                }

                if (options.service) {
                    url += symbol + "service=" + options.service;
                    symbol = "&"
                }

                if (options.from) {
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if (options.to) {
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if (options.code) {
                    url += symbol + "code=" + options.code;
                    symbol = "&"
                }

                if (options.search) {
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }

                if (options.phone){
                    url += symbol + "phone=" + options.phone;
                    symbol = "&"
                }

                if (options.patient_code){
                    url += symbol + "patient_code=" + options.patient_code;
                    symbol = "&"
                }

                if(options.serial_code){
                    url += symbol + "serial_code=" + options.serial_code;
                    symbol = "&"
                }

                if(options.category_type){
                    url += symbol + "category_type=" + options.category_type;
                    symbol = "&"
                }

                if (options.source){
                    url += symbol + "source=" + options.source;
                    symbol = "&"
                }

                if (options.drkhoa_code){
                    url += symbol + "drkhoa_code=" + options.drkhoa_code;
                    symbol = "&"
                }


            }
            commonService.sendDataWithPermission('manage_service.order_service.list', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
        }
    }

    var GetDetail = function (id, callback, options) {
        try {
            var url = "/order/" + id;
            var symbol = "";
            commonService.sendDataWithPermission('manage_service.order_service.detail', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
        }
    }

    var UpdateStatus = function (id, status, callback) {
        try {
            var url = "/order/" + id + "/status";
            var data = {
                one_health_msg: {
                    status: status
                }
            }
            commonService.sendDataWithPermission('manage_service.order_service.update', data, url, 'PUT', callback);
        } catch (ex) {
            callback(ex);
            console.log(ex);
        }
    }

    var GetPageCount = function (callback, options) {
        try {
            var url = "/order/page?";
            var symbol = "";
            if (options) {
                if (options.status) {
                    switch(options.status){
                        case 'wait_regis':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break
                        case 'registed':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break;
                        case 'staff_called':
                            url += symbol + "order_status=" + options.status;
                            symbol = "&"
                            break;
                        default: 
                            url += symbol + "status=" + options.status;
                            symbol = "&"
                    }  
                }

                if (options.page) {
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if (options.user) {
                    url += symbol + "user=" + options.user;
                    symbol = "&"
                }

                if (options.service) {
                    url += symbol + "service=" + options.service;
                    symbol = "&"
                }

                if (options.from) {
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if (options.to) {
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if (options.code) {
                    url += symbol + "code=" + options.code;
                    symbol = "&"
                }

                if (options.search) {
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }

                if (options.search) {
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }

                if (options.phone){
                    url += symbol + "phone=" + options.phone;
                    symbol = "&"
                }

                if (options.patient_code){
                    url += symbol + "patient_code=" + options.patient_code;
                    symbol = "&"
                }

                if(options.serial_code){
                    url += symbol + "serial_code=" + options.serial_code;
                    symbol = "&"
                }

                if(options.category_type){
                    url += symbol + "category_type=" + options.category_type;
                    symbol = "&"
                }

            }
            commonService.sendDataWithPermission('manage_service.order_service.list', {}, url, 'GET', callback);
        } catch (ex) {

        }

    }

    var CreateAgain = function (id, callback) {
        try {
            var url = "/order/" + id;
            var data = {
                one_health_msg: {}
            };
            url = commonService.PREFIX_SERVER_URL + url
            commonService.sendDataWithPermission('manage_service.order_service.patch', data, url, 'PATCH', callback);
        } catch (ex) {
            callback(ex);
            console.log(ex);
        }
    }

    return {
        GetList: GetList,
        GetDetail: GetDetail,
        UpdateStatus: UpdateStatus,
        GetPageCount: GetPageCount,
        CreateAgain: CreateAgain
    }
})