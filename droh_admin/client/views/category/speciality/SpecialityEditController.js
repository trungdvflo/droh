/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("SpecialityEditController",function ($scope,$http,$location,$routeParams,SpecialityService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;

    var Init = function () {
        SpecialityService.FindByID($scope.id,function (err,result) {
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

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.speciality = result.data.one_health_msg[0];
            }

        })
    }
    
    Init();
    
    
    $scope.Edit = function (evt,speciality) {
        evt.preventDefault();
        SpecialityService.UpdateByID($scope.id,speciality,function (err,result) {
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

            $location.path("/specialities-list")
        })
    }
})