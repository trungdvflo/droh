/**
 * Created by Admin on 8/7/2017.
 */
angular.module("myApp").controller('HeaderController', function($scope, $rootScope, $http, $cookies, $location, $storageService, $timeout, $mdDialog) {
    $scope.Logout = function () {
        $cookies.remove("user");
        $cookies.remove("permission");
        $storageService.setSessionStorage('permission_by_user', []);
        $timeout(function(){
            $rootScope.permissions = [];
        }, 100);
        $location.path("/");
        $http({
            url : "/logout",
            method : "GET"
        })
    }
    $mdDialog.hide();
    $scope.Profile = function () {
        $location.path("/profile/" +  $cookies.get("user"));
    }
});
