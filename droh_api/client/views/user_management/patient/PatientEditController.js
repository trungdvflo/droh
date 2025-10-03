/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("PatientEditController",function ($scope,$filter,$http,$location,$routeParams,$timeout,md5,$cookies,UserService,imageService,$mdDialog) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = [];
    $scope.selection_specialities = [];
    $scope.isModifyPassword = false;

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
                $scope.patient = result.data.one_health_msg[0];

                if ($scope.patient.birthday){
                    $scope.patient.birthday =  $filter('date')($scope.patient.birthday, "MM/dd/yyyy");
                }

                if( $scope.patient.avatar && $scope.patient.avatar.url){
                    $scope.patient.avatar.url = $scope.patient.avatar.url + "?"+(new Date).getTime();
                }
            }

        },optionQuery)

    }

    Init();

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.Update = function (evt,patient) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        if ($scope.userForm.$valid){
            patient.birthday = new Date(datetimepicker.val());
            if ( patient.avatar && patient.avatar._id){
                patient.avatar.id = patient.avatar._id;
            }
            if( $scope.isModifyPassword) {
                patient.password = md5.createHash(patient.password);
            }

            UserService.UpdateByID($scope.id,patient,function (err,result) {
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

                var patientInfo =  result.data.one_health_msg;
                if (!patientInfo || !patientInfo._id){
                    return;
                }
                // Upload Avatar
                if ($scope.imgAvatar != ''){
                    imageService.Create($scope.imgAvatar,1,patientInfo._id,function (err,result) {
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

                        $location.path("/patient-list");
                    })
                }else {
                    $location.path("/patient-list");
                }

            })
        }
    }
})