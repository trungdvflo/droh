angular.module("myApp").controller("AclController",
    function ($scope, commonService) {

        $scope.permissions = [];
        $scope.roles = false;
        $scope.selecteds = [];
        
        var getAllRoles = function () {
            commonService.sendRequestWithPermission('manage_system.roles.list', {}, 'roles', 'GET', function (result) {
                $scope.roles = result.data.one_health_msg;
                // Set selected item
                if($scope.permissions.length==0)
                    return;

                setSelected();
            });
        }

        var setSelected = function () {
            var selecteds = [];
            for (var i = 0; i < $scope.roles.length; i++) {
                selecteds[$scope.roles[i]._id] = [];
                for (var j = 0; j < $scope.roles[i].connections.length; j++) {
                    selecteds[$scope.roles[i]._id][$scope.roles[i].connections[j].item] = true;
                }

                //console.log("connects lenght",$scope.roles[i].connections.length)
                //console.log("$scope.permissions.length",$scope.permissions.length)
                if($scope.roles[i].connections.length >= $scope.permissions.length){
                    selecteds[$scope.roles[i]._id]['all'] = true;
                }
            }
            $scope.selecteds = selecteds;
        }

        var setSelectedItems = function () {
            // Get all permissions
            commonService.sendRequestWithPermission('manage_system.permissions.list', {limit:2000}, 'permissions', 'GET', function (result) {
                
                var permissions = result.data.one_health_msg;
                //console.log("origin length ", permissions.length);
                for (var i=0;i < permissions.length;i++){
                    if (permissions[i].name && permissions[i].show){
                        $scope.permissions.push(permissions[i])
                    }
                }

                if($scope.roles.length==0)
                    return;
                setSelected();
            });
            getAllRoles();
        }
        
        $scope.toggleSelect = function($event, role_id, permission_id) {
            commonService.sendRequestWithPermission('acl.update.role.permission', { push: $event.target.checked }, 
                'acl/update/' + role_id + '/' + permission_id, 'POST', function (result) {
                   
                });
        }

        $scope.toggleSelectAll = function($event, roleId){
            //alert("select all");
            try{
                commonService.sendRequestWithPermission('acl.update.role.all',{ one_health_msg :  { push: $event.target.checked  }  }, 
                'acl/update/' + roleId + '/all ', 'POST', function (result) {
                    if (result && result.data && result.data.one_health_msg && result.data.one_health_msg.all){
                        $scope.selecteds[roleId]['all'] = true;
                        for (var i=0;i < $scope.permissions.length;i++){
                            $scope.selecteds[roleId][$scope.permissions[i]._id] = true;
                        }
                    }else{
                        $scope.selecteds[roleId]['all'] = false;
                        for (var i=0;i < $scope.permissions.length;i++){
                            $scope.selecteds[roleId][$scope.permissions[i]._id] = false;
                        }
                    }
                    
                });
            }catch(ex){
                console.log(ex);
            }
          
        }
        
        $scope.toggleActive = function($event) {
        //  console.log($event.target)
        //  alert("toggleActive")
            $($event.target).toggleClass('active');
        }
        // Execute
        setSelectedItems();
    })
