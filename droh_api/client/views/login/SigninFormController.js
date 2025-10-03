/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller('SigninFormController', function($scope,$http,md5,$location,$routeParams,UserService,$cookies,$mdDialog) {
        $scope.location = $location;
        $scope.loginFail = false;

        $scope.login = function() {
        console.log($scope.user.username);
        var username = $scope.user.username;
        var password = md5.createHash($scope.user.password);
        UserService.Login(username,password,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $scope.loginFail = true;
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result){
                console.log(result);
                var currrentDate = new Date();
                var expireDate = new Date(currrentDate.getTime() +60*1000*300 );// expire 30 p
                expireDate.setDate(expireDate.getDate());
                console.log("cookie expire at:");
                console.log(expireDate);
                // Setting a cookie
                $cookies.put('user',result.data.one_health_msg._id , {'expires': expireDate});
                console.log("user id login: %s", $cookies.get("user"));

                if (result.data.result == "true"){
                    $location.path( "/main" );
                }
            }
        })
    };
});
