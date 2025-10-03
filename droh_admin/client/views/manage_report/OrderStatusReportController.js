angular.module("myApp").controller("OrderReportController", function ($scope,$localStorage, $http, $mdDialog, commonService) {
    let format = "DD/MM/YYYY";
    let ORDER_STATUS_REPORT_LIST = "/report/order-status/list";
    let DETAIL_INVOICE = "/invoices/:id";
    let REFUND_INVOICE = "/invoices/refund/:id"

    $scope.isRoot = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm'
    $scope.types = [
        {
            key: "Tất cả",
            value: "all"
        },
        {
            key: "Mua thuốc qua toa",
            value: "sale_prescription"
        },
        {
            key: "Khuyến mãi",
            value: "promotion"
        },
        {
            key: "Toa thuốc",
            value: "prescription"
        },
        {
            key: "Cận lâm sàn",
            value: "paraclinical"
        },
        {
            key: "Dịch vụ",
            value: "service"
        },
        {
            key: "Gói khám",
            value: "examination"
        },
        {
            key: "Cuộc gọi",
            value: "call_his"
        },
        {
            key: "Chat",
            value: "chat"
        },
        {
            key: "Đặt khám tại nhà",
            value: "appointment"
        },
        {
            key: "Napas",
            value: "napas"
        },
        {
            key: "Nạp card điện thoại",
            value: "one_pay"
        },
        {
            key: "Nạp topup",
            value: "topup"
        },
        {
            key: "Nạp card OH",
            value: "oh_card"
        },
        {
            key: "Nạp card OH",
            value: "oh_card"
        },
        {
            key: "Nạp ATM",
            value: "epay_bank"
        },
        {
            key: "Visa/Master",
            value: "nganluong"
        },
        {
            key: "Quỷ từ thiện",
            value: "oh_foundation"
        },
        {
            key: "Li xì",
            value: "lixi"
        },
        {
            key: "Đăt khám bệnh viện",
            value: "schedule_appointment"
        },
        {
            key: "Thu hồi điểm",
            value: "debit"
        },
        {
            key: "OnePay ATM",
            value: "onepay_atm"
        },
        {
            key: "OnePayVisa",
            value: "onepay_visa"
        }
    ];
    $scope.totalRefund = 0;
    $scope.totalPayment = 0;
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
    $scope.list_user = [];
    $scope.clickedExpand = false;
    $scope.Search = async function (evt, page, exportType = '') {
        var params = { isOrderSattus : true };
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        $scope.list_user = [];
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

        option = $scope.selectedCate;
        params.page = page || 1;
        params.limit = $scope.limit;
        if (option == 'all') {
            params['report_type'] = 'all'
        } else if (option == 'payment') {
            params['report_type'] = 'payment'
        } else if (option == 'refund') {
            params['report_type'] = 'refund'
        }

        if ($scope.selectedType && $scope.selectedType != "") {
            params['invoiceType'] = $scope.selectedType;
        }

        if ($scope.selectedPayment) {
            params['payment'] = $scope.selectedPayment;
        }

        if ($scope.inputInvoiceCode) {
            params['code'] = $scope.inputInvoiceCode;
        }

        if ($scope.inputPhoneCreator){
            params['username_creator'] = $scope.inputPhoneCreator;
        }

        if ($scope.inputPhone){
            params['username_user'] =  $scope.inputPhone;
        }

        if ($scope.sale_prescription_code) {
            params['sale_prescription_code'] = $scope.sale_prescription_code;
        }

        if ($scope.his_order_info) {
            params['his_order_info'] = $scope.his_order_info;
        }

        if ($scope.list_user.length !== 0) { params['list_user'] = JSON.stringify($scope.list_user); }
        
        if (exportType){
            params.export = exportType;
            if (Array.isArray(params.invoiceType)) {
                params.invoiceType = JSON.stringify(params.invoiceType);
            }
            var exportURL =  ORDER_STATUS_REPORT_LIST + '?'
            var symbol = ""
            for (var key in params){
                exportURL += symbol + key + '='+ params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token='+ $localStorage.token;
            
            return window.open(exportURL)
            
        }

        $http({
            url: ORDER_STATUS_REPORT_LIST,
            method: "GET",
            params: params
        }).then(success => {
            $scope.list = [];
            var data = commonService.Success(success);
            CallPage(data.count, $scope.limit);
            $scope.list = data.list;
            $scope.totalInvoice = data.count;
            $scope.report = data.report;
            if ($scope.list && $scope.list.length !== 0) {
                $scope.list.forEach(item => {
                    item.invoiceType = commonService.invoiceType(item.invoiceType);
                    if (item.invoiceRefund) {
                        item.moneyType = "refund";
                    }else{
                        item.moneyType = "payment";
                    }
                });
            }
        })
    }
    
    $scope.resetPage = function () {
        $scope.list = [];
        $scope.totalInvoice = 0;
        $scope.report = null;
    }

    $scope.init = function () {
        $scope.selectedCate = "all";
        $scope.selectedPayment = "all"
        $scope.selectedType = 'all';
        $scope.Search(null,1);
    }

    $scope.Submit = function (evt) {
        evt.preventDefault();
        $scope.current_page = 1;
        $scope.Search(null, 1);
    }

    $scope.Clear = function () {
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
    }

    $scope.Detail = function (id) {
        $mdDialog.show({
            templateUrl: 'client/views/manage_report/popup_detail_invoice.html',
            locals: {
                id: id,
                format_datetime : $scope.format_datetime,
                report : $scope.report,
                invoicePayment : $scope.invoicePayment,
                invoiceRefund : $scope.invoiceRefund,
                invoiceCashIn : $scope.invoiceCashIn
            },
            controller: function (scope, locals) {
                scope.format_datetime = locals.format_datetime;
                scope.report = locals.report;
                scope.invoiceTypeinvoiceTypes = locals.report.invoiceTypeinvoiceTypes;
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
                    {
                        key : 'multi_time',
                        value : 'Hoàn tiền một phần'
                    }
                ]

                var id = locals.id;
                
                function Init() {
                    scope.selectedDateOpt = 'current_date';
                    scope.selectedTypeRefund = 'all_bill';
                    scope.selectedUnit = 'credit'
                    Detail(id);
                }

                function Detail(id) {
                    $http({
                        url: DETAIL_INVOICE.replace(':id', id)
                    }).then(success => {
                        scope.invoice = commonService.Success(success);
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

                scope.close = function () { $mdDialog.hide(); };

                scope.init = () => Init();

                scope.invoiceType = function (invoice) {
                    return commonService.invoiceType(invoice);
                }
            }
        }).finally(() => {
            $scope.Search(null, 1);
        });

    }

    $scope.convertInvoiceType = function (invoice) {  return commonService.invoiceType(Object.keys(invoice)[0]); }

    $scope.convertValueInvoiceType = function (invoice) {  return Object.values(invoice)[0]; }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
    }
})