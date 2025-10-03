/**
 * Created by Admin on 5/23/2017.
 */
angular.module("myApp").controller("DoctorDetailController",function ($scope,$http,$location,$routeParams,UserService,ScheduleService,PaymentHistoryService,AccountService,$mdDialog,$cookies) {
    $scope.user =  $cookies.get("user")
    $scope.id = $routeParams.id;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    $scope.scheduleActive = 0;
    $scope.schedule= {
        amount : 0
    }
    // default value
    $scope.accountBalance = 0;

    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

    // inside your app controller
    $scope.images = [];

    // gallery methods
    $scope.methods = {};

// so you will bind openGallery method to a button on page
// to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function(){
        $scope.methods.open();
    };

// Similar to above function
    $scope.closeGallery = function(){
        $scope.methods.close();
    };

    $scope.nextImg = function(){
        $scope.methods.next();
    };

    $scope.prevImg = function(){
        $scope.methods.prev();
    };


    var Init = function () {
        var options = {}
        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.length == 0 ){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Không tìm thấy thông tin bác sĩ')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                console.log(result);
                return;
            }

            $scope.doctor = result.data.one_health_msg[0]


            for (var i = 0; i <   $scope.doctor.doctor_profile.diploma_img.length; i++){
                var diploma_img = $scope.doctor.doctor_profile.diploma_img[i]
                $scope.images.push({
                    id : i,
                    url : diploma_img.url
                })
            }

            if($scope.doctor.doctor_profile.practice_certificate_img)
                $scope.images_pratice_certificate = [{ id : $scope.doctor.doctor_profile.practice_certificate_img._id , url : $scope.doctor.doctor_profile.practice_certificate_img.url  }]



        },options)
        // Get balance Account.
    AccountService.GetAccountByUserID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                /*$mdDialog.show ($mdDialog.alert()
                 .clickOutsideToClose(true)
                 .title('Thông báo')
                 .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                 .ariaLabel('Cảnh báo')
                 .ok('Đóng'));*/
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.accountBalance =result.data.one_health_msg[0].balance;
            }
        })
        //Get payment history
        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo =  "2017-07-02T00:00:00.000Z";

        if ($scope.date_start){
            dateFrom = new Date($scope.date_start);
        }

        if ($scope.date_end){
            dateTo = new Date($scope.date_end);
        }

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id,dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                $scope.payments =result.data.one_health_msg;
                $scope.totalCreditPayment  = function () {
                    var total = 0;
                    if( $scope.payments &&  $scope.payments.length > 0){
                        for (var i =0; i <  $scope.payments.length;i++){
                            total += $scope.payments[i].value;
                        }
                    }

                    return total;
                }
            }
        })

        var optionSchedule = {
            user :  $scope.id
        }

        ScheduleService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                if(result.data.one_health_msg.length >0){
                    $scope.schedule =result.data.one_health_msg[0];
                    if ($scope.schedule.status != -1){
                        $scope.scheduleActive = 1;
                    }
                }
            }
        },optionSchedule)
    }

    Init();

    $scope.RejectDoctor = function (doctor) {

        UserService.AccessDoctor(  $scope.user,doctor._id,3,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $location.path("doctor-list");
        });
    }

    $scope.AcceptDoctor = function (doctor) {
        UserService.AccessDoctor(  $scope.user,doctor._id,2,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $location.path("doctor-list");
        });
    }

    $scope.SubmitDate = function () {
        var options = {
            page : 1
        }
        //Reset value
        $scope.pages = [];
        $scope.statPayment =null;
        $scope.total_page = 0;
        $scope.current_page = 1;

        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo =  "2017-07-02T00:00:00.000Z";
        var date_start = $("#doctor_detail_date_start");
        var date_end = $("#doctor_detail_date_end");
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

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id,dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                $scope.payments =result.data.one_health_msg;
            }
        },options)

        PaymentHistoryService.TotalPaymentHistoryByUserID($scope.id,dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.statPayment =result.data.one_health_msg[0];
            }
        })
        // Load Page Count
        PaymentHistoryService.CountPageByUserIDAndDateRange($scope.id,dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu trang.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log($scope.pages);
            }
        })

    }
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        var options = {
            page :$scope.current_page
        }
        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo =  "2017-07-02T00:00:00.000Z";
        var date_start = $("#doctor_detail_date_start");
        var date_end = $("#doctor_detail_date_end");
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

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id,dateFrom,dateTo,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.one_health_msg ){
                $scope.payments =result.data.one_health_msg;
            }
        },options)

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
            var date_start = $("#doctor_detail_date_start");
            var date_end = $("#doctor_detail_date_end");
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

            PaymentHistoryService.ExportExcelByUserIDAndDateRange($scope.id,dateFrom,dateTo,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                window.open(result.data.one_health_msg.url);
            })

        }catch (ex){
            console.log(ex);
        }
    }
})