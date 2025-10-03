/**
 * Created by Admin on 5/9/2017.
 */

angular.module("myApp").factory('httpService', function($q, $cookies,$location) {
    console.log(new Date);
    console.log($cookies.get("user"));
    return {
        request: function(config) {
            config.headers['token'] = 'onehealth_sysadmin';
            if ($cookies.get("user")) {
                return config;
            } else {
                console.log($location.url())
                if ($location.url() != "/"){
                    return $q.reject({
                        status: 401
                    });
                }
                return config;
            }
        },
        responseError: function(rejection) {
            if (rejection.status === 401) {
                window.location.href = "#!/"
            }
            return $q.reject(rejection);
        }
    };
});
