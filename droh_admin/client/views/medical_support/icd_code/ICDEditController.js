/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("ICDEditController",function ($scope,$http,$location,$routeParams,ICDService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;

    var Init = function () {
        ICDService.FindOneByID($scope.id,function (err,result) {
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
                $scope.icd= result.data.one_health_msg[0];
            }

        })
    }

    Init();

    $scope.Edit = function (evt,icd) {
        evt.preventDefault();
        if($scope.mainForm.$valid){

            ICDService.UpdateByID($scope.id,icd,function (err,result) {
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

                $location.path("/icd");
            })
        }
    }
})