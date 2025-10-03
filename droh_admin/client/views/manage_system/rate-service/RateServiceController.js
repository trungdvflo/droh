/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("RateServiceController",function ($scope, $cookies, $mdDialog, ConfigService) {
    $scope.userID =  $cookies.get("user")
    $scope.clickSubmit = false
    $scope.service_info = {};
    $scope.itemTypes = [
        {key: 'laboratory', id: 1, value: 'Xét nghiệm'},
        {key: 'surgery',id: 2, value: 'Phẫu thuật'},
        {key: 'radiology',id: 3,   value: 'Chẩn đoán hình ảnh'},
        {key: 'service',id: 4, value: 'Dịch vụ'},
        {key: 'x_ray',id: 5,   value: 'X-quang'},
        {key: 'endoscopy',id: 6,   value: 'Nội soi'},
        {key: 'ultra_sound',id: 7, value: 'Siêu âm'},
        {key: 'bed',id: 8, value: 'Giường'},
        {key: 'consultation',id: 10,   value: 'Khám'},
        {key: 'drug',id: 11,   value: 'Thuốc'},
        {key: 'material',id: 12,   value: 'Vật tư'},
        {key: 'tdcn_dt',id: 13,value: 'Điện tim'},
        {key: 'tdcn_dn',id: 9, value: 'Điện não'},
        {key: 'tdcn_tntl',id: 14,  value: 'TN tâm lý'},
        {key: 'tdcn_lgtl',id: 15,  value: 'Thang LG'},
        {key: 'ct',id: 16, value: 'CT'},
        {key: 'mri',id: 17,value: 'MRI'},
        {key: 'dy',id: 18, value: 'Đông y'},
        {key: 'vltl',id: 19,   value: 'Vật lý trị liệu'},
        {key: 'tdcn_dc',id: 20,value: 'Điện cơ'},
        {key: 'blood',id: 22,  value: 'Máu'},
        {key: 'minor_surgery',id: 23,  value: 'Tiểu phẫu'},
        {key: 'deltal',id: 24, value: 'Nha'},
        {key: 'vehicle',id: 25,value: 'Xe'},
        {key: 'obstetrical',id: 26,value: 'Sản'},
        {key: 'procedure',id: 27,  value: 'Thủ thuật'},
        {key: 'emergency',id: 28,  value: 'Cấp cứu'},
        {key: 'consultation_package',id: 29,   value: 'Gói khám'},
        {key: 'discount',id: 30,   value: 'Giảm giá'},
        {key: 'vaccine',id: 32,value: 'Vaccine'},
        {key: 'service_package',id: 33,value: 'Dịch vụ dạng gói'},
        {key: 'drug_dy',id: 34,value: 'Thuốc Đông Y'}
    ];
    
    var Init = function() {
        ConfigService.GetConfig(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show(
                    $mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng')
                )
                if(err)
                    console.log(err)
                return
            }

            if(result.data.result.length > 0 && result.data.one_health_msg[0].service_info) {
                $scope.service_info = result.data.one_health_msg[0].service_info
            }
        })
    }

    $scope.Save = function (evt) {
        var percent_valid = true;
        for (var item in $scope.service_info){
            if($scope.service_info[item] < 0 || $scope.service_info[item] > 100) percent_valid = false;
        }
        if(!percent_valid) alert("Cài đặt % không hợp lệ. Tỉ lệ không vượt quá 100"); return;

        evt.preventDefault();
        $scope.clickSubmit = true;
        var data = {
            user : {
                id : $scope.userID,
            },
            update : {
                service_info : $scope.service_info
            }
        }

        ConfigService.UpdateConfig(data,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.error(err);
                }
                return;
            }

            $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Thay đổi thành công.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        })
    }
    
    Init()   
});
