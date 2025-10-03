/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("ScheduleEditController",function ($scope,$http,$location,$cookies,ProvinceService,DistrictService,ScheduleService,ConfigService,$routeParams,$mdDialog) {
    $scope.user = $cookies.get("user");
    $scope.id = $routeParams.id;
    var options = {}
    var Init = function () {
        ProvinceService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.provinces = result.data.one_health_msg;
        })

        ScheduleService.FindByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.schedule = result.data.one_health_msg[0];
            if($scope.schedule.province){
                $scope.province = $scope.schedule.province;
                if($scope.province){
                    DistrictService.FindByProvince($scope.province.province_id,function (err,result) {
                        if(err || !result.data || !result.data.result || result.data.result == "false"){
                            $mdDialog.show ($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if(err){
                                console.log(err);
                            }
                            return;
                        }

                        $scope.districts = result.data.one_health_msg;
                    })
                }

            }
        },options)
    }

    Init();

    $scope.ChangeProvice = function () {
        if($scope.province){
            DistrictService.FindByProvince($scope.province.province_id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.districts = result.data.one_health_msg;
            })
        }
    }
});
