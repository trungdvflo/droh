/**
 * Created by Admin on 6/30/2017.
 */
var APPLY_PROMO = "/order/:id/promotion"
angular.module("myApp").controller("OrderEditController", function ($scope, $http, $location, $routeParams, OrderService, $cookies, $mdDialog, commonService) {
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
            value: 6,
            disabled: true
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
                console.log(" $scope.order", $scope.order)
                $scope.statusSelected = $scope.order.status;
            }

        })
    }

    $scope.StatusChange = function () {
        if ($scope.statusSelected == 5) {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Khi bạn xác nhận trạng thái này thì hóa đơn sẽ chuyển về hoàn thành. Hãy chắc chắn đã nhận tiền..')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            return;
        }

    }

    Init();

    $scope.Save = function () {
        if (($scope.order.status == 3 && $scope.statusSelected != 3) || $scope.statusSelected == 3 || $scope.statusSelected <= $scope.order.status ||
            ($scope.order.status != 2 && $scope.statusSelected == 5)) {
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

            Init();
        })
    }

    $scope.searchParaclinical = function (paraclinical) {
        $location.path("/paraclinical-edit/" + paraclinical._id)
    }

    $scope.openPopupApplyPromo = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/apply_promo.html',
            locals: {
                data: {
                    service_id: $scope.id,
                    username: $scope.order.user.username
                }
            },
            controller: function ($scope, $rootScope, locals, $localStorage, $http, commonService) {
                var server_API = commonService.PREFIX_SERVER_URL;
                //server_API = "http://localhost:3000"
                $scope.message = "";
                $scope.close = function (e) {
                    $mdDialog.hide()
                }

                $scope.init = function () {
                    // $scope.inputPhone = "";
                    $scope.inputPromoCode = "";
                }

                $scope.save = function () {
                    if ($scope.applyPromo.$valid) {
                        $http({
                            url: server_API + APPLY_PROMO.replace(":id", locals.data.service_id),
                            method: "PUT",
                            data: {
                                one_health_msg: {
                                    username: locals.data.username,
                                    promotion_code: $scope.inputPromoCode
                                }
                            }
                        }).then(success => {
                            var data = commonService.Success(success);
                            if (data)
                                return $scope.close();

                            $scope.message = "Mã code không thể áp dụng";
                        })
                    } else {
                        $scope.message = "Thông tin không chính xác";
                    }

                }
            }
        })

        mdModal.finally(function () {
            Init();
        })
    };

    // register again
    $scope.createAgain = function (order) {
        console.log('pr', order)
        OrderService.CreateAgain(order._id, function () {
            $location.path('/order')
        })
    }

})