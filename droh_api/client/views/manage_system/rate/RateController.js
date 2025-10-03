/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("RateController",function ($scope,$http,$location,$routeParams,$cookies,UserService,$mdDialog,ConfigService) {
    $scope.userID =  $cookies.get("user");
    $scope.clickSubmit = false;
    
    var Init = function (){
        ConfigService.GetConfig(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.result.length > 0 ){
                $scope.cash_info = result.data.one_health_msg[0].cash_info;
            }
        })
    }

    Init()

    $scope.Save = function (evt,cash_info) {
        evt.preventDefault();
        console.log("From valid: "+ $scope.mainForm.$valid)
        $scope.clickSubmit = true;
        if($scope.mainForm.$valid){
            var data = {
                user : {
                    id : $scope.userID,
                },
                update : {
                    cash_info : cash_info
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
                        console.log(err);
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
    }
});
