/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("AdminAddController",function ($scope,$filter,$http,$location,$routeParams,$timeout,md5,$cookies,UserService,imageService,$mdDialog) {
    $scope.imgAvatar = '';
    $scope.clickSubmit = false;
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.images_diploma = [];
    $scope.patient = {};

    $scope.id = $routeParams.id;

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
        // Some thing when init
    }

    Init();

    $scope.Add = function (evt,admin) {
        console.log($scope.userForm.$valid);
        $scope.clickSubmit = true;
        evt.preventDefault();
        if ($scope.userForm.$valid){
            admin.password = admin.createHash(doctor.password);
            UserService.Create(admin,1,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi khi thêm người quản trị.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                var adminInfo =  result.data.one_health_msg;
                if (!adminInfo || !adminInfo._id){
                    return;
                }
                // Upload Avatar
                if ($scope.imgAvatar != ''){
                    imageService.Create($scope.imgAvatar,1,adminInfo._id,function (err,result) {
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

                        $location.path("/admin-list");
                    })
                }else {
                    $location.path("/admin-list");
                }

            })
        }
    }
})