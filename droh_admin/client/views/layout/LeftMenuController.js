/**
 * Created by Admin on 5/9/2017.
 */
angular
  .module("myApp")
  .controller("LeftMenuController", function(
    $rootScope,
    $cookies,
    aclService,
    $storageService,
    $mdDialog
  ) {
    //$scope.rule = null;
    $rootScope.permissions = [];
    $mdDialog.hide();
    var getPermissions = function() {
      var ps = $storageService.getSessionStorage("permission_by_user");
      /*if( ! $.isEmptyObject(ps) ) {
            $rootScope.permissions = ps;
            return;
        }*/
      var user = $cookies.get("user");
      return aclService.getPermissionsByUser({
        id: user,
        limit: 500
      }, function(
        result
      ) {
        var permissions = result.data && result.data.one_health_msg;
        if ($.isEmptyObject(permissions)) permissions = [];
        $rootScope.permissions = permissions;
        $storageService.setSessionStorage(
          "permission_by_user",
          $rootScope.permissions
        );
      });
    };
    getPermissions();
    /*
    if($cookies.get('permission')){
        console.log($cookies.get("permission"));
        $scope.permission = JSON.parse($cookies.get("permission")) ;
        if($scope.permission.rules && $scope.permission.rules.length > 0){
            for (var i =0;i < $scope.permission.rules.length;i++){
                var rule = $scope.permission.rules[i];
                console.log(rule);
                if(rule.controller && rule.controller == "LeftMenuController"){
                    $scope.rule = rule;
                    break;
                }
            }
        }
        console.log("Rules ");
        console.log($scope.rule);
    }
    console.log("Rules Access");
    console.log($scope.rule);
    // Check Rule Controller
    if (!$scope.rule || !$scope.rule.allow){
        $location.path("/deny");
        //return;
    }else{
        $scope.showMenu =[]
        if($scope.rule.menu && $scope.rule.menu.length > 0){
            for (var i=0;i < $scope.rule.menu.length;i++){
                if($scope.rule.menu[i].name && $scope.rule.menu[i].allow == 1){
                    $scope.showMenu.push($scope.rule.menu[i].name.toString().toLowerCase());
                }
            }
        }

        console.log("Access menu");
        console.log($scope.showMenu);
    }
*/
  });