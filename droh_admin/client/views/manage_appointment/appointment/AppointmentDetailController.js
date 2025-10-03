/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("AppointmentDetailController",function ($scope,$http,$location,$routeParams,AppointmentService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.listStatus = [
        {
            key : "Chờ xác nhận",
            value : 1
        },
        {
            key : "Chờ khám",
            value : 2
        },
        {
            key : "Hủy",
            value : 3
        },
        {
            key : "Hoàn thành",
            value : 4
        }
    ]

    var Init = function () {
        AppointmentService.FindByID($scope.id,function (err,result) {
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
                $scope.appointment = result.data.one_health_msg[0];
                $scope.statusSelected = $scope.appointment.status;
            }

        })
    }

    Init();

})
