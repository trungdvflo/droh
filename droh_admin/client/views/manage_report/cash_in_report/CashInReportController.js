
angular.module("myApp").controller("CashInReportController", function ($scope, $timeout, $sessionStorage, $localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    var format = "DD/MM/YYYY";
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm'
    var INVOICE_LIST = "/invoices/list";
    $scope.types = [
        {
            value: "Tất cả",
            key: "recharge"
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
            value: "OnePay ATM",
            key: "onepay_atm"
        },
        {
            value: "OnePayVisa",
            key: "onepay_visa"
        },
        {
            value: "Thu hộ toa thuốc",
            key: "his_thuho_toathuoc"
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
        "onepay_visa",
        "onepay_atm",
        "his_thuho_toathuoc"
    ]

    $scope.invoiceRefund = [
        "refund_prescription",
        "refund_appointment",
        "refund_paraclinical",
        "refund_service",
        "refund_other",
        "refund_schedule_appointment",
        "refund_his_thuho_toathuoc"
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


    function Search(exportType) {
        var params = {
            showall: true
        }

        params['report_type'] = 'all';
        params['payment'] = 'all';

        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom, format)).toISOString()
        if (dateTo && dateTo != "")
            params.to = new Date(moment(dateTo, format).add(1439, 'minutes')).toISOString()


        if (!params.from) {
            params.from = new Date(moment().format('MM/DD/YYYY'))
        }

        if (!params.to) {
            var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.selectedType && $scope.selectedType != "") {
            params['invoiceType'] = $scope.selectedType;
        }

        if ($scope.inputInvoiceCode) {
            params['code'] = $scope.inputInvoiceCode;
        }

        if ($scope.inputPhoneCreator){
            params['username_creator'] = $scope.inputPhoneCreator
        }

        if ($scope.inputPhone){
            params['username_user'] =  $scope.inputPhone
        }
        //console.error('param ==',params)
        if (exportType) {
            params.export = exportType;
            var exportURL = SEARCH_EXAM + '?'
            var symbol = ""
            for (var key in params) {
                exportURL += symbol + key + '=' + params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            window.open(exportURL)
            return
        }

        function FormatJsonToExcelArray(data) {
            var name = "report_" + moment().format("DD_MM_YYYY");
            var data = []
            var dataExcel = []
            var titles = []
            for (var key in data) {
                titles.push(key);
                dataExcel.push(data[key]);
            }

            var returnData = { name: name, data: [] };
            returnData.data.push(titles)
            returnData.data.push(dataExcel)
            return [returnData]
        }

        console.log("params =", params)
        //     $scope.list = [
        //         {
        //           "_id": "5c2c6f9768638e620a50ec89",
        //           "seq": 18811,
        //           "code": "INV018811",
        //           "creator": {
        //             "_id": "5bfcc35c73e07e1ba2ebe79a",
        //             "first_name": "2",
        //             "last_name": "Khang Test",
        //             "username": "0335155638",
        //           },
        //           "user": {
        //             "_id": "5bfcc35c73e07e1ba2ebe79a",
        //             "first_name": "2",
        //             "last_name": "Khang Test",
        //             "username": "0335155638",
        //           },
        //           "cashType": "in",
        //           "invoiceRefund": "5c2c6f17f123183005bb74b4",
        //           "invoiceType": "refund_service",
        //           "paymentSystem": "droh",
        //           "modified_time": "2019-01-02T08:00:23.950Z",
        //           "created_time": "2019-01-02T08:00:23.493Z",
        //           "totalMoney": 192000,
        //           "originMoney": 192000,
        //           "totalCredit": 192000,
        //           "originCredit": 192000,

        //         },
        //         {
        //           "_id": "5c2c6f9768638e620a50ec89",
        //           "seq": 18811,
        //           "code": "INV018811",
        //           "creator": {
        //             "_id": "5bfcc35c73e07e1ba2ebe79a",
        //             "first_name": "2",
        //             "last_name": "Khang Test",
        //             "username": "0335155638",
        //           },
        //           "user": {
        //             "_id": "5bfcc35c73e07e1ba2ebe79a",
        //             "first_name": "2",
        //             "last_name": "Khang Test",
        //             "username": "0335155638",
        //           },
        //           "cashType": "in",
        //           "invoiceRefund": "5c2c6f17f123183005bb74b4",
        //           "invoiceType": "refund_service",
        //           "paymentSystem": "droh",
        //           "modified_time": "2019-01-02T08:00:23.950Z",
        //           "created_time": "2019-01-02T08:00:23.493Z",
        //           "totalMoney": 192000,
        //           "originMoney": 192000,
        //           "totalCredit": 192000,
        //           "originCredit": 192000,

        //         }
        //   ]

        console.error($scope.list);

        $http({
            url: INVOICE_LIST,
            method: "GET",
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            //console.log("data == ", JSON.stringify(data));
            $scope.list = data.list;
            $scope.report = data.report;
            $scope.count = data.count || 0;
            $scope.list.forEach(item =>{
                if ($scope.invoicePayment.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'payment'
                if ($scope.invoiceRefund.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'refund'
                if ($scope.invoiceCashIn.indexOf(item.invoiceType) > -1)
                    item.moneyType = 'cash-in'
            })
        })
    }

    $scope.exportData = function (tableId) {
        var blob = new Blob([document.getElementById(tableId).innerHTML], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8"
        });
        saveAs(blob, "Report.xls");
    };

    $scope.init = function () {
        $scope.selectedType = 'recharge';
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
        evt.preventDefault();
        Search()
    }

    $scope.Detail = function (id) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_report/popup_detail_invoice.html',
            locals: {
                id: id,
                format_datetime : $scope.format_datetime,
                invoicePayment : $scope.invoicePayment,
                invoiceRefund : $scope.invoiceRefund,
                invoiceCashIn : $scope.invoiceCashIn,
               
            },
            controller: function (scope, locals) {
                scope.format_datetime = locals.format_datetime;
                scope.invoicePayment = locals.invoicePayment;
                scope.invoiceRefund = locals.invoiceRefund;
                scope.invoiceCashIn = locals.invoiceCashIn;
                scope.createdDateRefundOtps = [
                    {
                        key : 'current_date',
                        value : 'Ngày hiện tại',
                        show : true
                    },
                    {
                        key : 'same_invoice_date',
                        value : 'Ngày tạo hóa đơn thanh toán',
                        show : true
                    },
                    {
                        key : 'custom_date',
                        value : 'Chọn Ngày',
                        show : false
                    }
                ]
                scope.units = [
                    {
                        name : 'Credit',
                        value : 'credit'
                    },
                    {
                        name : 'Tiền mặt',
                        value : 'vnd'
                    }
                ]

                scope.refundOpts = [
                    {
                        key : 'all_bill',
                        value : 'Hoàn tiền toàn bill'
                    },
                    // {
                    //     key : 'service_in_bill',
                    //     value : 'Hoàn tiền dịch vụ con'
                    // },
                    // {
                    //     key : 'part_of_service',
                    //     value : 'Một phần dịch vụ'
                    // },
                    {
                        key : 'multi_time',
                        value : 'Hoàn tiền một phần'
                    }
                ]

                var id = locals.id;
                
                function Init() {
                    scope.selectedDateOpt = 'current_date';
                    scope.selectedTypeRefund = 'all_bill';
                    scope.selectedUnit = 'VNĐ'
                    Detail(id);
                }

                function Detail(id) {
                    $http({
                        url: DETAIL_INVOICE.replace(':id', id)
                    }).then(success => {
                        scope.invoice = commonService.Success(success);
                        if (scope.invoicePayment.indexOf(scope.invoice.invoiceType) > -1)
                            scope.allowRefund = true;
                        if (scope.selectedTypeRefund == 'all_bill')
                            scope.refund_amount = scope.invoice.totalCredit;
                    }).catch(msg => {
                        const errorData = commonService.ErrorHandel(msg);
                    })
                }

                scope.typeRefundChange = function(){
                    if (scope.selectedTypeRefund == 'all_bill')
                        scope.refund_amount = scope.invoice.totalCredit;
                    else 
                        scope.refund_amount = 0;
                }

                scope.refundClick = function(){
                    scope.errorHandle = null;
                    if (scope.amount < 0 || scope.amount > scope.invoice.totalCredit){
                        return scope.errorHandle = {
                            type : 'error',
                            message : 'Số tiền không âm và không đươc lớn hơn tổng giá trị của hóa đơn thanh toán.'
                        }
                    }

                    var data = {
                        one_health_msg : {
                            type : $scope.selectedTypeRefund,
                            amount : scope.refund_amount, 
                            note : scope.refund_note,
                            date_otp : 'current_date', // Default,
                            amount_type : scope.selectedUnit
                        }
                    }

                    if ($scope.selectedDateOpt){
                        data.date_otp = scope.selectedDateOpt;
                        if(scope.selectedDateOpt == 'custom_date'){
                            var dateRefund = angular.element("#dateRefund").val();
                            if (dateRefund){
                                data.date = moment(dateRefund,'DD/MM/YYYY')
                            }
                        }
                    }
                    $http({
                        url : REFUND_INVOICE.replace(':id',id),
                        method : 'POST',
                        data : data
                    }).then(suc =>{
                        console.error(suc);
                        if (!suc || !suc.data|| !suc.data.result  || suc.data.result == 'false'){
                            if (suc.data.error){
                                return scope.errorHandle  = {
                                    type : 'error',
                                    message : suc.data.error.message
                                }
                            }

                            return scope.errorHandle  = {
                                type : 'error',
                                message : 'Không thể tạo hóa đơn hoàn vui lòng kiểm tra lại thông tin và  thử lại.'
                            }
                        }

                        var data = commonService.Success(suc,true);
                        return  scope.errorHandle  = {
                            type : 'success',
                            message : `Mã hoàn tiền ${data.code}.`
                        }
                    })

                }

                scope.close = function () {
                    $mdDialog.hide();
                };

                scope.init = () => Init();
            }
        }).finally(() => {
            Search()
        });

    }
})
