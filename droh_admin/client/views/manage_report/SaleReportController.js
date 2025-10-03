/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("SaleReportController",function ($scope,$sessionStorage,$http,$location,$cookies,PaymentHistoryService,$routeParams,$mdDialog,$storageService) {
    $scope.userID =  $cookies.get("user") || $sessionStorage.user;
    $scope.permissions = $storageService.getSessionStorage('permission_by_user');
    
    console.log("permissions === ",$scope.permissions)
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    $scope.saleReport = {
        total_credit : 0,
        total_money : 0,
        card_charging : 0,
        atm_charging : 0,
        visa_master_charging : 0,
        accountant_received : 0,
        web_topup : 0,
        oh_card : 0,
        count : 0,
        one_pay_atm : 0,
        one_pay_visa : 0
    }

    $scope.selecteds ={};

    $scope.paymentTypes = [
        {
            value : 1,
            key : "Thẻ ATM"
        },
        {
            value : 5,
            key : "Thẻ cào"
        },
        {
            value : 6,
            key : "Mã khuyến mãi"
        },
        {
            value : 7,
            key : "OH Card"
        },
        {
            value : 8,
            key : "Web topup"
        }
    ]

    var options = {

    }

    var Init = function (){
        PaymentHistoryService.ReportRevenue(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.saleReport = result.data.one_health_msg[0]
            }

        },options)

        // Transaction
        PaymentHistoryService.ReportRevenueTransaction(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.payments = result.data.one_health_msg

                var payments = $scope.payments;
                $scope.selecteds = {};
                for(var i=0 ;i < payments.length;i++){
                    if (payments[i].accountant_received){
                        $scope.selecteds[payments[i]._id.toString()] = true;
                    }
                }

                console.log("$scope.selecteds ", $scope.selecteds);
            }

        },options)
        // Paging
        PaymentHistoryService.CountRevenueTransactionByDateRange(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log($scope.pages);
            }

        },options)
    }

    //Init()
    
    $scope.SubmitDate = function () {
        options = {
            page : 1
        }
        //Reset value
        $scope.pages = [];
        $scope.total_page = 0;
        $scope.current_page = 1;

        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo =  "2017-07-02T00:00:00.000Z";
        var date_start = $("#date_start");
        var date_end = $("#date_end");
        if (date_start.val() > ""){
            var strDateStart = date_start.val();
            dateFrom = new Date(strDateStart).toISOString();
        }

        if (date_end.val() > ""){
            var strDateEnd= date_end.val();
            dateTo = new Date(strDateEnd)
            if(dateTo){
                dateTo = dateTo.toISOString();
            }
        }

        if (!dateFrom || !dateTo){
            $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            if(err){
                console.log(err);
            }
            return;
        }

        var paymentSelected = $scope.paymentSelected;
        if (paymentSelected){
            options.type = paymentSelected;
        }

        var searchValue = $scope.searchvalue;
        if(searchValue && searchValue.toString().trim() != ""){
            options.search = searchValue;
        }

        options.fromDate = dateFrom;
        options.toDate = dateTo;

        /*PaymentHistoryService.ReportRevenue(dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.saleReport = result.data.one_health_msg[0]
            }

        },options)

        // Transaction
        PaymentHistoryService.ReportRevenueTransaction(dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.payments = result.data.one_health_msg
            }

        },options)
        // Paging
        PaymentHistoryService.CountRevenueTransactionByDateRange(dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu thống kê.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log($scope.pages);
            }

        },options)*/
        Init();
    }
    // paging function
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = $scope.current_page
    
        Init();

    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1){
            $scope.current_page --;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.Export = function (evt) {
        try{
            var dateFrom = "2017-07-01T00:00:00.000Z";
            var dateTo =  "2017-07-02T00:00:00.000Z";
            var date_start = $("#date_start");
            var date_end = $("#date_end");
            if (date_start.val() > ""){
                var strDateStart = date_start.val();
                dateFrom = new Date(strDateStart);
            }

            if (date_end.val() > ""){
                var strDateEnd= date_end.val();
                dateTo = new Date(strDateEnd);
            }

            if (!dateFrom || !dateTo){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            var url = PaymentHistoryService.ExportExcelRevenueTransactionByDateRange(options)

            window.open(url);

        }catch (ex){
            console.log(ex);
        }
    }

    $scope.SaleTypeChange = function(){
        options.type = $scope.paymentSelected;
        Init();
    }

    $scope.toggleSelected = function($event,paymentId){
        //alert(paymentId);
        PaymentHistoryService.AccountantCheckReceived(paymentId,$event.target.checked,$scope.userID,function(err,result){});
        Init();
    }

    $scope.toggleActive = function($event){
        $($event.target).toggleClass('active');
    }
});
