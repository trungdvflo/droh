/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("UserGroupEditController",function ($scope,$http,$location,$cookies,$routeParams,UserService,$mdDialog,GroupUserService,RoleService) {
    $scope.clickSubmit = false
    $scope.id  = $routeParams.id;
    $scope.userID =  $cookies.get("user");
    $scope.group = {};
    $scope.group_types = [
        {
            id : 1,
            name : "Nhà quản trị"
        },
        {
            id : 2,
            name : "Bác sĩ"
        },
        {
            id  : 3,
            name : "Bệnh nhân"
        },
        {
            id : 4,
            name : "Nhân viên"
        }
    ]

    var Init = function () {
        RoleService.GetAll(function (err,result) {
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

            $scope.roles = result.data.one_health_msg;

        })

        GroupUserService.FindByID($scope.id,function (err,result) {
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

            if(result.data.one_health_msg.length > 0){
                $scope.group = result.data.one_health_msg[0];
            }

        })


    }

    Init();

    $scope.Save = function (evt,group) {
        evt.preventDefault();
        console.log("From valid: "+ $scope.mainForm.$valid)
        $scope.clickSubmit = true;
        if($scope.mainForm.$valid){
            var data = {
                user : {
                    id : $scope.userID
                },
                group : $scope.group
            }
            GroupUserService.UpdateByID($scope.id,data,function (err,result) {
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

                $location.path("/user-group");
            })
        }
    }
});
