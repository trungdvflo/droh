angular.module("myApp").controller("BalanceReportController", function ($scope, $timeout, $sessionStorage, $localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, BalanceAccountService, commonService) {
    var format = "DD/MM/YYYY";
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    var INVOICE_LIST = "/invoices/list";
    var DETAIL_INVOICE = "/invoices/:id";
    var REFUND_INVOICE = "/invoices/refund/:id";
    $scope.types = [
        {
            value: "Tất cả",
            key: "all"
        },
        {
            value: "Toa thuốc",
            key: "prescription"
        },
        {
            value: "Cận lâm sàn",
            key: "paraclinical"
        },
        {
            value: "Dịch vụ",
            key: "service"
        },
        {
            value: "Gói khám",
            key: "examination"
        },
        {
            value: "Cuộc gọi",
            key: "call_his"
        },
        {
            value: "Chat",
            key: "chat"
        },
        {
            value: "Đặt khám tại nhà",
            key: "appointment"
        },
        {
            value: "Napas",
            key: "napas"
        },
        {
            value: "Nạp card điện thoại",
            key: "one_pay"
        },
        {
            value: "Nạp topup",
            key: "topup"
        },
        {
            value: "Nạp card OH",
            key: "oh_card"
        },
        {
            value: "Nạp ATM",
            key: "epay_bank"
        },
        {
            value: "Visa/Master",
            key: "nganluong"
        },
        {
            value: "Quỷ từ thiện",
            key: "oh_foundation"
        },
        {
            value: "Li xì",
            key: "lixi"
        },
        {
            value: "Đăt khám bệnh viện",
            key: "schedule_appointment"
        },
        {
            value: "Thu hồi điểm",
            key: "debit"
        },
        {
            value: "OnePay ATM",
            key: "onepay_atm"
        },
        {
            value: "OnePayVisa",
            key: "onepay_visa"
        },
        {
            value: "Thu hộ ngoại trú",
            key: "his_thuho_ngoaitru"
        },
        {
            value: "Tạm ứng nội trú",
            key: "his_tamung_noitru"
        },
        {
            value: "Hoàn tiền từ his",
            key: "refund_from_his"
        }
    ]
    $scope.cashtypes = [
        {
            value: "Tất cả",
            key: "all"
        },
        {
            value: 'Thanh toán',
            key: 'payment'
        },
        {
            value: 'Hoàn tiền',
            key: 'refund'
        }
    ]
    $scope.payments = [
        {
            value: 'Tất cả',
            key: 'all'
        },
        {
            value: 'Trả bằng credit',
            key: 'prepay'
        },
        {
            value: 'Trả bằng tiền mặt',
            key: 'postpaid'
        }
    ]

    $scope.invoicePayment = [
        "prescription",
        "paraclinical",
        "service",
        "promotion",
        "call_his",
        "chat",
        "appointment",
        "napas",
        "oh_foundation",
        "schedule_appointment",
        "debit",
        "onepay_visa",
        "onepay_atm",
        'his_thuho_ngoaitru',
        'his_tamung_noitru'
    ]

    $scope.invoiceRefund = [
        "refund_prescription",
        "refund_appointment",
        "refund_paraclinical",
        "refund_service",
        "refund_other",
        "refund_schedule_appointment",
        'refund_from_his'
    ]

    $scope.invoiceCashIn = [
        "one_pay",
        "top-up",
        "oh_card",
        "epay_bank",
        "nganluong",
        "onepay_visa",
        "onepay_atm"
    ]

    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.typeSearchText = "keyword";
    $scope.pages = []
    $scope.currentLoadTime = (new Date).getTime();
    var options = {
        "page": 1
    }

    var Init = function () {
        BalanceAccountService.GetList(options)
        .then((result, err) => {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            var data = commonService.Success(result);
            //console.log("data == ", JSON.stringify(data));
            $scope.list = data.list;
            $scope.report = data.report;
            
            $scope.list.forEach(item =>{
                if ($scope.invoicePayment.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'payment'
                if ($scope.invoiceRefund.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'refund'
                if ($scope.invoiceCashIn.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'cash-in'
            })
        });

        BalanceAccountService.GetPageCount(options)
        .then((result, err) => {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.pages) {
                $scope.total_page = result.data.one_health_msg.pages
                var pages = [];
                for (var i = 1; i <= result.data.one_health_msg.pages; i++) {
                    pages.push(i);
                }

                $scope.pages = pages
            }
        });
    }


    function Search(exportType) {
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages = []
        options = {
            "page": 1
        }

        // var dateFrom = angular.element("#dateFrom").val();
        // var dateTo   = angular.element("#dateTo").val();

        if ($scope.dateFrom) {
           options.from = $scope.dateFrom;
        }

        if ($scope.dateTo) {
            options.to = $scope.dateTo;
        }

        var option = $scope.selectedCate;
        if (option == 'all') {
            options['report_type'] = 'all'
        } else if (option == 'payment') {
            options['report_type'] = 'payment'
        } else if (option == 'refund') {
            options['report_type'] = 'refund'
        }

        if ($scope.selectedType && $scope.selectedType != "") {
            options['invoiceType'] = $scope.selectedType;
        }

        if ($scope.selectedPayment) {
            options['payment'] = $scope.selectedPayment;
        }

        if ($scope.inputInvoiceCode) {
            options['code'] = $scope.inputInvoiceCode;
        }

        if ($scope.inputPhoneCreator){
            options['username_creator'] = $scope.inputPhoneCreator
        }

        if ($scope.inputPhone){
            options['username_user'] =  $scope.inputPhone
        }

        Init();

    }


    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
        Init();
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

    $scope.exportData = function (tableId) {
        var blob = new Blob([document.getElementById(tableId).innerHTML], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8"
        });
        saveAs(blob, "Report.xls");
    };

    $scope.init = function () {
        $scope.selectedCate = "all";
        $scope.selectedPayment = "all"
        $scope.selectedType = 'all';
        Search()
    }

    $scope.Export = function (tableid) {
        var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
        //XLSX.writeFile(wb, "export.xlsx");
        Search('excel');
        //Search('pdf');
    }

    $scope.ExportUitl = function (type) {
        if (type == 'excel')
            Search('excel');
        else if (type == 'pdf')
            Search('pdf');
    }

    $scope.Clear = function () {
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
    }

    $scope.Submit = function (evt) {
        if(!$scope.inputPhoneCreator){
            return $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Vui lòng nhập số điện thoại để tiếp .')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
        }
        evt.preventDefault();
        Search()
    }

})
