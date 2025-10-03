angular.module("myApp").factory ('aclService',function (commonService) {
    return {
        getPermissions: function (callback) {
             // If allow saving permissions in browser
            // we can get from local and no need below
            commonService.sendRequestWithPermission('manage_system.permissions.list',{}, 'acl/permissions', 'GET', function(result){
                //if(result.data.one_health_msg==true)
                callback(result.data.one_health_msg);
            });
        },
        getPermissionsByUser: function (user, callback) {
            commonService.sendRequestWithPermission('manage_system.permissions.list', user, 'acl/get-permissions-by-user', 'POST', function (result) {
                callback(result);
            });
        },
        hasPermission: function (permission, callback) {
            commonService.sendRequestWithPermission('manage_system.permissions.list',{}, 'acl/permission/'+permission, 'GET', function(result){
                if(result.data.one_health_msg==true)
                    callback(result);
            });
        },
        attachPermissionToGroup: function (permission, group) {},
        detachPermissionFromGroup: function (permission, group) {},
        attachGroupToRole: function (group, role) {},
        detachGroupFromRole: function (group, role) {},
    }
})