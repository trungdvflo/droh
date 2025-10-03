angular.module("myApp").controller("PermissionController",
    function ($scope, $location, $timeout, $route, $storageService, commonService) {

        $scope.tmpl = $route.current.params.tmpl || 'list';
        if($scope.tmpl=='page')
            $scope.tmpl = 'list'
        $scope.item = {};
        $scope.items = [];
        $scope.searchvalue = '';
        $scope.addedMessage = false;
        
        var methods = [
            { id : 'GET', text : 'GET' },
            { id : 'POST', text : 'POST' },
            { id : 'PUT', text : 'PUT' },
            { id : 'DELETE', text : 'DELETE' },
            { id : 'PATCH', text : 'PATCH' }
        ]
        
        $scope.save = function () {
            var data = $scope.item;
            commonService.sendRequestWithPermission('manage_system.permissions.add', data, 'permissions', 'POST', function (result) {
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
            $scope.pagingSearch(0, searchvalue);
        }
        
        $scope.pagingSearch = function (currentPage, searchvalue) {
            var searchValue = searchvalue.replace(/^\s+|\s+$/g, '');
            //if (searchValue.length < 2)
            //    return;
            var params = {
                searchvalue: searchValue,
                page: currentPage,
                sort: {}
            }
            if($scope.sort)
                params['sort'][$scope.sort.field] = (($scope.sort.direction=='up') ? -1 : 1);
            commonService.sendRequestWithPermission('manage_system.permissions.list',params, 'permissions/search', 'POST', function (result) {
                $scope.items = result.data.one_health_msg;
                $scope.totalitem = result.data.params.totalitem;
                $scope.paging = commonService.setPagination('/#!/permissions/page', $scope.totalitem);
                $scope.paging.curpage = currentPage;
            });
        }

        $scope.edit = function (item) {
            $storageService.setLocalStorage('itempermission', item)
            $location.path("/permissions/edit")
        }

        $scope.update = function () {
            var item = $storageService.getLocalStorage('itempermission');
            var updateitem = $scope.item;
            var data = {
                finditem: {_id: item._id},
                updateitem: updateitem
            }
            commonService.sendRequestWithPermission('manage_system.permissions.update',data, 'permissions/' + item._id, 'PUT', function (result) {
                $scope.addedMessage = result.data.result;
                $storageService.setLocalStorage('itempermission', $scope.item);
            });
        }

        $scope.remove = function (item) {
            if (!confirm('Bạn muốn xóa "' + item.name + '" ?'))
                return false;
            var items = $scope.items;
            commonService.sendRequestWithPermission('manage_system.permissions.remove', {}, 'permissions/' + item._id, 'DELETE', function (result) {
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

        $scope.toogleSelect = function(item) {
            var idx = $scope.selectedPermission.indexOf(item._id);
            if (idx > -1) {
              $scope.selectedPermission.splice(idx, 1);
            } else {
              $scope.selectedPermission.push(item._id);
            }
        }
        
        $scope.getItemByPage = function (pageNumber) {
            var searchValue = $scope.searchvalue.replace(/^\s+|\s+$/g, '');
            if (searchValue.length < 2)
                return;
            var params = {searchvalue: searchValue};
            params = commonService.addGlobalParam(params);
            commonService.sendRequestWithPermission('manage_system.permissions.list', 'permissions/page/'+pageNumber, 'POST', function (result) {
                $scope.items = result.data.one_health_msg;
            });
        }
        
        $scope.toggleDisplay = function($event, permission_id) {
            var data = {
                finditem: {_id: permission_id},
                updateitem: { show : $event.target.checked }
            }
            commonService.sendRequestWithPermission(
                'manage_system.permissions.update',data, 
                'permissions/' + permission_id, 'PUT', function (result) {});
        }
        
        $scope.toggleActive = function($event) {
            $($event.target).toggleClass('active');
        }
        
        $scope.doSort = function(elem) {
            commonService.doSort(elem, function(data) {
                $scope.sort = data;
                $scope.pagingSearch(0, $scope.searchvalue);
            });
        };

        var getAll = function () {
            $scope.search('');
        }

        var resetItem = function () {
            $scope.item = {
                alias: "",
                name: "",
                description: "",
                route: "",
                show: "",
                method: "GET"
            }
        }
    
        function assignEvent() {
            $('.permission-method').select2({data:methods}).on('change', function(){
                var $me = $(this)
                $timeout(function(){ $scope.item.method = $me.select2('data')[0].id }, 11)
            })
        }
        
        // Excute
        resetItem()
        switch ($scope.tmpl) {
            case 'list':
                getAll()
            break
            case 'edit':
                $scope.item = $storageService.getLocalStorage('itempermission')
                $timeout(function(){
                    $('.permission-method').select2({data:methods}).val($scope.item.method).trigger('change.select2')
                }, 33)
            break
            case 'addnew':
                $storageService.setLocalStorage('itempermission', '')
            break
        }
        $timeout(assignEvent, 22)
    })
