angular.module('AuthServices', ['ngResource', 'ngStorage'])
    .factory('Auth', function($resource, $rootScope, $sessionStorage, $q){

        /**
         *  User profile resource
         */
        var Profile = $resource('/api/profile', {}, {
            login: {
                method: "POST",
                isArray : false
            }
        });

        var Login = function (username,password,callback) {
            var data = {
                one_health_msg : {
                    username :username,
                    password : password
                }
            }

            $http({
                method : "POST",
                url : "users/login?webAdmin=true",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }

        var GetPermission = function (groupId,callback){
            try{
                var url = "/permissions/group/"+groupId;
                $http({
                    method :"GET",
                    url : url
                }).then(function Success(res) {
                    console.log(res);
                    callback(null,res);
                },function fail(err) {
                    console.log(err);
                    callback(err);
                });
            }catch (ex){
                callback(ex);
            }
        }

        var auth = {};

        /**
         *  Saves the current user in the root scope
         *  Call this in the app run() method
         */
        auth.init = function(){
            if (auth.isLoggedIn()){
                $rootScope.user = auth.currentUser();
            }
        };

        auth.login = function(username, password){
            return $q(function(resolve, reject){
                Profile.login({username:username, password:password}).$promise
                    .then(function(data) {
                        $sessionStorage.user = data;
                        $rootScope.user = $sessionStorage.user;
                        resolve();
                    }, function() {
                        reject();
                    });

                Login(username,password,function (err,result) {
                    if(err || !result.data || !result.data.result || result.data.result == "false"){
                        reject();
                        return;
                    }

                    $sessionStorage.user = result.data.one_health_msg._id;
                    $rootScope.user = $sessionStorage.user;
                    if(!result.data.one_health_msg.group){
                        reject();
                        return;
                    }
                    GetPermission(result.data.one_health_msg.group._id,function (err,result) {
                        if(err || !result.data || !result.data.result || result.data.result == "false"){
                            reject();
                            return;
                        }

                        $sessionStorage.permission = result.data.one_health_msg[0];
                        $rootScope.permission = $sessionStorage.permission;
                        resolve();
                    })

                })
            });
        };


        auth.logout = function() {
            delete $sessionStorage.user;
            delete $rootScope.user;
            delete $sessionStorage.permission;
            delete $rootScope.permission;
        };


        auth.checkPermissionForView = function(view) {
            if (!view.requiresAuthentication) {
                return true;
            }

            return userHasPermissionForView(view);
        };


        var userHasPermissionForView = function(view){
            if(!auth.isLoggedIn()){
                return false;
            }

            if(!view.permissions || !view.permissions.length){
                return true;
            }

            return auth.userHasPermission(view.permissions);
        };


        auth.userHasPermission = function(permissions){
            if(!auth.isLoggedIn()){
                return false;
            }

            var found = false;
            angular.forEach(permissions, function(permission, index){
               /* if ($sessionStorage.user.user_permissions.indexOf(permission) >= 0){
                    found = true;
                    return;
                }*/

                for(var i=0;i < $sessionStorage.permission.rules.length;i++){
                    var rule = $sessionStorage.permission.rules[i];
                    
                }
            });

            return found;
        };

        auth.currentPermission = function(){
            return $sessionStorage.permission;
        };


        auth.currentUser = function(){
            return $sessionStorage.user;
        };


        auth.isLoggedIn = function(){
            return $sessionStorage.user != null;
        };


        return auth;
    });