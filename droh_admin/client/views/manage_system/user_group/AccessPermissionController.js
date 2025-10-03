/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("AccessPermissionController", function ($scope, $http, $location, $routeParams, RoleService, UserService, $mdDialog, GroupUserService) {
    $scope.groups_user = [];

    console.log("Access controller !!!!");

    var Init = function () {
        GroupUserService.GetAll(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi cập nhật dữ liệu.').ariaLabel('Cảnh báo').ok('Đóng'));
                
                if (err) {
                    console.log(err);
                }
                return;
            }

            console.log("Group user service !!!");
            if (result.data.one_health_msg) {
                $scope.groups_user = result.data.one_health_msg
            }
        })

        RoleService.GetAll(function (err, result) {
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


            console.log("Role service service !!!");
            if (result.data.one_health_msg) {
                $scope.roles = result.data.one_health_msg
            }

            setSelected()
        })
    }

    Init();

    var setSelected = function () {
        try{
        var selecteds = [];
        console.log($scope.groups_user)
        for (var i = 0; i < $scope.groups_user.length; i++) {
            selecteds[$scope.groups_user[i]._id] = [];
            if ($scope.groups_user[i].connections){
                for (var j = 0; j < $scope.groups_user[i].connections.length; j++) {
                    selecteds[$scope.groups_user[i]._id][$scope.groups_user[i].connections[j].item] = true;
                }
            }
           
        }

        //console.log("selected",selecteds);
        $scope.selecteds = selecteds;
        }catch(ex){
            console.log(ex);    
        }
    }

    $scope.Edit = function (group) {
        $location.path("/user-group-edit/" + group._id)
    }

    $scope.toggleSelect = function ($event, group_id, role_id) {
        //alert("select");
        console.log(group_id, role_id, $event.target.checked);

        GroupUserService.AccessRole(group_id,role_id,{ push: $event.target.checked },function(err,result){})
        /*commonService.    n('acl.update.role.permission', { push: $event.target.checked }, 
            'acl/update/' + role_id + '/' + permission_id, 'POST', function (result) {});*/
    }

    $scope.toggleActive = function ($event) {
        //    console.log($event.target)
        //alert("active");
        $($event.target).toggleClass('active');
    }


    // Execute
    //setSelectedItems();

});
