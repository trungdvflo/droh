angular.module("myApp").controller("ErrorcodeController",
    function ($scope, $location, $route, $storageService, commonService) {

        $scope.tmpl = $route.current.params.tmpl || 'list';
        $scope.errorcode = {code: '', description: ''};
        $scope.searchvalue = '';
        $scope.addedMessage = false;

        $scope.saveCode = function () {
            commonService.sendRequestWithPermission('manage_system.errorcodes.add', $scope.errorcode, 'errorcode/add', 'POST', function (result) {
                if (result.data.one_health_msg == null) {
                    $scope.existedMessage = true;
                    $scope.addedMessage = false;
                    return;
                }
                $scope.errorcode = {code: '', description: ''};
                $scope.existedMessage = false;
                $scope.addedMessage = true;
            });
        }

        $scope.searchCode = function (searchvalue) {
            var searchValue = searchvalue.replace(/^\s+|\s+$/g, '');
            if (searchValue.length < 3)
                return;
            commonService.sendRequestWithPermission('manage_system.errorcodes.search', {searchvalue: searchValue}, 'errorcode/search', 'POST', function (result) {
                $scope.items = result.data.one_health_msg;
            });
        }

        $scope.editCode = function (item) {
            $storageService.setLocalStorage('errorcodeitem', item);
            $location.path("/errorcode/edit");
        }

        $scope.updateCode = function (item) {
            commonService.sendRequestWithPermission('manage_system.errorcodes.update', $scope.errorcode, 'errorcode/update', 'POST', function (result) {
                $scope.addedMessage = (result.data.one_health_msg == true) ?
                        true : false;
            });
        }

        $scope.removeCode = function (item) {
            if (!confirm('Bạn muốn xóa mã "' + item.code + '" ?'))
                return false;
            var items = $scope.items;
            commonService.sendRequestWithPermission('manage_system.errorcodes.remove', item, 'errorcode/remove', 'POST', function (result) {
                for (var i = 0; i < items.length; i++) {
                    if (items[i].code == item.code) {
                        $scope.items.splice(i, 1);
                        break;
                    }
                }
            });
        }

        $scope.clearFilter = function () {
            $scope.searchvalue = '';
            getAll();
        }

        var getAll = function () {
            commonService.sendRequestWithPermission('manage_system.errorcodes.list', {}, 'errorcode/get-all', 'POST', function (result) {
                if (result.data.one_health_msg) {
                    $scope.items = result.data.one_health_msg;
                }
            });
        }

        // Excute
        if ($scope.tmpl == 'list')
            getAll();
        if ($scope.tmpl == 'edit') {
            $scope.errorcode = $storageService.getLocalStorage('errorcodeitem');
        }
    })
    