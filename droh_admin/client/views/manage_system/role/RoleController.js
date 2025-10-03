angular.module("myApp").controller("RoleController",
    function ($scope, $location, $route, $storageService, commonService, aclService) {

        $scope.tmpl = $route.current.params.tmpl || 'list';
        $scope.item = {};
        $scope.items = [];
        $scope.searchvalue = '';
        $scope.addedMessage = false;
        $scope.selectedPermission = [];

        // Add new
        $scope.save = function () {
            var data = $scope.item;
            data.permissions = $scope.selectedPermission;
            commonService.sendRequestWithPermission('manage_system.roles.add', data, 'roles', 'POST', function (result) {
                if (result.data.one_health_msg == null) {
                    $scope.existedMessage = true;
                    $scope.addedMessage = false;
                    return;
                }
                resetItem();
                $scope.existedMessage = false;
                $scope.addedMessage = true;
            });
        }

        $scope.search = function (searchvalue) {
            var searchValue = searchvalue.replace(/^\s+|\s+$/g, '');
            if (searchValue.length < 2)
                return;
            commonService.sendRequestWithPermission('manage_system.roles.search', {searchvalue: searchValue}, 'roles/search', 'POST', function (result) {
                $scope.items = result.data.one_health_msg;
            });
        }

        $scope.edit = function (item) {
            $storageService.setLocalStorage('itemrole', item);
            $location.path("/roles/edit");
        }

        $scope.update = function () {
            var item = $storageService.getLocalStorage('itemrole');
            var updateitem = $scope.item;
            updateitem.permissions = $scope.selectedPermission;
            var data = {
                finditem: {_id: item._id},
                updateitem: updateitem
            }
            commonService.sendRequestWithPermission('manage_system.roles.update', data, 'roles/' + item._id, 'PUT', function (result) {
                $scope.addedMessage = result.data.result;
                $storageService.setLocalStorage('itemrole', $scope.item);
            });
        }

        $scope.remove = function (item) {
            if (!confirm('Bạn muốn xóa "' + item.name + '" ?'))
                return false;
            var items = $scope.items;
            commonService.sendRequestWithPermission('manage_system.roles.remove', {}, 'roles/' + item._id, 'DELETE', function (result) {
                if (result.data.result != "true")
                    return;
                var arr = items.filter(function (obj) {
                    return (obj._id != item._id)
                });
                $scope.items = arr;
            });
        }

        $scope.clearFilter = function () {
            $scope.searchvalue = '';
            getAll();
        }

        $scope.toogleSelect = function (item) {
            var idx = $scope.selectedPermission.indexOf(item._id);
            if (idx > -1) {
                $scope.selectedPermission.splice(idx, 1);
            } else {
                $scope.selectedPermission.push(item._id);
            }
        }

        var getAll = function () {
            commonService.sendRequestWithPermission('manage_system.roles.list', {}, 'roles', 'GET', function (result) {
                $scope.items = result.data.one_health_msg;
            });
        }

        var getPermissionByRole = function (role) {
            commonService.sendRequestWithPermission('manage_system.permissions.list', {limit:300}, 'roles/permissions/' + role._id, 'GET', function (result) {
                $scope.currentPermissions = result.data.one_health_msg;
                var arr = [];
                for (var i = 0; i < $scope.permissions.length; i++) {
                    for (var j = 0; j < $scope.currentPermissions.length; j++) {
                        if ($scope.currentPermissions[j].item) {
                            if ($scope.currentPermissions[j].item._id == $scope.permissions[i]._id) {
                                $scope.permissions[i].selected = true;
                                arr.push($scope.currentPermissions[j].item._id);
                            }
                        }
                    }
                }
                $scope.selectedPermission = arr;
            });
        }

        var getAllPermissions = function (role) {
            commonService.sendRequestWithPermission('manage_system.permissions.list', {limit:300}, 'permissions', 'GET', function (result) {
                $scope.permissions = result.data.one_health_msg;
                if (role || false) {
                    getPermissionByRole(role);
                }
            });
        }

        var resetItem = function () {
            $scope.item = {
                name: "",
                description: "",
                type: 4,
                status: 1
            };
        }

        resetItem();
        // Excute
        switch ($scope.tmpl) {
            case 'list':
                getAll();
                break;
            case 'edit':
                var item = $storageService.getLocalStorage('itemrole');
                $scope.item = item;
                getAllPermissions(item);
                break;
            case 'addnew':
                $storageService.setLocalStorage('itemrole', '');
                getAllPermissions();
                break;
        }
    })
