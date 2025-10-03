/**
 * Created by Admin on 5/9/2017.
 */
var INVOICE_LIST = "/invoices/list";
angular.module("myApp").controller("InvoiceListController", function ($scope, $sessionStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.list = [];
    $scope.current_page = 1;
    $scope.pages = [];
    $scope.limit = 25;
    $scope.format_date = "MM/DD/YYYY";

    let options = {
        "page": 1,
        "limit": $scope.limit
    };

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        Init();
    };

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    };

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    };

    $scope.listStatus = [
        {
            value: 'new',
            key: 'Chưa thanh toán'
        },
        {
            value: 'paid',
            key: 'Đã thanh toán'
        }
    ];

    $scope.listInvoiceTypes = [
        { key: 'Toa thuốc', value: 'prescription' },
        { key: 'Cận lâm sàn', value: 'paraclinical' },
        { key: 'Dịch vụ', value: 'service' },
        { key: 'Lịch khám', value: 'appointment' },
        { key: 'Chat', value: 'chat' },
        { key: 'Gọi thoại', value: 'call_his' },
        { key: 'Top up', value: 'top-up' },
        { key: 'Nạp thẻ cào', value: 'one_pay' },
        { key: 'Nạp thẻ ATM/Visa', value: 'napas' },
        { key: 'Nạp OH Card', value: 'oh_card' },
        { key: 'Nạp thẻ Epay', value: 'epay_bank' },
        { key: 'Nạp thẻ bằng tài khoản Ngân lượng', value: 'nganluong' },
        { key: 'Nạp thẻ DR.OH', value: 'oh_foundation' },
        { key: 'Đặt lịch khám bệnh viện', value: 'schedule_appointment' },
        { key: 'Hoàn tiền dời lịch khám', value: 'refund_schedule_appointment' },
        { key: 'Hoàn tiền toa thuốc', value: 'refund_prescription' },
        { key: 'Hoàn tiền cận lâm sàn', value: 'refund_paraclinical' },
        { key: 'Hoàn tiền dịch vụ', value: 'refund_service' },
        { key: 'Hoàn tiền lich khám', value: 'refund_appointment' },
        { key: 'Hoàn tiền khác', value: 'refund_other' }
    ];

    function totalPage(totalItem) {
        const totalPage = totalItem / $scope.limit;
        $scope.pages = [];
        for (let i = 1; i <= totalPage; i++) {
            $scope.pages.push(i);
        }
    }

    function Init() {
        //console.log("Call Init")
               
        if (!options.from){
            options.from = new Date(moment().format('MM/DD/YYYY'))
        }

        if (!options.to){ 
            var toDate = moment(moment().format('MM/DD/YYYY'),'MM/DD/YYYY').add(1439,'minutes')
            options.to = new Date(toDate)
        }

        $http({
            url: INVOICE_LIST,
            method: "GET",
            params: options
        }).then(function (result) {
            console.log("result == ", result);
            if (result.data.result == "true") {
                $scope.list = result.data.one_health_msg.list;
                $scope.report = result.data.one_health_msg.report;
                commonService.callPage(result.data.one_health_msg.count,$scope.limit,$scope);
                //totalPage(result.data.one_health_msg.count);
            }
        })
    }

    $scope.init = Init();

    $scope.Search = function (evt, page) {
        // $scope.current_page = 1;
        // $scope.total_page = 1;
        // $scope.pages = [];
        options = {
            "page":  page
        };

        // alert(JSON.stringify(options));
        if ($scope.date_start && $scope.date_start != "") {
            //search_option.date_start = $scope.date_start;
            var date_start = new Date(moment($scope.date_start, $scope.format_date)).setHours(0, 0, 0);
            options.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end && $scope.date_end != "") {
            // search_option.date_end = $scope.date_end;
            var date_end = new Date(moment($scope.date_end, $scope.format_date)).setHours(23, 59, 59);
            options.to = new Date(date_end).toISOString();
        }

        options.status = $scope.statusSelected;

        if ($scope.search_value && $scope.search_value.toString().trim() != "") {
            options.search = $scope.search_value;
        }

        options.invoiceType = $scope.typeSelected;

        Init();
    };

    $scope.ShowDetail = function (invoice) {
        $location.path("/invoice/detail/" + invoice._id);
    };

    $scope.StatusChange = function () {
        $scope.current_page = 1;
        $scope.total_page = 1;
        $scope.pages = [];
        options.page = 1;
        options.status = $scope.statusSelected;
        Init();
    };

    $scope.typeInvoiceChange = function () {
        $scope.current_page = 1;
        $scope.total_page = 1;
        $scope.pages = [];
        options.page = 1;
        options.invoiceType = $scope.typeSelected;
        Init();
    };

    $scope.ShowDetailPopup = function (invoice) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_invoice/popup_detail.html',
            locals: {
                id: invoice._id
            },
            controller: function (scope, locals) {
                var id = locals.id;
                var DETAIL_INVOICE = '/invoices/:id';

                function Init() {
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

                scope.close = function () {
                    $mdDialog.hide();
                };

                scope.init = () => Init();
            }
        }).finally(() => Init());
    };

    $scope.Edit = function (invoice) {
        $location.path("/invoice/edit/" + invoice._id);
    }

});

