/**
 * Created by Admin on 6/6/2017.
 */
/**
 * Created by Admin on 5/15/2017.
 */

angular.module("myApp").controller("PatientDetailController", function ($scope, $localStorage, $http, $location, $cookies, $routeParams, AccountService, commonService, PaymentHistoryService, UserService, $mdDialog, constant, $q) {
    $scope.id = $routeParams.id;
    $scope.user = $cookies.get("user")
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages = [];
    $scope.firstTime = true;
    $scope.limit = constant.perpage;
    $scope.totalInvoice = 0;
    $scope.point = 0;
    $scope.balance = 0;
    $scope.totalCredit = 0;
    $scope.format_datetime = constant.FORMAT_DATE_TIME;

    $scope.permissions = commonService.getPermission() || [];
    const GET_INVOICE_BY_USER_ID = '/invoices/users/:userId';
    const GET_BLANCE_POINT_BY_USER_ID = '/accounts/user/balance-point/:userId';
    const DETAIL_INVOICE = "/invoices/:id";
    console.log(' commonService.PREFIX_URL;', commonService.PREFIX_SERVER_URL)
    var API_GET_HIST_POINT = commonService.PREFIX_SERVER_URL + '/api/pointAccount/history/';
    // default value
    $scope.accountBalance = 0;

    /* ---------------------------------- INIT ---------------------------------- */
    Init();

    $scope.showInfo = function () {
        $scope.pages = [];
        $scope.tabHisPoint = false;
    }

    $scope.showHistory = function () {
        $scope.Search(null,1);
    }

    $scope.Search = async function (evt, page, exportType = "") {
        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();
        let params = { };
        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limit;

        if (dateFrom && dateFrom != ""){
            params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }

        if (dateTo && dateTo != ""){
            params.to = new Date( moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();
        }

        if (moment(params.from).isValid() && moment(params.to).isValid() && ( new Date(params.from).getTime() > new Date(params.to) ) ) {
           return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Ngày bắt đầu phải nhỏ hơn ngày kết thúc.').ariaLabel('Cảnh báo').ok('Đóng'));
        }

        if (exportType) {
            params.username = $scope.patient && $scope.patient.username ? $scope.patient.username : "";
            params.name = $scope.patient ? ($scope.patient.last_name ? $scope.patient.last_name + " " : "" ) + ($scope.patient.last_name ? $scope.patient.first_name : "" ) : "";
            params.template = "INVOICE_BY_USER";
            params.export = true;
            let urlExport = await $scope.Export(GET_INVOICE_BY_USER_ID.replace(":userId",$scope.id), params, exportType);
            return window.open(urlExport);
        }

        $q.all([
            getBlancePointByUser(),
            getInvoiceByUser(params)
        ]).then(function (result) {
            if (result && result.length !== 0) {
                let userInfo = result[0];
                let invoiceInfo = result[1];

                if (invoiceInfo && invoiceInfo.count) { CallPage(invoiceInfo.count, $scope.limit); }
                
                $scope.point = userInfo ? userInfo.point : 0;
                $scope.balance = userInfo ? userInfo.balance : 0;
                $scope.totalCredit = invoiceInfo && invoiceInfo.totalCredit ?  invoiceInfo.totalCredit : 0;
                $scope.totalInvoice = invoiceInfo && invoiceInfo.count ?  invoiceInfo.count : 0;
                $scope.list = invoiceInfo && invoiceInfo.list ? invoiceInfo.list : [];
                $scope.listRefund = invoiceInfo && invoiceInfo.listRefund && invoiceInfo.listRefund.length !== 0 ? invoiceInfo.listRefund : [];
                $scope.listCodeRefund = invoiceInfo && invoiceInfo.listCodeRefund && invoiceInfo.listCodeRefund.length !== 0 ? invoiceInfo.listCodeRefund : [];
            }
        }).catch(error=>{
            console.log(error);
            $mdDialog.show ($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu tài khoản.').ariaLabel('Cảnh báo').ok('Đóng'));
        })
    }

    $scope.Detail = function (_id) {
        $mdDialog.show({
            templateUrl: "client/views/manage_report/popup_detail_invoice.html",
            locals: {
                id: _id,
            },
            controller: function (scope, locals) {
                Init();

                scope.close = function () {
                    $mdDialog.hide();
                }

                function Init() {
                    Detail(locals.id);
                }
                function Detail(id) {
                    $http({
                      url: DETAIL_INVOICE.replace(":id", id)
                    })
                      .then(success => {
                        scope.invoice = commonService.Success(success);
                      })
                      .catch(msg => {
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(msg).ariaLabel('Cảnh báo').ok('Đóng'));
                      });
                  }
            }
            
        })
    }

    $scope.SubmitDate = function () {
        var options = {
            page: 1
        }
        //Reset value
        $scope.pages = [];
        $scope.statPayment = null;
        $scope.total_page = 0;
        $scope.current_page = 1;

        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();



        // var dateFrom = "2017-07-01T00:00:00.000Z";
        // var dateTo = "2017-07-02T00:00:00.000Z";
        // var date_start = $("#date_start").val();
        // var date_end = $("#date_end").val();
        // if (date_start.val() > "") {
        //     var strDateStart = date_start.val();
        //     dateFrom = new Date(strDateStart);
        // }

        // if (date_end.val() > "") {
        //     var strDateEnd = date_end.val();
        //     dateTo = new Date(strDateEnd);
        // }

        if (!dateFrom || !dateTo) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Ngày bắt đầu và ngày kết thúc không đúng.').ariaLabel('Cảnh báo').ok('Đóng'));
            return false;
        }

        dateFrom = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        dateTo = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();

        // PaymentHistoryService.GetPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
        //     if (err || !result.data || !result.data.result || result.data.result == "false") {
        //         $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu tài khoản.').ariaLabel('Cảnh báo').ok('Đóng'));
        //         if (err) { console.log(err); }
        //         return false;
        //     }

        //     if (result.data.one_health_msg) {
        //         $scope.payments = result.data.one_health_msg;
        //     }
        // }, options)

        // PaymentHistoryService.TotalPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
        //     if (err || !result.data || !result.data.result || result.data.result == "false") {
        //         $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu tài khoản.').ariaLabel('Cảnh báo').ok('Đóng'));
        //         if (err) {
        //             console.log(err);
        //         }
        //         return;
        //     }

        //     if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
        //         $scope.statPayment = result.data.one_health_msg[0];
        //     }
        // })
        // Load Page Count
        // PaymentHistoryService.CountPageByUserIDAndDateRange($scope.id, dateFrom, dateTo, function (err, result) {
        //     if (err || !result.data || !result.data.result || result.data.result == "false") {
        //         $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu trang.').ariaLabel('Cảnh báo').ok('Đóng'));
        //         if (err) { console.log(err); }
        //         return;
        //     }

        //     if (result.data.one_health_msg) {
        //         $scope.total_page = result.data.one_health_msg.pages
        //         var pages = [];
        //         for (var i = 1; i <= result.data.one_health_msg.pages; i++) {
        //             pages.push(i);  
        //         }
        //         $scope.pages = pages
        //         console.log($scope.pages);
        //     }
        // })
    };

    $scope.changeTabHisPoint = function () {
        getHistoryPoint($scope.id)
    }
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;

        if ($scope.tabHisPoint) {
            return getHistoryPoint($scope.id, $scope.headers, $scope.current_page)
        }
        var options = {
            page: $scope.current_page
        }
        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo = "2017-07-02T00:00:00.000Z";
        var date_start = $("#date_start");
        var date_end = $("#date_end");
        if (date_start.val() > "") {
            var strDateStart = date_start.val();
            dateFrom = new Date(strDateStart);
        }

        if (date_end.val() > "") {
            var strDateEnd = date_end.val();
            dateTo = new Date(strDateEnd);
        }

        if (!dateFrom || !dateTo) {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            if (err) {
                console.log(err);
            }
            return;
        }

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg) {
                $scope.payments = result.data.one_health_msg;
            }
        }, options)

    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.Export = function (url, params, exportType) {
        return new Promise((resolve) => {
            params.export = exportType;
            if (Array.isArray(params.invoiceType)) {
                params.invoiceType = JSON.stringify(params.invoiceType);
            }
            let exportURL = url + "?";
            let symbol = "";
            for (let key in params) {
                exportURL += symbol + key + "=" + params[key];
                symbol = "&";
            }
            return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
        })

    }

    $scope.showRefundContent = function (type) {
        var text;
        switch (type) {
            case 'prescription': {
                text = 'Toa thuốc';
                break;
            }
            case 'paraclinical': {
                text = 'Cận lâm sàng';
                break;
            }
            case 'service': {
                text = 'đăng kí dịch vụ';
                break;
            }
            case 'call_his': {
                text = 'Gọi điện cho bác sĩ';
                break;
            }
            case 'chat': {
                text = 'Chat với bác sĩ';
                break;
            }
            case 'appointment': {
                text = 'Đặt khám tại nhà';
                break;
            }
            case 'refund_prescription': {
                text = 'Toa thuốc';
                break;
            }
            case 'refund_appointment': {
                text = 'Đặt khám tại nhà';
                break;
            }
            case 'refund_paraclinical': {
                text = 'Cận lâm sàng';
                break;
            }
            case 'refund_service': {
                text = 'Đăng kí dịch vụ';
                break;
            }
            case 'napas': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'one_pay': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'top-up': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'oh_card': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'promotion': {
                text = 'khuyến mãi';
                break;
            }

            case 'gym': {
                text = 'Dịch vụ Dr.fitness';
                break;
            }

            case 'royal_tea': {
                text = 'Dịch vụ trà sữa';
                break;
            }
            default: {
                text = '';
                break
            }

        };
        return text
    };

    //plus point 
    $scope.topUpPoint = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/user_management/patient/_modalPlusPoint.html',
            locals: {
                userId: $scope.id
            },
            controller: function ($scope, locals,
                $localStorage, $http, commonService) {
                $scope.pointTypes = []
                $scope.close = function () {
                    $mdDialog.hide()
                };

                var LIST_POINT_TYPE = "/api/pointAccount/types"
                $scope.init = function () {
                    $http({
                        url: commonService.PREFIX_SERVER_URL + LIST_POINT_TYPE,
                        method: 'GET',
                    }).then(success => {
                        if (success.data.result && success.data.result == 'true') {
                            $scope.pointTypes = success.data.one_health_msg;
                            $scope.selPointType = 'gym';
                        }
                    })
                }

                var API_BALANCE_POINT = commonService.PREFIX_SERVER_URL + '/api/pointAccount/balance/'
                $scope.changePoint = function (point) {
                    console.log('poitn', point)
                    if (!point || (point && point.toString().indexOf('-') > -1))
                        return $scope.point = 0
                }

                $scope.save = function () {
                    // alert($scope.selPointType)
                    $http({
                        method: 'PUT',
                        url: API_BALANCE_POINT + locals.userId,
                        headers: {
                            oh_token: $localStorage.token
                        },
                        data: {
                            'one_health_msg': {
                                point: $scope.point,
                                type: $scope.selPointType || 'promotion',
                            }
                        }
                    }).then(function (success) {
                        console.log("add point", success);
                        $scope.close()
                    })

                }
            }
        });
        mdModal.finally(function () {
            $scope.changeTabHisPoint()
        })
    };

    function Init() {
        $scope.headers = { 'oh_token': $localStorage.token, sort: { 'created_time': -1 }, limit: 50 };
        $scope.pages = [];

        UserService.FindUserByID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu khách hàng.').ariaLabel('Cảnh báo').ok('Đóng'));
                if (err) { console.log(err); }
                return false;
            }

            if (result.data.one_health_msg.length == 0) {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Không tìm thấy thông tin khách hàng.').ariaLabel('Cảnh báo').ok('Đóng'));
                console.log(result);
                return false
            }

            $scope.patient = result.data.one_health_msg[0];
        })
    };

    function getHistoryPoint(userId, headers = {}, page) {
        $scope.pages = [];
        $scope.hisPointAcc = {};
        $scope.tabHisPoint = true;
        if (page)
            headers['page'] = page

        headers["content-type"] = "application/json"
        $http({
            method: 'GET',
            url: API_GET_HIST_POINT + userId,
            hearders: headers
        }).then(function (success) {
            console.log('data point ', success)
            if (success.data && success.data.one_health_msg) {
                $scope.hisPointAcc = success.data.one_health_msg;
                $scope.pointBalance = $scope.hisPointAcc.balance;
                var page = Math.ceil(success.data.one_health_msg.totals / 20);
                var i = 1
                while (i <= page) {
                    $scope.pages.push(i);
                    i++
                };
                $scope.total_page = $scope.pages.length;
            }
        })
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }

    function getBlancePointByUser() {
        return $http({
            url: GET_BLANCE_POINT_BY_USER_ID.replace(":userId",$scope.id),
            method: "GET",
            // params: params
        }).then(success => {
            let data = commonService.Success(success);
            return data;
        }).catch(err =>{
             $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(err).ariaLabel('Cảnh báo').ok('Đóng'));
        });
    }

    function getInvoiceByUser(params) {
        return $http({
            url: GET_INVOICE_BY_USER_ID.replace(":userId",$scope.id),
            method: "GET",
            params: params
        }).then(success => {
            let data = commonService.Success(success);
            return data;
        }).catch(err =>{
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(err).ariaLabel('Cảnh báo').ok('Đóng'));
        });
    }

})