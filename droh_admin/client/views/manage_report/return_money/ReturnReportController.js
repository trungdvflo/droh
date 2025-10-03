angular.module("myApp").controller("ReturnReportController", function ($scope, $timeout, $sessionStorage, $localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService, constants, Helper) {
    var format = "DD/MM/YYYY";
    var INVOICE_LIST = "/invoices/list";
    let UPDATE_MANY_INVOICE = "/invoices/updateMany";
    let UPDATE_RETURNED_INVOICES = "/invoices/debit/update-returneds";
    let ACCOUNTING_REPORT = '/report/accounting/list';
    let ACCOUNTING_UPDATE = "/accounting/:id";
    const ACCOUNTING_EXPORT = "/accounting/pdf/top-up";
    let SEARCH_GROUP = '/groups'

    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_page = 1;
    $scope.limits = 200;
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_user = commonService.getCurrentUserId() || {};
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    $scope.isDisableConfirmCash = true;
    $scope.types = [
        {
            value: "Tất cả",
            key: "all_recharge"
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
            key: "top-up"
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
            value : "Trừ tiền",
            key : "debit"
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
    $scope.selectedAccountings = [];
    $scope.isAccountings = [
        {
          value: "Tất cả",
          key: "all"
        },
        {
          value: "Đã chuyển/trả",
          key: true
        },
        {
          value: "Chưa chuyển/trả",
          key: false
        }
    ];
    $scope.selectedAccounting = "all";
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
    ]

    $scope.invoiceRefund = [
        "refund_prescription",
        "refund_appointment",
        "refund_paraclinical",
        "refund_service",
        "refund_other",
        "refund_schedule_appointment"
    ]

    $scope.invoiceCashIn = [
        'napas',
        "one_pay",
        "top-up",
        "oh_card",
        "epay_bank",
        "nganluong",
        "onepay_visa",
        "onepay_atm"
    ]

    $scope.sources = [
        {
            name : "Tất cả",
            key : ""
        },
        {
            name : "Tiền mặt",
            key : "cash"
        },
        {
            name : "Visa/Master",
            key : "visa/master"
        },
        {
            name : "ATM",
            key : "atm"
        }
    ]
    
    $scope.ConfirmAccounting = function () {
        $mdDialog
            .show({
                templateUrl: "client/views/manage_report/return_money/popup/confirm.html",
                locals: {
                    // invoice: invoice,
                    current_user: $scope.current_user,
                    selectedAccountings: $scope.selectedAccountings,
                    commonService: commonService,
                    constants : constants
                },
                controller: function (scope, locals) {
                    // scope.invoice = locals.invoice;
                    scope.selectedAccountings = locals.selectedAccountings || [];
                    scope.current_user = locals.current_user;
                    scope.typeAccountings = [{ key: "Thu", value: "revenue" }]
                    scope.selectedTypeAccounting = "revenue";
                    scope.totalMoneyAccouting = 0;
                    scope.totalKeepMoney = 0;
                    scope.totalReturnMoney = 0;
                    scope.invoices = [];
                    scope.commonService = locals.commonService;
                    scope.methods = locals.constants.METHODS;
                    scope.Close = function () {
                        scope.selectedAccountings = [];
                        commonService.setLocalStorageByKey('accounting-list', []);
                        $mdDialog.hide();
                    };

                    Init();

                    function Init() {
                        $scope.selectedAccountings = [];
                        if (Object.keys(scope.current_user).length === 0) {
                            $mdDialog.hide();
                            return window.location.href = "/#!/";
                        }
                        
                        if (scope.selectedAccountings && scope.selectedAccountings.length !== 0) {
                            for (let i = 0; i < scope.selectedAccountings.length; i++) {
                                const dataInvoice = scope.selectedAccountings[i];
                                scope.totalMoneyAccouting += dataInvoice.invoiceCredit;
                                scope.totalKeepMoney += dataInvoice.keep_draw_money.keep_amount;
                                scope.totalReturnMoney += dataInvoice.keep_draw_money.return_amount;
                                scope.invoices.push(dataInvoice.invoiceId);
                            }
                        }
                    }

                    scope.ReturnedConfirm = function () {
                        if (scope.selectedAccountings.length === 0) { return false; }
                        if (Object.keys(scope.current_user).length === 0) { 
                            $mdDialog.hide();
                            return window.location.href = "/#!/";
                        }
                        let confirmData = { invoices: scope.invoices, receive_method: scope.receive_method };
                        $http({ url: UPDATE_RETURNED_INVOICES, method: "POST", data: confirmData }).then(result => {
                            try {
                                if (!result || !result.data || !result.data.result || result.data.result == "false") {
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'))
                                    return false;
                                }
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent("Cập nhật chuyển/trả hoá đơn thành công").ariaLabel('Cảnh báo').ok('Đóng'));
                            } catch (error) {
                                commonService.setLocalStorageByKey('accounting-list', []);
                                scope.selectedAccountings = [];
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(error).ariaLabel('Cảnh báo').ok('Đóng'))
                            }
                        });
                    }
                }
            })
            .finally(() => {
                $scope.Search();
                commonService.setLocalStorageByKey('accounting-list', []);
                $scope.selectedAccountings = [];
            });
    }

    $scope.ConfirmAccountingCash = function () {
        let notCashInvoices = "";
        let checkIsCashInvoice = true;
        // let numOfSelectedAccountings = this.selectedAccountings.length;
        this.selectedAccountings.forEach(item => {
            if (item.debit_info.payment_method !== "cash") {
                notCashInvoices += item.invoiceCode + ", ";
                checkIsCashInvoice = false;
            }
        });
        
        if (!checkIsCashInvoice) {
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Các hoá đơn: ${notCashInvoices} không phải là hoá đơn tiền mặt`).ariaLabel('Cảnh báo').ok('Đóng'))
        }
        
        $mdDialog
            .show({
                templateUrl: "client/views/manage_report/return_money/popup/confirm.html",
                locals: {
                    // invoice: invoice,
                    current_user: $scope.current_user,
                    selectedAccountings: $scope.selectedAccountings,
                    commonService: commonService,
                    constants : constants
                },
                controller: function (scope, locals) {
                    // scope.invoice = locals.invoice;
                    scope.selectedAccountings = locals.selectedAccountings || [];
                    scope.current_user = locals.current_user;
                    scope.typeAccountings = [{ key: "Thu", value: "revenue" }]
                    scope.selectedTypeAccounting = "revenue";
                    scope.totalMoneyAccouting = 0;
                    scope.totalKeepMoney = 0;
                    scope.totalReturnMoney = 0;
                    scope.invoices = [];
                    scope.commonService = locals.commonService;
                    scope.methods = locals.constants.METHODS;
                    scope.Close = function () {
                        scope.selectedAccountings = [];
                        commonService.setLocalStorageByKey('accounting-list', []);
                        $mdDialog.hide();
                    };

                    Init();

                    function Init() {
                        $scope.selectedAccountings = [];
                        
                        if (Object.keys(scope.current_user).length === 0) {
                            $mdDialog.hide();
                            return window.location.href = "/#!/";
                        }

                        if (scope.selectedAccountings && scope.selectedAccountings.length !== 0) {
                            for (let i = 0; i < scope.selectedAccountings.length; i++) {
                                const dataInvoice = scope.selectedAccountings[i];
                                scope.totalMoneyAccouting += dataInvoice.invoiceCredit;
                                scope.totalKeepMoney += dataInvoice.keep_draw_money.keep_amount;
                                scope.totalReturnMoney += dataInvoice.keep_draw_money.return_amount;
                                scope.invoices.push(dataInvoice.invoiceId);
                            }
                        }
                    }

                    scope.ReturnedConfirm = function () {
                        if (scope.selectedAccountings.length === 0) { return false; }
                        if (Object.keys(scope.current_user).length === 0) { 
                            $mdDialog.hide();
                            return window.location.href = "/#!/";
                        }
                        let confirmData = { invoices: scope.invoices, receive_method: scope.receive_method };

                        $http({ url: UPDATE_RETURNED_INVOICES, method: "POST", data: confirmData }).then(result => {
                            try {
                                if (!result || !result.data || !result.data.result || result.data.result == "false") {
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'))
                                    return false;
                                }
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent("Cập nhật chuyển/trả hoá đơn thành công").ariaLabel('Cảnh báo').ok('Đóng'));
                            } catch (error) {
                                commonService.setLocalStorageByKey('accounting-list', []);
                                scope.selectedAccountings = [];
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(error).ariaLabel('Cảnh báo').ok('Đóng'))
                            }
                        });
                    }
                }
            })
            .finally(() => {
                $scope.Search();
                commonService.setLocalStorageByKey('accounting-list', []);
                $scope.selectedAccountings = [];
            });
    }

    $scope.invoiceDetail = {
        tran: "5cad46c948e7b609b162b8ca",
    }

    $scope.Search = function (evt, page, exportType = "") {
        var params = {
            // showall: true,
            debit_type: 'withdraw',
            report_type: 'all',
            invoiceType: 'debit'
        }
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
        var option = $scope.selectedCate;
        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limits;

        if ($scope.selectedPayment) {
            params['payment'] = $scope.selectedPayment;
        }

        if ($scope.inputInvoiceCode) {
            params['code'] = $scope.inputInvoiceCode;
        }

        if ($scope.inputPhoneCreator) {
            params['username_creator'] = $scope.inputPhoneCreator
        }

        if ($scope.inputPhone) {
            params['username_user'] = $scope.inputPhone
        }

        if ($scope.cash_in_source && $scope.cash_in_source != ""){
            params['payment_method'] =  $scope.cash_in_source 
        }

        if ($scope.group) {
            params['group'] = $scope.group.name;
        }

        if ($scope.selectedAccounting !== 'all') {
            params["debit_returned"] = $scope.selectedAccounting;
        }
        //consol
        //console.error('param ==',params)
        if (exportType) {
            params.export = exportType;
            var exportURL = INVOICE_LIST + '?'
            var symbol = ""
            for (var key in params) {
                exportURL += symbol + key + '=' + params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            return window.open(exportURL);
        }
        $scope.cash_basis = 0;
        console.log("params =", params)

        $http({
            url: INVOICE_LIST,
            method: "GET",
            params: params
        }).then(success => {
            
            var data = commonService.Success(success);
            CallPage(data.count, $scope.limits);
            //console.log("data == ", JSON.stringify(data));
            $scope.list = data.list;
            $scope.report = data.report;
            $scope.report_recharge = data.report_recharge;

            
            $scope.list.forEach(item => {
                if ($scope.invoicePayment.indexOf(item.invoiceType) > -1){
                    item.moneyType = 'payment'
                }
                if ($scope.invoiceRefund.indexOf(item.invoiceType) > -1){
                    item.moneyType = 'refund'
                }
                if ($scope.invoiceCashIn.indexOf(item.invoiceType) > -1){
                    item.moneyType = 'cash-in'
                }
            })
        })
    }

    $scope.ResetAccounting = function () {
        commonService.setLocalStorageByKey('accounting-list', []);
    }

    $scope.init = function () {
        $scope.reset();
        $scope.Search(null,1);
        commonService.setLocalStorageByKey('accounting-list', []);
    }

    $scope.reset = function () {
        $scope.selectedCate = "all";
        $scope.selectedPayment = "prepay"
        $scope.selectedType = 'debit';
        $scope.cash_in_source = "";
    }

    $scope.toggle = function (item, list, isChooseAll) {
        let listTemp = commonService.getLocalStorageByKey('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
        // let listTemp = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
        if (isChooseAll) {
            for (let i = 0; i < $scope.list.length; i++) {
                const item = $scope.list[i];
                if (!item.debit_info || !item.debit_info.transfer || !item.debit_info.transfer.isReturned) {
                    let accoutingData = {
                        invoiceId: item._id,
                        invoiceCode: item.code,
                        user: item.user,
                        invoiceType: commonService.invoiceType(item.invoiceType),
                        invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                        invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
                        invoiceCredit: item.invoiceRefund ? 0 : item.totalCredit,
                        invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                        invoiceTypes: item.invoiceType,
                        invoiceRefund: item.invoiceRefund,
                        debitCode : item.inv_debit && item.inv_debit.code ? item.inv_debit.code : "",
                        debit_info: item.debit_info,
                        keep_draw_money: item.keep_draw_money
                    }
                    listTemp.push(accoutingData);    
                }
            }
        }else{
            var idx = listTemp.findIndex(index => index.invoiceId === item._id);
            if (idx > -1) {
                listTemp.splice(idx, 1);
            } else {
                let accoutingData = {
                    invoiceId: item._id,
                    invoiceCode: item.code,
                    user: item.user,
                    invoiceType: commonService.invoiceType(item.invoiceType),
                    invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                    invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
                    invoiceCredit: item.invoiceRefund ? 0 : item.totalCredit,
                    invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                    invoiceTypes: item.invoiceType,
                    invoiceRefund: item.invoiceRefund,
                    debitCode : item.inv_debit && item.inv_debit.code ? item.inv_debit.code : "",
                    debit_info: item.debit_info,
                    keep_draw_money: item.keep_draw_money,
                }
                listTemp.push(accoutingData);
            }
        }
        commonService.setLocalStorageByKey('accounting-list', JSON.stringify(listTemp));
    };

    $scope.exists = function (item, list) {
        let listTemp = commonService.getLocalStorageByKey('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
        $scope.selectedAccountings = listTemp;
        return listTemp.findIndex(index => index.invoiceId === item._id) > -1;
    };

    $scope.ExportUitl = function (type) {
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (!dateFrom || dateFrom == "" || !dateTo || dateTo == "") {
            return $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        }

        if (type == 'excel'){
            $scope.Search(null,1,'excel');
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

    $scope.Clear = function () {
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
        $scope.cash_in_source = "";
    }

    $scope.Submit = function (evt) {
        evt.preventDefault();
        commonService.setLocalStorageByKey('accounting-list', []);
        $scope.selectedAccountings = [];
        $scope.Search(null, 1);
    }

    $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else
            $scope.selectedIndex = index;
    }

    $scope.SearchGroup = function (text) {
        //alert(text);
        var params = { name : text, showAll : true }
        return $http({
            url: SEARCH_GROUP,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })
    }

    $scope.exportDetailPdf = function (invoice) {
        let dataExport = {
            title: "Phiếu yêu cầu rút tiền",
            birthday: invoice.user && invoice.user.birthday ? invoice.user.birthday : '',
            sex: invoice.user && invoice.user.sex ? (invoice.user.sex === 1 ? 'Nam' : 'Nữ') : 'Không xác định',
            code: invoice.code,
            ammount: invoice.totalCredit || 0,
            ammount_text: commonService.convertMoneyToText(invoice.totalCredit),
            username: invoice.user && invoice.user.username ? invoice.user.username : "",
            date: new Date(),
            type: "Yêu cầu rút tiền",
            paymentMethod : invoice.debit_info && invoice.debit_info.payment_method ? Helper.ConvertPaymentMethodVisa(invoice.debit_info.payment_method) : "",
            payment_method_vi : invoice.debit_info && invoice.debit_info.payment_method ? Helper.ConvertPaymentMethodVisa(invoice.debit_info.payment_method) : "",
            bank_info_customer_name : invoice.debit_info && invoice.debit_info.bank_info && invoice.debit_info.bank_info.customerName ? invoice.debit_info.bank_info.customerName : "",
            bank_info_card_number : invoice.debit_info && invoice.debit_info.bank_info && invoice.debit_info.bank_info.cardNumber ? invoice.debit_info.bank_info.cardNumber : "",
            bank_info_account_number : invoice.debit_info && invoice.debit_info.bank_info && invoice.debit_info.bank_info.accountNumber ? invoice.debit_info.bank_info.accountNumber : "",
            bank_info_bank_name : invoice.debit_info && invoice.debit_info.bank_info && invoice.debit_info.bank_info.bankName ? invoice.debit_info.bank_info.bankName : "",
            isWithdraw : true
        }

        if (invoice.meta && invoice.meta.patient_code){
            dataExport.render_qr = true;
            dataExport.name = invoice.meta.name
            dataExport.patient_code = invoice.meta.patient_code
        }

        if (invoice.creator && invoice.creator.username){
            dataExport.creator = invoice.creator.username
        }

        console.log(dataExport)

        let exportURL = ACCOUNTING_EXPORT + "?";
        let symbol = "";
        let permission = commonService.getPermission() || [];

        if (permission.indexOf('export-pdf-topup') === -1) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn không có quyền truy xuất hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'));
        }
        
        for (let key in dataExport) {exportURL += symbol + key + "=" + dataExport[key];symbol = "&";}

        exportURL += symbol + "oh_token=" + $localStorage.token;
        
        window.open(exportURL);
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
      }
})