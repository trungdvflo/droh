/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("PrescriptionEditController",function ($scope,$http,$location,$routeParams,PrescriptionService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.orginalPrescriptionStatus = null;
    $scope.showCancel = false;
    $scope.listStatus = [
        {
            key : "Chờ xác nhận",
            value : 1,
        },
        {
            key : "Mới tạo",
            value : 2
        },
        {
            key : "Xác nhận thanh toán(Trả trước)",
            value : 3
        },
        {
            key : "Xác nhận thanh toán(Trả sau)",
            value : 4
        },
        {
            key : "Chờ giao hàng",
            value : 5
        },
        {
            key : "Hoàn thành",
            value : 6   
        },
        {
            key : "Huỷ",
            value : 7,
        },
        {
            key : "Hoàn tiền",
            value : 8
        }
    ]
    $scope.showComplete = true;

    $scope.Rebind = function(){
        $scope.prescription.status++;
    }

    $scope.Init = function () {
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
                $scope.orginalPrescriptionStatus =$scope.prescription.status;
                $scope.selectedStatus = $scope.prescription.status;
                CheckStatusAllow($scope.prescription.status,$scope.prescription.payment_type)
                var prescription = $scope.prescription;
                if(prescription){
                    if (prescription.status <= 5){
                        $scope.showCancel = true;
                    }

                    if (prescription.status  >= 7 || prescription.status <= 2){
                        $scope.showComplete = false
                    }

                    if (prescription.order_status && prescription.order_status == "shipped" && prescription.payment_type != 1){
                        $scope.showComplete = false;
                    }
                }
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

    var CheckStatusAllow = function(status,payment_type){
        var listStatus = $scope.listStatus;
        switch(status){
            case 1:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value !== 1){
                        listStatus[i].disable = true;
                    }
                }        
                break;
            case 2:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value == 2 || item.value == 7){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;
            case 3:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value == 3 || item.value == 5 || item.value == 7){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;
            case 4:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value == 4 || item.value == 5 || item.value == 7){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;
            case 5:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value == 5 || item.value == 7 || item.value == 6){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;
            case 6:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value ==  6){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;    
            case 7:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value ==  7 || (item.value == 8 && payment_type == 1)){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;    
            case 8:
                for(var i =0;i < listStatus.length;i++){
                    var item = listStatus[i]
                    if (item.value ==  8 ){
                        listStatus[i].disable = false;
                    }else{
                        listStatus[i].disable = true;
                    }
                }
                break;    
        }
        
    }

    //Init();
    // Event
    $scope.Save = function (evt,prescription) {
        evt.preventDefault();
        if (prescription.status){
            PrescriptionService.UpdateStatus(prescription._id,prescription.status,function (err,result) {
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

                if (result.data.one_health_msg){
                    $location.path("/prescription-list");
                }

            })
        }
    }

    // Status Change Event
    $scope.StatusChange = function(prescription){
        var selectedStatus = parseInt($scope.selectedStatus);
        if (prescription.status == 7 && selectedStatus < 7 ){
            $mdDialog.show ($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Không thể thay đổi sang trạng thái này.')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
        }

    
        if(selectedStatus == 6 && prescription.payment_type == 2){
            $mdDialog.show ($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Khi bạn xác nhận trạng thái này thì hóa đơn sẽ chuyển về hoàn thành. Hãy chắc chắn đã nhận tiền..')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
        }


    }

    // Update Status
    $scope.UpdateStatus = function(evt,prescription){
        evt.preventDefault();
        var listStatus = $scope.listStatus;
        
        CheckStatusAllow(prescription.status,prescription.payment_type)
        var isAllowUpdate = false;
        if ($scope.orginalPrescriptionStatus == $scope.selectedStatus){
            $location.path("/prescription-list");
            return;
        }

        for(var i=0;i < listStatus.length;i++){
            if ( parseInt($scope.selectedStatus) == listStatus[i].value  && listStatus[i].disable != true){
                isAllowUpdate = true;
                break;
            }
        }

        if (isAllowUpdate){ 
            PrescriptionService.UpdateStatus(prescription._id, parseInt($scope.selectedStatus) ,function (err,result) {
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

                if (result.data.one_health_msg){
                    $location.path("/prescription-list");
                }

            })
        }else{

            $mdDialog.show ($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Xảy ra lỗi cập nhật dữ liệu.')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
        }
    }

    $scope.PrescriptionSuccess = function (evt,prescription) {
        evt.preventDefault();
        PrescriptionService.UpdateStatus(prescription._id,6,function (err,result) {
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

            if (result.data.one_health_msg){
                $location.path("/prescription-list");
            }
        })
    }

    $scope.PrescriptionCancel = function (evt,prescription) {
        evt.preventDefault();
        var isAllowUpdate = false;
        if ($scope.prescription.status === 2 || $scope.prescription.status == 3 || $scope.prescription.status == 4){
            isAllowUpdate = true;
        }else if ($scope.prescription.status == 5 && (
            $scope.prescription.order_status == "draft" ||
            $scope.prescription.order_status == "processing" ||
            $scope.prescription.order_status == "on-hold" ||
            $scope.prescription.order_status == "shipped" 
        )){
            isAllowUpdate = true;
        }
        
        if (isAllowUpdate){
            PrescriptionService.UpdateStatus(prescription._id,7,function (err,result) {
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

                if (result.data.one_health_msg){
                    $location.path("/prescription-list");
                }

            })
        }else{
            $mdDialog.show ($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Không thể huỷ toa thuốc.')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
        }

    }
})