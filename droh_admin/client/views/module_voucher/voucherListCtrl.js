angular
  .module("myApp")
  .controller("VoucherListCtrl", function(
    $filter,
    $localStorage,
    $scope,
    $http,
    $location,
    $routeParams,
    commonService,
    $cookies,
    $mdDialog
  ) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var API_VOUCHER = PREFIX + "/api/voucher/";
    var LIST_VOUCHER = API_VOUCHER + "list";

    $scope.init = function() {
      $scope.headers = {
        oh_token: $localStorage.token,
        sort: { created_time: -1 },
        limit: 20
      };

      $scope.listStatus = [
        {
          value: true,
          name: "Hoạt Động"
        },
        {
          value: false,
          name: "Không Hoạt Động"
        }
      ];

      $scope.current_page = 1;
      initData($scope.headers, $scope.current_page);
    };

    $scope.create = function() {
      $location.path("/voucher/create");
    };

    $scope.edit = function(item) {
      $location.path("/voucher/" + item._id);
    };
    $scope.viewUseCode = function(item) {
      $location.path("/voucher/users-buy/" + item._id);
    };

    $scope.delete = function(item, index) {
      if (item.active) return error("Không thể xoá dịch vụ đang hoạt động");

      $http({
        method: "DELETE",
        url: API_VOUCHER + item._id,
        data: {
          one_health_msg: {}
        },
        headers: $scope.headers
      }).then(
        function(success) {
          console.log("delete", success);

          $scope.data.splice(index, 1);
        },
        function(err) {
          console.log("err", err);
          error("Có lỗi xảy ra, vui lòng thử lại");
        }
      );
    };

    //filter

    $scope.StatusChange = function(status) {
      if (status == true || status == false)
        return initData($scope.headers, $scope.current_page, status, $scope.startDate, $scope.endDate);
      else {
        delete $scope.headers.active;
        return initData($scope.headers, $scope.current_page, null, $scope.startDate, $scope.endDate);
      }
    };

    $scope.Search = function() {
      if ($scope.startDate && $scope.endDate)
        return initData($scope.headers, 0, $scope.status, $scope.startDate, $scope.endDate);
    };

    $scope.Reset = function() {
      $scope.startDate = null;
      $scope.endDate = null;
      $scope.StatusChange(null);
    };

    function initData(headers, page, active, startDate, endDate) {
      // let queryString = "";
      // if (page) {
      //   queryString += `?page=${page}`;
      // }
      // if (active == true || active == false) {
      //   queryString += `&active=${active}`;
      // }
      // if (startDate && endDate) {
      //   queryString += `&start=${startDate}&end=${endDate}`;
      // }
      if (page) headers["page"] = page;
      if (active == true || active == false) headers["active"] = active;
      if (startDate && endDate) {
        headers["start"] = startDate;
        headers["end"] = endDate;
      } else {
        delete headers["start"];
        delete headers["end"];
      }
      $http({
        method: "GET",
        headers: headers,
        url: LIST_VOUCHER
      }).then(function(success) {
        if (success.data) {
          $scope.data = [];
          $scope.pages = [];
          $scope.data = success.data.one_health_msg.data;
          var page = Math.ceil(success.data.one_health_msg.totals / 20);
          var i = 1;
          while (i <= page) {
            $scope.pages.push(i);
            i++;
          }
          $scope.total_page = $scope.pages.length;
        }
      });
    }

    $scope.SetPage = function(page) {
      $scope.current_page = page;
      initData($scope.headers, page);
    };

    $scope.PreviousPage = function() {
      if ($scope.current_page > 1) {
        $scope.current_page--;
        $scope.SetPage($scope.current_page);
      }
    };

    $scope.NextPage = function() {
      if ($scope.current_page < $scope.total_page) {
        $scope.current_page++;
        $scope.SetPage($scope.current_page);
      }
    };

    function error(error) {
      $mdDialog.show(
        $mdDialog
          .alert()
          .clickOutsideToClose(true)
          .title("Thông báo")
          .textContent(error)
          .ariaLabel("Cảnh báo")
          .ok("Đóng")
      );
    }
  });
