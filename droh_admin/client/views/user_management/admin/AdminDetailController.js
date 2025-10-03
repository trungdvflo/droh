/**
 * Created by Admin on 6/6/2017.
 */
/**
 * Created by Admin on 5/15/2017.
 */
angular.module("myApp").controller("AdminDetailController",function ($scope,$http,$location,$routeParams,GroupUserService,UserService,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.group_users = [];


    var Init = function () {
        /*Load Group User*/
        var options = {
            showAll : 1,
            role : 1
        }
        GroupUserService.GetAll(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.group_users = result.data.one_health_msg
            }
        },options)

        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu admin.')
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

            $scope.admin = result.data.one_health_msg[0];
            if ($scope.admin.group){
                $scope.groupSelected = $scope.admin.group;
            }
        })
    }

    Init();
})