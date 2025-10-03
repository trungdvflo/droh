/**
 * Created by Admin on 5/9/2017.
 */
angular
  .module("myApp")
  .controller("SigninFormController", function(
    $scope,
    $rootScope,
    $http,
    md5,
    $location,
    $routeParams,
    aclService,
    UserService,
    PermissionService,
    $cookies,
    $mdDialog,
    $sessionStorage,
    $localStorage,
    $storageService
  ) {
    $scope.location = $location;
    $scope.loginFail = false;
    $localStorage.$reset();
    //console.log("$sessionStorage.token ",$localStorage.token)
    $scope.login = function() {
      //console.log($scope.user.username);
      var username = $scope.user.username;
      var password = md5.createHash($scope.user.password);
      UserService.Login(username, password, function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        ) {
          $scope.loginFail = true;
          return;
        }

        if (result) {
          if ($cookies.get("user")) {
            $cookies.remove("user");
          }

          if ($cookies.get("permission")) {
            $cookies.remove("permission");
          }

          if (
            result.data.one_health_msg.username &&
            result.data.one_health_msg.username !== ""
          ) {
            const dataByUser = {
              "ungbuou,": [{
                key: "Ung Bướu",
                value: "ung_buou"
              }]
            };
            Object.keys(dataByUser).forEach(key => {
              let arrKey = key.split(",").filter(item => item && item !== "");
              if (arrKey.includes(result.data.one_health_msg.username)) {
                $localStorage.hospitalList = dataByUser[key];
              }
            });
          }

          // console.log(result);
          var currrentDate = new Date();
          var expireDate = new Date(currrentDate.getTime() + 60 * 1000 * 60*24); // expire 60 p
          expireDate.setDate(expireDate.getDate());
          // console.log("cookie expire at:");
          // console.log(expireDate);
          // Setting a cookie
          $cookies.put("user", result.data.one_health_msg._id, {
            expires: expireDate
          });
          // console.log("user id login: %s", $cookies.get("user"));
          $localStorage.userInfo = result.data.one_health_msg;
          $sessionStorage.user = result.data.one_health_msg._id;
          if (result.data.one_health_msg.root)
            $localStorage.isRoot = result.data.one_health_msg.root;
          if (result.data.one_health_msg.doctor)
            $localStorage.doctor = result.data.one_health_msg.doctor;

          if (result.data.one_health_msg.conclusion_permission) {
            $localStorage.conclusion_permission =
              result.data.one_health_msg.conclusion_permission;
          }

          //alert($localStorage.isRoot? true : false);
          if (result.data.result == "true") {
            var userInfo = result.data.one_health_msg;
            $localStorage.token = userInfo.token;
            $sessionStorage.token = userInfo.token;
            aclService.getPermissionsByUser({
                id: $cookies.get("user"),
                limit: 1000
              },
              function(result) {
                var permissions = result.data && result.data.one_health_msg;
                // console.log("=====> permissions", permissions);
                if ($.isEmptyObject(permissions)) permissions = [];
                $rootScope.permissions = permissions;
                // console.error($rootScope.permissions )
                $storageService.setSessionStorage(
                  "permission_by_user",
                  $rootScope.permissions
                );
                if (userInfo && userInfo.group) {
                  // console.log(userInfo.group);

                  if ($sessionStorage.token) {
                    $location.path("/main");
                  }
                } else {
                  $location.path("/main");
                }
              }
            );
            // if (userInfo && userInfo.group) {
            //     console.log(userInfo.group);

            //     //alert($sessionStorage.token);
            //     /*PermissionService.FindOneByGroupID( userInfo.group._id,function (err,result) {
            //         if(err || !result.data || !result.data.result || result.data.result == "false"){
            //             $scope.loginFail = true;
            //             if(err){
            //                 console.log(err);
            //             }
            //             return;
            //         }

            //         if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
            //             $rootScope.permission =  result.data.one_health_msg[0]
            //             console.log("Permission Before Add to Cookie !!!");
            //             console.log(result.data.one_health_msg[0]);
            //             $cookies.put('permission',JSON.stringify(result.data.one_health_msg[0]) , {'expires': expireDate});
            //             console.log("Permission access !!!!");
            //             console.log($cookies.get("permission"))
            //         }

            //         $location.path( "/main" );
            //     })*/
            //     if ($sessionStorage.token) {
            //         $location.path("/main");
            //     }

            // } else {
            //     $location.path("/main");
            // }
          }
        }
      });
    };
  });