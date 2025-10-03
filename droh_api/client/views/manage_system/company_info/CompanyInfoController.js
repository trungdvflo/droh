/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("CompanyInfoController",function ($scope,$http,$location,$cookies,$routeParams,UserService,$mdDialog,CompanyInfoService) {
    $scope.userID =  $cookies.get("user");
    $scope.clickSubmit = false;

    var Init = function (){
        CompanyInfoService.GetCompany(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu công ty.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if(result.data.result.length > 0 ){
                $scope.company = result.data.one_health_msg[0];
            }
        })
    }

    Init()

    $scope.Save = function (evt,company) {
        evt.preventDefault();
        console.log("From valid: "+ $scope.mainForm.$valid)
        $scope.clickSubmit = true;
        if($scope.mainForm.$valid){
            var data = {
                user : {
                    id : $scope.userID,
                },
                update : company
            }

            CompanyInfoService.UpdateCompany(data,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu công ty.')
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
