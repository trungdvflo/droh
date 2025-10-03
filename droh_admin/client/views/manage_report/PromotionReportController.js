angular.module("myApp").controller("PromotionReportController", function ($scope,$localStorage, $http, $mdDialog, commonService) {
    let format = "DD/MM/YYYY";
    let PREFIX = commonService.PREFIX_SERVER_URL;
    let PROMOTION_REPORT_LIST = "/report/promotion/list";
    let DETAIL_INVOICE = "/invoices/:id";
    let REFUND_INVOICE = "/invoices/refund/:id"
    let PROMOTION_LIST = PREFIX + "/api/promotion/list";

    let LIST_USER_EXCHANGE_PROMOTION = PREFIX + "/api/exchange";
    let promotionTitle = "";
    $scope.isRoot = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm'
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
    $scope.list_user = [];

    $scope.invoicePayment = ["prescription","paraclinical","service","promotion","call_his","chat","appointment","napas","oh_foundation","schedule_appointment","debit"];
    
    $scope.invoiceRefund = ["refund_prescription","refund_appointment","refund_paraclinical","refund_service","refund_other","refund_schedule_appointment"];

    $scope.invoiceCashIn = ["one_pay","top-up","oh_card","epay_bank","nganluong"];

    $scope.clickedExpand = false;
    $scope.Search = async function (evt, page, exportType = '') {
        var params = {};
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

        if ($scope.promotion_code) {
            if ($scope.selectedPromotion) {
                if ($scope.selectedPromotion && $scope.selectedPromotion.promotionCodes) {
                    let promotionCodes = $scope.selectedPromotion.promotionCodes;
                    let alert = 'Mã khuyến mãi này chưa có trong Chương trình khuyến mãi. Vui lòng thử lại.';
                    if (promotionCodes.length === 0) {
                        alertError(alert);
                        return false 
                    }
                    if (promotionCodes.indexOf($scope.promotion_code) === -1) {
                        alertError(alert);
                        return false; 
                    }
                }
            }else{
                let lstExchangeVoucher = await getListUserByPromotionCode($scope.promotion_code.trim());
                let alertPromotionCode = 'Mã khuyến mãi này chưa có. Vui lòng thử lại.';
                if (!lstExchangeVoucher || lstExchangeVoucher.length === 0) { 
                    alertError(alertPromotionCode);
                    return false;
                }
                
                for (let i = 0; i < lstExchangeVoucher.length; i++) {
                    const exchangeVoucher = lstExchangeVoucher[i];
                    $scope.list_user.push(exchangeVoucher.buyer);
                }
            }
            
        }

        if ($scope.selectedPromotion) {
            params['promotion'] = $scope.selectedPromotion._id;
        }

        if ($scope.list_user.length !== 0) { params['list_user'] = JSON.stringify($scope.list_user); }
      
        if (exportType){
            params.export = exportType;
            var exportURL =  PROMOTION_REPORT_LIST + '?'
            var symbol = ""
            for (var key in params){
                exportURL += symbol + key + '='+ params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token='+ $localStorage.token;
            return window.open(exportURL)
            
        }

        $http({
            url: PROMOTION_REPORT_LIST,
            method: "GET",
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            //console.log("data == ", JSON.stringify(data));
            CallPage(data.count, $scope.limit);
            $scope.list = data.list;
            $scope.totalInvoice = data.count;
            $scope.report = data.report;
            if (data.list && data.list.length !== 0) {
                $scope.list.forEach(item => {
                    if (item.promotion && item.promotion.title) {
                        $scope.promotionTitle = item.promotion.title;
                        promotionTitle = item.promotion.title;
                        if (item.promotion.title.length >= 55) {
                            $scope.promotionTitle = $scope.promotionTitle.slice(0,55);
                        }
                        if ($scope.invoicePayment.indexOf(item.invoiceType) > -1) {
                            item.moneyType = 'payment'
                        }
                        if ($scope.invoiceRefund.indexOf(item.invoiceType) > -1) {
                            item.moneyType = 'refund'
                        }
                        if ($scope.invoiceCashIn.indexOf(item.invoiceType) > -1) {
                            item.moneyType = 'cash-in'
                        }
                    }
                })
            }
        })
    }

    $scope.expandText = function () {
        if (!$scope.clickedExpand) {
            $scope.clickedExpand = true;
            $scope.promotionTitle = promotionTitle;
        }else{
            $scope.clickedExpand = false;
            $scope.promotionTitle = $scope.promotionTitle.slice(0,55);
        }
    }
    
    $scope.resetPage = function () {
        $scope.list = [];
        $scope.totalInvoice = 0;
        $scope.report = null;
    }

    // $scope.exportData = function (tableId) {
    //     var blob = new Blob([document.getElementById(tableId).innerHTML], {
    //         type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8"
    //     });
    //     saveAs(blob, "Report.xls");
    // };

    $scope.init = function () {
        $scope.selectedCate = "all";
        $scope.selectedPayment = "all"
        $scope.selectedType = 'all';
    }

    $scope.Submit = function (evt) {
        evt.preventDefault();
        $scope.current_page = 1;
        $scope.Search(null, 1);
    }

    // $scope.Export = function (tableid) {
    //     var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
    //     //XLSX.writeFile(wb, "export.xlsx");
    //     $scope.Search('excel');
    //     //Search('pdf');
    // }

    // $scope.ExportUitl = function (type) {
    //     if (type == 'excel')
    //         $scope.Search('excel');
    //     else if (type == 'pdf')
    //         $scope.Search('pdf');
    // }

    $scope.Clear = function () {
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
    }

    $scope.ShowReport = function () {
        $mdDialog.show({
            templateUrl: 'client/views/manage_report/popup_promotion_report.html',
            locals: {
                format_datetime: $scope.format_datetime,
                report: $scope.report,
                commonService : commonService
            },
            controller: function (scope, locals) {
                scope.report = locals.report;
                scope.invoiceTypes = scope.report.invoiceTypeinvoiceTypes || [];
                scope.convertInvoiceType = function (invoice) { return locals.commonService.invoiceType(Object.keys(invoice)[0]); }
                scope.convertValueInvoiceType = function (invoice) { return Object.values(invoice)[0]; }
                scope.close = function () { $mdDialog.hide(); };
            }
        }).finally(() => {
            $scope.Search(null, 1);
        });
    }

    $scope.Detail = function (id) {
        var mdModal = $mdDialog.show({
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
                    return commonService.invoiceType(Object.keys(invoice)[0]);
                }
            }
        }).finally(() => {
            $scope.Search(null, 1);
        });

    }

    $scope.searchPromotionTitle = function (id) {
        let params = { search: id };
        return $http({
            url: PROMOTION_LIST,
            params: params,
            method: "GET"
        }).then(success => {
            return commonService.Success(success).result;
        })
    }

    $scope.getCode = function (code) { $scope.selectedCode = code; }

    function alertError(text) {
        $mdDialog.show($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent(text)
            .ok('Đóng')
        );
    }

    function getListUserByPromotionCode(promotion_code) {
        return new Promise( (relsove) =>{
            try {
                let list_user = [];
                let params = { promotionCode : promotion_code, isReport : true };

                $http({
                    url: LIST_USER_EXCHANGE_PROMOTION,
                    method: "GET",
                    params : params
                }).then(success => {
                    var data = commonService.Success(success);
                    //console.log("data == ", JSON.stringify(data));
                    if (!data) {
                        $mdDialog.show($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Mã khuyến mãi này chưa có user nào sử dụng. Vui lòng thử lại.')
                            .ok('Đóng')
                        );
                    }
                    list_user = data;
                    relsove(list_user);
                })
            } catch (error) {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent(error)
                    .ok('Đóng')
                );
                relsove(list_user);
            }
           
        });   
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
    }
})
