/**
 * Created by Admin on 5/9/2017.
 */

angular
  .module('myApp')
  .factory('httpService', function($q, $cookies, $sessionStorage, $localStorage, $storageService, $location) {
    // console.log(new Date);
    // console.log($cookies.get("user"));

    if ($cookies.get('user')) {
      var user = $cookies.get('user');
      var currrentDate = new Date();
      var expireDate = new Date(currrentDate.getTime() + 60 * 1000 * 60); // expire 60 p
      expireDate.setDate(expireDate.getDate());
      // Setting a cookie
      $cookies.put('user', user, {
        expires: expireDate
      });
    }

    function showLoading() {
      $('.processing-modal').show();
    }

    function hideLoading() {
      $('.processing-modal').hide();
    }
    return {
      request: function(config) {
        //config.headers['token'] = 'onehealth_sysadmin';
        //config.headers['oh_token'] = $sessionStorage.token;
        // console.log("oh_token", $localStorage.token);
        var token = $localStorage.token || $sessionStorage.token;
        config.headers['oh_token'] = token;
        // console.log("config", config);
        if ($cookies.get('user') && token) {
          return config;
        } else {
          if ($location.url() != '/') {
            //$location.path("/");
            return $q.reject({
              status: 401
            });
          }
          return config;
        }
        //showLoading()
      },
      response: function(response) {
        /*if (response){
                console.log("response data ===",response.data);
            }*/
        //hideLoading()
        if (
          response &&
          response.data &&
          response.data.result == 'false' &&
          response.data.error &&
          response.data.error.code
        ) {
          console.log(response.data.error.description);
          if (response.data.error.code === 'U025') {
            alert('Bạn đang thiếu quyền truy cập vui lòng liên hệ admin để mở.')
          }
          if (response.data.error.code === '007') {
            window.location.href = '#!/';
            $location.path('/');
            //return $q.reject(response);
            return $q.reject();
          }
          // Show dialog error
          return response || $q.when(response);
        } else {
          return response || $q.when(response);
        }
      },
      responseError: function(rejection) {
        if (rejection.status === 401) {
          window.location.href = '#!/';
          $location.path('/');
        }
        return $q.reject(rejection);
      }
    };
  });
