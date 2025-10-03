/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("ServiceReportController",function ($scope,$http,$location,$cookies,PaymentHistoryService,$routeParams,$mdDialog) {
    $scope.userID =  $cookies.get("user");
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    $scope.serviceReport = {
        total_credit : 0,
        total_money : 0,
        count : 0
    }
    $scope.services = [
        {
            key : "Video",
            value : 1
        },
        {
            key : "Chat",
            value : 2
        },
        {
            key : "Toa thuốc",
            value : 3
        },
        {
            key : "Cận lâm sàn",
            value : 5
        },
        {
            key : "đặt khám",
            value : 7
        },
        {
            key : "Thanh toán dịch vụ",
            value : 8
        }
    ]

    var options = {
        page : 1
    }

    var Init = function (){
        // Render JS Lib
        PaymentHistoryService.ReportServiceByDateRange(function (err,result) {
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
                $scope.serviceReport = result.data.one_health_msg[0]
            }
        },options)

        // Transaction
        PaymentHistoryService.ReportServiceTransaction(function (err,result) {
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
        PaymentHistoryService.CountServiceTransactionByDateRange(function (err,result) {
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
            dateTo = new Date(strDateEnd).toISOString();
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

        options.fromDate = dateFrom;
        options.toDate = dateTo;

        Init()
    }

    $scope.Search = function(evt){
        evt.preventDefault();
        options.search = $scope.search_value;
        Init();
    }

    // paging function
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = $scope.current_page;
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

        Init()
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

    $scope.ServiceChange =  function(){
        if ($scope.serviceSelected){
            options.service = $scope.serviceSelected;
        }

        Init();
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

            var url = PaymentHistoryService.ExportExcelServiceTransactionByDateRange(options)

            window.open(url,"_blank");

        }catch (ex){
            console.log(ex);
        }
    }

});
