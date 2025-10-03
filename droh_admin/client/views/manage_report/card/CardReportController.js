angular.module("myApp").controller("CardReportController", function ($scope, $timeout, $sessionStorage, $localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    var format = "DD/MM/YYYY";
    var INVOICE_LIST = "/invoices/list";
    let UPDATE_MANY_INVOICE = "/invoices/updateMany";
    let ACCOUNTING_INSERT_MANY = "/accounting/create-many";
    let ACCOUNTING_REPORT = '/report/accounting/list';
    let ACCOUNTING_UPDATE = "/accounting/:id";
    let SEARCH_GROUP = '/groups'

    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_page = 1;
    $scope.limits = 200;
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_user = commonService.getCurrentUserId() || {};
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    $scope.selectedSources = [];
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
          value: "Đã hạch toán",
          key: true
        },
        {
          value: "Chưa hạch toán",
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
        // {
        //     name : "Tất cả",
        //     key : ""
        // },
        {
            name : "Tiền mặt",
            key : "in_cash"
        },
        {
            name : "Chuyển khoản",
            key : "transfer"
        },
        {
            name : "Tiền mặt (New)",
            key : "cash"
        },
        {
            name : "ATM",
            key : "atm"
        },
        {
            name : "Visa/Master",
            key : "visa/master"
        }
    ]
    
    $scope.ConfirmAccounting = function () {
        $mdDialog
            .show({
                templateUrl: "client/views/manage_report/CodReport/accounting_cofirm.html",
                locals: {
                    // invoice: invoice,
                    current_user: $scope.current_user,
                    selectedAccountings: $scope.selectedAccountings,
                    commonService: commonService
                },
                controller: function (scope, locals) {
                    // scope.invoice = locals.invoice;
                    scope.selectedAccountings = locals.selectedAccountings || [];
                    scope.current_user = locals.current_user;
                    scope.typeAccountings = [{ key: "Thu", value: "revenue" }]
                    scope.selectedTypeAccounting = "revenue";
                    scope.totalMoneyAccouting = 0;
                    scope.invoices = [];
                    scope.commonService = locals.commonService;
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
                                if (dataInvoice.invoiceTypes === 'debit') {
                                    scope.totalMoneyAccouting -= dataInvoice.invoiceCredit;
                                }else{
                                    scope.totalMoneyAccouting += dataInvoice.invoiceCredit;  
                                }
                                scope.invoices.push(dataInvoice.invoiceId);
                            }
                        }
                    }

                    scope.AccountingConfirm = function () {
                        if (scope.selectedAccountings.length === 0) { return false; }
                        if (Object.keys(scope.current_user).length === 0) { 
                            $mdDialog.hide();
                            return window.location.href = "/#!/";
                        }
                        let accountingData = {
                            confirm_user: scope.current_user,
                            invoices: scope.invoices,
                            type: scope.selectedTypeAccounting
                        };
                        $http({ url: ACCOUNTING_INSERT_MANY, method: "POST", data: accountingData }).then(result => {
                            try {
                                if (!result || !result.data || !result.data.result || result.data.result == "false") {
                                    if (result.data.error) { 
                                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(result.data.error.message).ariaLabel('Cảnh báo').ok('Đóng'))
                                    }
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi hạch toán vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'))
                                    return false;
                                }

                                if (scope.errorHandle && scope.errorHandle.type === "error") {
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(message).ariaLabel('Cảnh báo').ok('Đóng'))
                                }
                                scope.totalAccouting = 0;
                                scope.data = commonService.Success(result, true);

                                if (scope.data) {

                                    let invoiceDataUpdate = { invoices: scope.data.invoices, accounting: scope.data._id }

                                    $http({ url: UPDATE_MANY_INVOICE, method: "POST", data: invoiceDataUpdate }).then(function (result) {
                                        if (!result || !result.data || !result.data.result || result.data.result == "false") {
                                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'))
                                            return false;
                                        }
                                        $mdDialog.hide();
                                        $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent("Hạch toán thành công. Xuất báo cáo hạch toán ?").ariaLabel('Thông báo').ok('Xuất báo cáo').cancel('Để sau')).then(async function () {
                                            let template = scope.selectedTypeAccounting;
                                            let data = { template: template, accounting_id: scope.data._id };

                                            $http({ url: ACCOUNTING_UPDATE.replace(":id", scope.data._id), method: "PUT", data: { isExport: true } }).then(function (result) {
                                                if (!result || !result.data || !result.data.result || result.data.result == "false") {
                                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật thời gian xuất hạch toán').ariaLabel('Cảnh báo').ok('Đóng'))
                                                    return false;
                                                }
                                                $mdDialog.hide();
                                                $mdDialog.show({ templateUrl: "client/views/manage_report/CodReport/popupExport.html", locals: { data: data }, controller: controllerPopupExport }).finally(() => { })
                                            })

                                            function controllerPopupExport(scope, locals) {
                                                scope.data = locals.data;
                                                scope.accounting_type = data.template;
                                                scope.isExportExpenditures = false;
                                                scope.export_template = "";
                                                scope.list_template = [
                                                    // { name: "Tất cả", val: "all" },
                                                    { name: "Xuất danh sách hoá đơn hạch toán", val: "invoice" },
                                                    { name: "Xuất phiếu hạch toán", val: "accounting" }
                                                ];

                                                scope.selectTemplate = async function (item) {
                                                    if (item.val === "accounting") { scope.isExportExpenditures = true; }
                                                    let valueOptionReport = await chooseOptionsReport(item.val, scope.data.accounting_id, scope.accounting_type);
                                                    scope.dataExport = valueOptionReport;
                                                }

                                                scope.export = async function (evt) {
                                                    scope.submited = true;
                                                    evt.preventDefault();

                                                    if (!scope.reason || !scope.sender) { return false; }
                                                    let params = {};
                                                    params.accounting_id = scope.dataExport.accounting_id;
                                                    params.sender = scope.sender;
                                                    params.reason = scope.reason;
                                                    params.accounting_type = scope.dataExport.accounting_type;
                                                    params.template = "ACCOUNTING_PDF";
                                                    let urlPDF = await $scope.Export(ACCOUNTING_REPORT, params, 'pdf');
                                                    window.open(urlPDF);
                                                    scope.submited = false;
                                                }

                                                scope.close = function () {
                                                    $mdDialog.hide();
                                                    $scope.reset();
                                                    $scope.Search(1);
                                                }

                                                let chooseOptionsReport = async function (exportType, accounting_id, accounting_type) {
                                                    let params = {};
                                                    let urlExport = "";
                                                    let dataExport = {
                                                        isExportExpenditures: false,
                                                        export_template: exportType,
                                                        accounting_type: accounting_type,
                                                        accounting_id: accounting_id
                                                    }
                                                    switch (exportType) {
                                                        case 'invoice':
                                                            params.accounting_id = accounting_id;
                                                            params.template = "EXPENDITURE_INVOICE_PDF";
                                                            params.name = "BÁO CÁO THU TIỀN";
                                                            params.isCashInSource = true;
                                                            urlExport = await $scope.Export(ACCOUNTING_REPORT, params, "pdf");
                                                            window.open(urlExport);
                                                            return dataExport;
                                                        case 'accounting':
                                                            dataExport.isExportExpenditures = true;
                                                            return dataExport;
                                                    }
                                                }
                                            }
                                            commonService.setLocalStorageByKey('accounting-list', []);
                                            scope.selectedAccountings = [];
                                        }, function () {
                                            commonService.setLocalStorageByKey('accounting-list', []);
                                            scope.selectedAccountings = [];
                                        });
                                    });
                                }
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
            stat: 'recharge'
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
        params['report_type'] = 'all'


        if ($scope.selectedType && $scope.selectedType != "") {
            params['invoiceType'] = $scope.selectedType;
        }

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
            params['cash_in_source'] =  $scope.cash_in_source 
        }

        if ($scope.group) {
            params['group'] = $scope.group.name;
        }

        if ($scope.selectedAccounting !== 'all') {
            params["isAccounting"] = $scope.selectedAccounting;
        }

        if (this.selectedSources && this.selectedSources.length !== 0) {
            if (this.selectedType == "debit") {
                params["debit_sources"] = this.selectedSources;    
            }else{
                params["sources"] = this.selectedSources;
            }
        }
        //consol
        //console.error('param ==',params)
        if (exportType) {
            params.export = exportType;
            params.template_name = 'oh_inv_card_excel';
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

            $scope.cash_basis = (data.report_recharge && data.report.totalCashIn ? data.report.totalCashIn : 0) - (data.report_recharge && data.report_recharge.debit ? data.report_recharge.debit : 0);
            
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
        $scope.selectedType = 'all_recharge';
        $scope.cash_in_source = "";
    }

    $scope.toggle = function (item, list, isChooseAll) {
        let listTemp = commonService.getLocalStorageByKey('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
        // let listTemp = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
        if (isChooseAll) {
            for (let i = 0; i < $scope.list.length; i++) {
                const item = $scope.list[i];
                if (!item.isAccounting) {
                    let accoutingData = {
                        invoiceId: item._id,
                        invoiceCode: item.code,
                        invoiceType: commonService.invoiceType(item.invoiceType),
                        invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                        invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
                        invoiceCredit: item.invoiceRefund ? 0 : item.totalCredit,
                        invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                        invoiceTypes: item.invoiceType,
                        invoiceRefund: item.invoiceRefund,
                        debitCode : item.inv_debit && item.inv_debit.code ? item.inv_debit.code : ""
        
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
                    invoiceType: commonService.invoiceType(item.invoiceType),
                    invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
                    invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
                    invoiceCredit: item.invoiceRefund ? 0 : item.totalCredit,
                    invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
                    invoiceTypes: item.invoiceType,
                    invoiceRefund: item.invoiceRefund,
                    debitCode : item.inv_debit && item.inv_debit.code ? item.inv_debit.code : ""
    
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

        if (type == 'excel')
            $scope.Search(null,1,'excel');
        else if (type == 'pdf')
            $scope.Search(null,1,'pdf');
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

    $scope.$watch('selectedType',(type)=>{
        $scope.selectedSources = [];
    });

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
})