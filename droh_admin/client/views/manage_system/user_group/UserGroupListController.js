/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("UserGroupListController",function ($scope,$http,$location,$routeParams,UserService,$mdDialog,GroupUserService ) {
    $scope.groups_user = [];

    var Init = function () {
        GroupUserService.GetAll(function (err,result) {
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

            if(result.data.one_health_msg){
                $scope.groups_user = result.data.one_health_msg
            }
        })
    }

    Init();

    $scope.Edit = function (group) {
        $location.path("/user-group-edit/" + group._id)
    }

    $scope.AccessPermission = function(){
        $location.path("/user-group-permission");
    }
});
