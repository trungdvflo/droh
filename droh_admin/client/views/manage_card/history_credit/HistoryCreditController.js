/**
 * Created by Admin on 5/9/2017.
 */
const INVOICE_LIST_URL = '/invoices/list';
const EXCHANGE_SOURCE_URL = '/acct-withdraw/exchange-cash-in-source';
const UPDATE_ACCT_WITHDRAW_URL = '/acct-withdraw/:id';
angular.module("myApp").controller("HistoryCreditController", function (
    $scope, 
    $http, 
    $location, 
    $cookies, 
    ConfigService, 
    commonService, 
    HealthService, 
    $routeParams, 
    $mdDialog) {
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_page = 1;
    $scope.limits = 25;
    $scope.thresh_date = moment().subtract(16, 'd').format("YYYY-MM-DD");
    /* -----------------------------    ---- PAGING --------------------------------- */
    $scope.init = function(){
        $scope.list = [];
        $scope.phone = '';
        console.log($scope.thresh_date);
    }

    $scope.reset = function (){
        $scope.list = [];
        $scope.report = {};
    }
    $scope.Search = function(){
        if(!$scope.phone || $scope.phone == ''){
            $scope.error_msg = 'Số điện thoại chưa hợp lệ';
            return false;
        }

        $scope.reset();

        $http({
            method: "GET",
            params: {
                username_user: $scope.phone,
                invoiceType:"top-up",
                page: $scope.current_page,
                limit: $scope.limits
            },
            url: INVOICE_LIST_URL
        }).then(function (result) {
            if (result.data && result.data.result == "true") {
                var data = result.data.one_health_msg;
                CallPage(data.count, $scope.limits);
                //console.log("data == ", JSON.stringify(data));
                $scope.list = data.list;
                $scope.report = data.report;

            }else{
                $scope.error_msg = 'Đã có lỗi xảy ra hoặc không tìm thấy danh sách.'
            }
        })
    }

    $scope.History = function(index){
        $scope.selectedIndex = index;
    }

    $scope.ShowDetaiPopup = function (item) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_card/history_credit/popup_detail.html',
            locals: {
                invoice: item
            },
            controller: function (scope, locals) {
                scope.disabledEditPaid = false;
                scope.invoice = locals.invoice;
                scope.remain = 0;
                scope.new_acct_withdraw = false;
                scope.next_process = false;
                scope.sources = [
                    {
                        name : "Tất cả",
                        key : ""
                    },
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

                scope.UpdateMethod = function(){
                    scope.error_msg = false;
                    console.log("UpdateMethod *** ");
                    console.log("scope.oldSource", scope.oldSource);
                    console.log("scope.newSourve", scope.invoice.cash_in_source);
                    console.log("invoice_id", scope.invoice._id);
                    console.log("reason", scope.reason);
                    if(scope.money == 0){
                        return scope.error_msg = "Số tiền không hợp lệ";
                    }

                    if(!scope.oldSource || !scope.reason){
                        return scope.error_msg = "Kiểm tra lại dữ liệu.";
                    }

                    if(scope.oldSource == scope.invoice.cash_in_source){
                        return scope.error_msg = "Bạn chưa thay đổi hình thức.";
                    }

                    if(!confirm(" Thao tác sẽ được ghi nhận lịch sử. Bạn có chắc chắn muốn thực hiện.")){
                        return false;
                    }
                    $http({
                        method: "POST",
                        data: {
                            invoice_id: scope.invoice._id,
                            cash_in_source_before: scope.oldSource,
                            cash_in_source_after: scope.invoice.cash_in_source,
                            reason: scope.reason
                        },
                        url: EXCHANGE_SOURCE_URL
                    }).then(function (result) {
                        if (result.data && result.data.result == "true") {
                            scope.success_msg = 'Chuyển đổi thành công'
                        }else{
                            scope.error_msg = result.data.error.description || result.data.error.message
                            console.log("scope.error_msg !", scope.error_msg);
                        }
                    })
                }
                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
                }

                function Init() {
                    Detail(scope.invoice.user._id);
                }

                function Detail(id) {
                    $http({
                        url: UPDATE_ACCT_WITHDRAW_URL.replace(":id", id)
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            scope.acct_withdraw = data;
                            
                            scope.oldSource = scope.invoice.cash_in_source;
                        }
                    })
                }

                scope.ChangeSource = function(){
                    ChangeTransferMoney();
                }

                function ChangeTransferMoney(){
                    let {cash, visa_master, atm} = scope.acct_withdraw;
                    scope.new_acct_withdraw = JSON.parse(JSON.stringify(scope.acct_withdraw));
                    let oldSource = scope.oldSource;
                    let newSource = scope.invoice.cash_in_source;
                    let totalCredit = scope.invoice.totalCredit;

                    if(oldSource == 'visa/master') oldSource = 'visa_master';
                    if(newSource == 'visa/master') newSource = 'visa_master';

                    let money = GetTranferMoneyBySource(totalCredit, scope.acct_withdraw[oldSource]);
                    scope.money = money;
                    console.log("oldSource  ****", oldSource);
                    console.log("newSource  ****", newSource);
                    console.log("money *****", money);
                    console.log('scope.acct_withdraw *****', scope.acct_withdraw);
                    scope.new_acct_withdraw[oldSource] = scope.acct_withdraw[oldSource] - money;
                    scope.new_acct_withdraw[newSource] = scope.acct_withdraw[newSource] + money;
                    console.log('scope.acct_withdraw *****', scope.acct_withdraw);
                    console.log('scope.new_acct_withdraw *****', scope.new_acct_withdraw);
                }

                function GetTranferMoneyBySource(totalCredit, acctMoney){
                    if(totalCredit > acctMoney){
                        return acctMoney;
                    }
                    return totalCredit;
                }

            }

        }).finally(() => {
            $scope.Search();
        })
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
    
});
