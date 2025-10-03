/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("OrderDetailController", function ($scope, $http, $location, $routeParams, OrderService, $cookies, $mdDialog) {
    $scope.id = $routeParams.id;
    $scope.listStatus = [{
            key: "Chờ xác nhận",
            value: 1
        },
        {
            key: "Đã xác nhận",
            value: 2
        },
        {
            key: "Bệnh nhân hủy",
            value: 3
        },
        {
            key: "Hủy từ web",
            value: 4
        }, {
            key: "Hoàn thành",
            value: 5
        },
        {
            key: 'Huỷ từ his',
            value: 6
        }
    ]

    var Init = function () {
        OrderService.GetDetail($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.order = result.data.one_health_msg[0];

                $scope.statusSelected = $scope.order.status;
            }

        })
    }

    Init();

    $scope.Save = function () {
        if ($scope.statusSelected == 3 || $scope.statusSelected <= $scope.order.status) {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Bạn không thể thay đổi trạng thái này')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            return;
        }

        OrderService.UpdateStatus($scope.id, $scope.statusSelected, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Cập nhật trạng thái thành công.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));

        })
    }
})