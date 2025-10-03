/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("ParaclinicalDetailController",function ($scope,$http,$location,$routeParams,ParaclinicalService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;

    var Init = function () {
       ParaclinicalService.GetDetail($scope.id,function (err,result) {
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
                $scope.prescription = result.data.one_health_msg[0];
            }

        })
    }

    Init();

})
