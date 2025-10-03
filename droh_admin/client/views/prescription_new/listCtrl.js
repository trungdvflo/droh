angular
  .module("myApp")
  .controller("PrescriptionNewCtrl", function(
    $filter,
    $localStorage,
    $scope,
    $http,
    $location,
    commonService,
    $routeParams,
    PromotionCodeService,
    $cookies,
    $mdDialog
  ) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var API = {
      GET_LIST: PREFIX + "/api/prescription/admin-lists"
    };

    $scope.init = function() {
      $scope.headers = {
        limit: 10,
        page: 1,
        oh_token: $localStorage.token
      };
      $scope.pagingInfo = {
        itemsPerPage: 10,
        offset: 0,
        currentPage: 1,
        totalPage: 1,
        total: 0
      };
      initData($scope.headers);
    };
    $scope.detailPres = function(item) {
      $location.path(`/detail-prescription/${item._id}`);
    };
    $scope.addPres = function() {
      $location.path(`/detail-prescription/add`);
    };

    $scope.getRange = function(num) {
      var arr = [];
      for (var i = num - 2; i <= num + 3; i++) {
        if (i > 0 && i <= $scope.pagingInfo.totalPage) {
          arr.push(i);
        }
      }
      return arr;
    };

    $scope.go2Page = function(page) {
      if (page - 1 < 0) return;
      if (page - 1 >= $scope.pagingInfo.totalPage) return;
      $scope.pagingInfo.currentPage = page;
      $scope.headers.page = page;

      initData($scope.headers, page);
    };

    function initData(headers, page) {
      $http({
        method: "PUT",
        url: API.GET_LIST,
        headers: headers
      }).then(
        function(success) {
          if (success && success.data && success.data.one_health_msg) {
            $scope.result = success.data.one_health_msg;
            $scope.data = $scope.result.data;
            $scope.pagingInfo.totalPage = Math.ceil(
              $scope.result.totals / $scope.result.limit
            );
            $scope.currentPage = page || 1;
          }
        },
        function(err) {
          console.log("Err", err);
        }
      );
    }
  });
