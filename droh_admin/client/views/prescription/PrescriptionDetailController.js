/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("PrescriptionDetailController",function ($scope, $routeParams, PrescriptionService, $mdDialog, commonService) {
    $scope.id = $routeParams.id;

    var Init = function () {
        PrescriptionService.GetDetail($scope.id,function (err,result) {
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
    
         // Get Delivery info 
        PrescriptionService.GetDeliveryInfoByPrescription($scope.id,function(err,result){
            if (err){
                console.log(err);
                return
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.deliveryinfo = result.data.one_health_msg[0];
            }
        })
    }

    Init();
    
    $scope.printElement = function(obj) {
        commonService.printElement(obj);
    };

})