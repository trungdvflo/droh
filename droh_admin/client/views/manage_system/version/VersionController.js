angular.module("myApp").controller("VersionController",
    function ($scope, $location, $route, $storageService, commonService, aclService) {
                
        $scope.tmpl = $route.current.params.tmpl || 'list';
        $scope.version = {};
        $scope.searchvalue = '';
        $scope.addedMessage = false;
        
        $scope.save = function(){
            commonService.sendRequestWithPermission('manage_system.versions.add', $scope.version, 'version/add', 'POST', function(result){
                if( result.data.one_health_msg == null ) {
                    $scope.existedMessage = true;
                    $scope.addedMessage = false;
                    return;
                }
                resetItem();
                $scope.existedMessage = false;
                $scope.addedMessage = true;
            });
        }
        
        $scope.search = function(searchvalue){
            var searchValue = searchvalue.replace(/^\s+|\s+$/g, '');
            if(searchValue.length < 2 )
                return;
            commonService.sendRequestWithPermission('manage_system.versions.list', {searchvalue:searchValue}, 'version/search', 'POST', function(result){
                $scope.items = result.data.one_health_msg;
            });
        }
        
        $scope.edit = function(item){
            $storageService.setLocalStorage('itemversion', item);
            $location.path("/version/edit");
        }
        
        $scope.update = function(){
            var item = $storageService.getLocalStorage('itemversion');
            var data = {
                finditem: {
                    app_code: item.app_code,
                    platform: item.platform,
                    type: item.type
                },
                updateitem: $scope.version
            }
            commonService.sendRequestWithPermission('manage_system.versions.update', data, 'version/update', 'POST', function(result){
                $scope.addedMessage = ( result.data.one_health_msg == true ) ?
                    true : false;
                $storageService.setLocalStorage('itemversion', $scope.version);
            });
        }
        
        $scope.remove = function(item){
            if(!confirm('Bạn muốn xóa phiên bản ' + item.app_version + ', nền tảng '+ item.platform +' ?'))
                return false;
            var items = $scope.items;
            commonService.sendRequestWithPermission('manage_system.versions.remove', item, 'version/remove', 'POST', function(result){
                if(result.data.result =! true)
                    return;
                for(var i=0; i<items.length; i++) {
                    if((items[i].app_code == item.app_code) && (items[i].platform == item.platform) ) {
                        $scope.items.splice(i,1);
                        break;
                    }
                }
            });
        }
        
        $scope.clearFilter = function() {
            $scope.searchvalue = '';
            getAll();
        }
        
        var getAll = function(){
            commonService.sendRequestWithPermission('manage_system.versions.update', {}, 'version/get-all', 'POST', function(result){
                if(result.data.one_health_msg[0]) {
                    $scope.items = result.data.one_health_msg[0].versions;
                }
            });
        }
        
        var resetItem = function(){
            $scope.version = {
                url: "https://play.google.com/store/apps/details?id=com.onehealth.DoctorOHApp",
                lastest: 1,
                platform: "android",
                force: 0
            };
        }
        
        // Excute
        resetItem();
        if($scope.tmpl=='list') {
            getAll();
        }
        if($scope.tmpl=='edit') {
            $scope.version = $storageService.getLocalStorage('itemversion');
        }
    })
    