/**
 * Created by Admin on 5/26/2017.
 */
/**
 * Created by Admin on 5/25/2017.
 */

angular.module("myApp").controller("ProfileController",function ($scope,$http,$filter,$location,$routeParams,md5,$mdDialog,$cookies,$timeout,ScheduleService,PaymentHistoryService,AccountService,UserService,SpecialityService,imageService) {
    "use strict";
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = [];
    $scope.selection_specialities = [];
    $scope.isModifyPassword =  false;
    $scope.user =  $cookies.get("user")
    $scope.id = $routeParams.id;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    $scope.scheduleActive = '0';
    $scope.schedule= {
        amount : 0
    }
    
    $scope.error = 0;
    
    // default value
    $scope.accountBalance = 0;


    $scope.id = $routeParams.id;

    for (var i =100;i > 0; i--){
        var beginYear = (new Date).getFullYear();
        $scope.years.push(beginYear - i);
    }

    $scope.ChangeAvatar = function () {
        if ( $scope.myCroppedImage != ''){
            $scope.imgAvatar = $scope.myCroppedImage;
        }
    }

    var handleFileSelect=function(evt) {
        var file=evt.currentTarget.files[0];
        var reader = new FileReader();
        reader.onload = function (evt) {
            $scope.$apply(function($scope){
                $scope.myImage=evt.target.result;
            });
        };
        reader.readAsDataURL(file);
    };
    angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);

    var Init = function () {

        // Load speciality
        SpecialityService.GetAll(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false")
                $scope.error = 1
            if ( result.data.one_health_msg &&  result.data.one_health_msg.length > 0 ){
                $scope.specialities = result.data.one_health_msg;
            }

        })

        var optionQuery = "showPassword=true"
        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $scope.error = 1;
                return;
            }

            if (result.data.one_health_msg[0]){
                $scope.userProfile = result.data.one_health_msg[0];
                if ($scope.userProfile && $scope.userProfile.type == 2){
                    if ($scope.userProfile.doctor_profile && $scope.userProfile.doctor_profile.diploma_img && $scope.userProfile.doctor_profile.diploma_img.length > 0){
                        for (var i = 0;i < $scope.userProfile.doctor_profile.diploma_img.length;i++){
                            var imgUrL =   {
                                id :  $scope.userProfile.doctor_profile.diploma_img[i]._id,
                                url : $scope.userProfile.doctor_profile.diploma_img[i].url,
                                deletable : true
                            }

                            $scope.images_diploma.push(imgUrL);

                        }
                    }

                    if ($scope.userProfile.doctor_profile && $scope.userProfile.doctor_profile.specialities && $scope.userProfile.doctor_profile.specialities.length > 0){
                        for (var i = 0;i < $scope.userProfile.doctor_profile.specialities.length;i++){
                            $scope.selection_specialities.push($scope.userProfile.doctor_profile.specialities[i]._id)
                        }
                    }
                }

                if ($scope.userProfile.birthday){
                    $scope.userProfile.birthday =  $filter('date')($scope.userProfile.birthday, "MM/dd/yyyy");
                }

                if( $scope.userProfile.avatar && $scope.userProfile.avatar.url){
                    $scope.userProfile.avatar.url = $scope.userProfile.avatar.url + "?"+(new Date).getTime();
                }
            }

        },optionQuery)
        // Get balance Account.
        AccountService.GetAccountByUserID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false")
                $scope.error = 1

            if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.accountBalance =result.data.one_health_msg[0].balance;
            }
        })

        var optionSchedule = {
            user :  $scope.id
        }

        ScheduleService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false")
                $scope.error = 1
            if(result.data.one_health_msg ){
                if(result.data.one_health_msg.length >0){
                    $scope.schedule =result.data.one_health_msg[0];
                    if ($scope.schedule.status != -1){
                        $scope.scheduleActive = '1';
                    }
                }
            }
        },optionSchedule)
    }

    Init();

    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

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

    $scope.delete = function(img, cb){
        cb();
    }


    $scope.AddImage = function (event) {
        $timeout(function() {
            angular.element('#imgDiploma').trigger('click');
        }, 50);
    }

    var imgDiplomaChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewDiploma = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.images_diploma.push(imgBase64)
                        console.log($scope.images_diploma);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgDiploma')).on('change',imgDiplomaChange);

    $scope.SpecialityCheckClick = function (specialities) {
        var index_select = $scope.selection_specialities.indexOf(specialities._id)
        if(index_select > -1){
            $scope.selection_specialities.splice(index_select, 1);
        }else {
            $scope.selection_specialities.push(specialities._id);
        }
        console.log($scope.selection_specialities)
    }

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.Edit = function (evt,userProfile) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        $scope.userProfile.birthday = new Date(datetimepicker.val());
        if (userProfile.type == 2){
            userProfile.doctor_profile.specialities = $scope.selection_specialities;
        }

        if( $scope.isModifyPassword){
            userProfile.password = md5.createHash(userProfile.password);
        }

        if ( userProfile.avatar && userProfile.avatar._id){
            userProfile.avatar.id = userProfile.avatar._id;
        }
        var chkDoctorPriority = $('#chkDoctorPriority');
        if (userProfile.type == 2){
            if(chkDoctorPriority.prop('checked')){
                userProfile.priority = (new Date()).getTime();
            }else {
                userProfile.priority = 1;
            }
        }




        if(userProfile.type == 2){
            if (userProfile.doctor_profile.diploma_img ){
                console.log("original diploma img : %s",userProfile.doctor_profile.diploma_img.length)
                console.log("original add img : %s",$scope.images_diploma.length)
                var img_diploma = []
                if ($scope.images_diploma.length == 0){
                    userProfile.doctor_profile.diploma_img = img_diploma;
                }else{
                    for ( var i =0; i < userProfile.doctor_profile.diploma_img.length;i++){
                        for (var j =0;j < $scope.images_diploma.length;j++){
                            if (userProfile.doctor_profile.diploma_img[i]._id  == $scope.images_diploma[j].id){
                                console.log(userProfile.doctor_profile.diploma_img[i]._id )
                                img_diploma.push(userProfile.doctor_profile.diploma_img[i]._id);
                                $scope.images_diploma.splice(j,1);
                                break;
                            }
                        }
                    }
                    userProfile.doctor_profile.diploma_img = img_diploma;
                }
                console.log(img_diploma);
                console.log("diploma img : %s",userProfile.doctor_profile.diploma_img.length)
                console.log("diploma img  add : %s", $scope.images_diploma.length)

            }
        }




        UserService.UpdateByID($scope.id,userProfile,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi khi thêm bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            var doctorInfo =  result.data.one_health_msg;
            if (!doctorInfo || !doctorInfo._id){
                return;
            }
            // Upload Avatar
            if ($scope.imgAvatar != ''){
                imageService.Create($scope.imgAvatar,1,doctorInfo._id,function (err,result) {
                    if(err || !result.data || !result.data.result || result.data.result == "false"){
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi upload avatar.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                        if(err){
                            console.log(err);
                        }
                        return;
                    }

                    for(var i =0; i < $scope.images_diploma.length;i++){
                        console.log("diploma %s", i + 1);
                        $timeout(imageService.Create($scope.images_diploma[i].url,3,doctorInfo._id,function (err,result) {
                            if(err){
                                console.log(err);
                                return
                            }
                        }), 500);

                    }

                    $location.path("/doctor-list");
                })
            }else {
                for(var i =0; i < $scope.images_diploma.length;i++){
                    console.log("diploma %s", i + 1);
                    $timeout(imageService.Create($scope.images_diploma[i].url,3,doctorInfo._id,function (err,result) {
                        if(err){
                            console.log(err);
                            return
                        }
                    }), 500);

                }


                if ($scope.userProfile.birthday){
                    $scope.userProfile.birthday =  $filter('date')($scope.userProfile.birthday, "MM/dd/yyyy");
                }


                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Cập nhật thông tin thành công.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            }

        })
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

    $scope.ChangeStatus = function () {

        //alert($scope.doctor.status);
        //alert($scope.scheduleActive.toString());
    }
    /*
     * Accept/Disable Amount Schedule
     */
    $scope.AcceptStatus = function () {
        if($scope.schedule && $scope.schedule.status){
            var status = -1
            //alert($scope.scheduleActive.toString());
            if ($scope.scheduleActive.toString() == '1') {
                status = 1;
            }
            if($scope.schedule && $scope.schedule._id){
                ScheduleService.UpdateStatusAndAmount($scope.user,$scope.schedule._id,status,$scope.schedule.amount,function (err,result) {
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


                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Cập nhật thành công.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }

                })
            }
        }
    }
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        var options = {
            page :$scope.current_page
        }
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