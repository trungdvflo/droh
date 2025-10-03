/**
 * Created by Admin on 5/23/2017.
 */
angular.module("myApp").controller("DoctorDetailController",function ($scope,$http,$location,$routeParams,UserService,$mdDialog,$cookies) {
    $scope.user =  $cookies.get("user")
    $scope.id = $routeParams.id;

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



        },options)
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
})