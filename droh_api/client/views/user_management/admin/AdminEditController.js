/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("AdminEditController",function ($scope,$filter,$http,$location,$routeParams,$timeout,md5,$cookies,UserService,imageService,$mdDialog) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = [];
    $scope.selection_specialities = [];
    $scope.isModifyPassword = false;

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

        var optionQuery = "showPassword=true"
        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu bệnh nhân.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg[0]){
                $scope.admin = result.data.one_health_msg[0];

                if( $scope.admin.avatar && $scope.admin.avatar.url){
                    $scope.admin.avatar.url = $scope.admin.avatar.url + "?"+(new Date).getTime();
                }
            }

        },optionQuery)

    }

    Init();

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.Update = function (evt,admin) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        if ($scope.userForm.$valid){
            if ( admin.avatar && admin.avatar._id){
                admin.avatar.id = admin.avatar._id;
            }
            if( $scope.isModifyPassword) {
                admin.password = md5.createHash(admin.password);
            }
            UserService.UpdateByID($scope.id,admin,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi khi cập nhật thông tin bệnh nhân.')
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