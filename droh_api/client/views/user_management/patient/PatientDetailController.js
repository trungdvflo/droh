/**
 * Created by Admin on 6/6/2017.
 */
/**
 * Created by Admin on 5/15/2017.
 */
angular.module("myApp").controller("PatientDetailController",function ($scope,$http,$location,$routeParams,UserService,$mdDialog) {
    $scope.id = $routeParams.id;

    UserService.FindUserByID($scope.id,function (err,result) {
        if(err || !result.data || !result.data.result || result.data.result == "false"){
            $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Xảy ra lỗi tải dữ liệu khách hàng.')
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
                .textContent('Không tìm thấy thông tin khách hàng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            console.log(result);
            return;
        }

        $scope.patient = result.data.one_health_msg[0];
    })
})