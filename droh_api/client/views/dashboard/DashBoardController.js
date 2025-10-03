/**
 * Created by Admin on 7/3/2017.
 */
angular.module("myApp").controller("DashBoardController",function ($scope,$http,$location,$routeParams,PrescriptionService,PaymentHistoryService,QuestionService,UserService,CallHistoryService,$cookies,$mdDialog) {
    $scope.prescriptionCount  = 0;
    $scope.questionCount = 0;
    $scope.userCount = 0;
    $scope.callCount = 0;
    $scope.totalCashIn = 0;
    $scope.totalParaclinical = 0;
    $scope.totalDrug = 0;
    $scope.dataChart = [];

    var Init = function () {
        var options = {
            type : "day",
            day : (new Date()).getDate(),
            month :  (new Date()).getMonth() + 1,
            year :  (new Date()).getFullYear()
        }

        QuestionService.StatQuestion(options,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.questionCount  = 0;
            if(result.data.one_health_msg && result.data.one_health_msg.count){
                $scope.questionCount = result.data.one_health_msg.count
            }
        })

        PrescriptionService.StatPrescription(options,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg && result.data.one_health_msg.count){
                $scope.prescriptionCount = result.data.one_health_msg.count
            }
        })

        UserService.StatUser(options,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg && result.data.one_health_msg.count){
                $scope.userCount = result.data.one_health_msg.count
            }
        })

        CallHistoryService.StatCallHistory(options,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg && result.data.one_health_msg.count){
                $scope.callCount = result.data.one_health_msg.count
            }
        })

        PaymentHistoryService.TotalCashIn("napas",function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg.length > 0 && result.data.one_health_msg[0].total_cash){
                $scope.totalCashIn = result.data.one_health_msg[0].total_cash
            }
        })

        PaymentHistoryService.TotalCashIn("paraclinical",function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg.length > 0 && result.data.one_health_msg[0].total_cash){
                $scope.totalParaclinical = result.data.one_health_msg[0].total_cash
            }
        })

        PaymentHistoryService.TotalCashIn("drug",function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg.length > 0 && result.data.one_health_msg[0].total_cash){
                $scope.totalDrug = result.data.one_health_msg[0].total_cash
            }
        })

        PaymentHistoryService.CashInStat(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg.length > 0){
                $scope.cashInStat = result.data.one_health_msg[0];
            }
        })

        CallHistoryService.GetTop5DoctorHaveManyCall(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            if(result.data.one_health_msg.length > 0){
                $scope.topDoctor = result.data.one_health_msg;
            }
        })

        PaymentHistoryService.CashInStatMonthsInYear(2017,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg.length > 0){
                for(var i = 0; i < 12;i++){
                    var month = (i+1);
                    var current_month = null;
                    for (var j =0; j < result.data.one_health_msg.length;j++){
                        console.log(result.data.one_health_msg[j]);
                        if(result.data.one_health_msg[j]._id == month ){
                            current_month = month;
                            console.log(result.data.one_health_msg[j].total_in_month)
                            var objMonth = [ month,result.data.one_health_msg[j].total_in_month]
                            $scope.dataChart.push(objMonth)
                        }
                    }

                    if(!current_month){
                        var objMonth = [ month,0]
                        $scope.dataChart.push(objMonth)
                    }
                }

                var divChart = $("#divChart");
                var strOption =  "["
                + "{ data:" + JSON.stringify($scope.dataChart) + ", points: { show: true, radius: 6}, splines: { show: true, tension: 0.45, lineWidth: 5, fill: 0 } }],"
                + "{colors: ['#39B45A'], series: { shadowSize: 3 },xaxis:{font: { color: '#ccc' },position: 'bottom', ticks: [[ 1, 'Jan' ], [ 2, 'Feb' ], [ 3, 'Mar' ], [ 4, 'Apr' ], [ 5, 'May' ], [ 6, 'Jun' ], [ 7, 'Jul' ], [ 8, 'Aug' ], [ 9, 'Sep' ], [ 10, 'Oct' ], [ 11, 'Nov' ], [ 12, 'Dec' ]]},"
                + "yaxis:{ font: { color: '#ccc' } },grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },tooltip: true, tooltipOpts: { content: '%x.1 is %y.4',  defaultTheme: false, shifts: { x: 0, y: 20 } }}"

                console.log(strOption);
                divChart.attr("ui-options",strOption)
                render_ui("divChart");
                console.log($scope.dataChart);
            }
        });
    }

    Init();
})