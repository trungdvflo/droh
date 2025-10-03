angular
  .module("myApp")
  .controller("AdvertisementController", function (
    $filter,
    $localStorage,
    $scope,
    $http,
    $location,
    commonService,
    $mdDialog
  ) {
    const PREFIX = commonService.PREFIX_SERVER_URL;
    const GET_LIST_URL = `${PREFIX}/retrive-epay-data/trans-by-user/`;
    const GET_TRANS_URL = `${PREFIX}/retrive-epay-data/detail`;
    // var LIST_PROMOTION = PREFIX + "/qc/list",
    //   API_DELETE_PROMOTION = PREFIX + "/api/promotion/delete/";

    //init
    $scope.init = function () {
      $scope.headers = {
        oh_token: $localStorage.token
      };
      $scope.listStatus = [{
          value: "true",
          key: "Hoạt động"
        },
        {
          value: "false",
          key: "Không hoạt động"
        }
      ];
      $scope.filter = {
        phoneNumber: ""
      };
      // getList($scope.headers, ($scope.current_page = 1));
      // getConfigedData();
    };

    $scope.create = function () {
      $location.path("/advertisement/create");
    };

    $scope.setShowNumber = function () {
      let url = GET_CONFIGED_URL;
      $http({
        method: "PUT",
        url,
        data: {
          one_health_msg: {
            show_number: $scope.showNumber
          }
        },
        headers: $scope.headers
      }).then(
        function (success) {
          console.log("=======> TEST", success);
          if (success.data && success.data.one_health_msg) {
            $scope.showNumber = success.data.one_health_msg.showNumber;
          }
        },
        function (err) {
          console.log("err", err);
        }
      );
    };

    $scope.edit = function (data) {
      $location.path("/advertisement/" + data._id);
    };

    $scope.viewUseCode = function (item) {
      $location.path("/use-promotion/" + item._id);
    };

    $scope.showContentServicetype = function (type) {
      return showContentServicetype(type);
    };

    $scope.countUsedCode = function (codes) {
      var count = 0;
      codes.forEach(element => {
        if (element && element.isUsed) count++;
      }, this);
      return count;
    };

    $scope.showDiscount = function (item) {
      var text = "";
      switch (item.discountType) {
        case "amount": {
          text = $filter("currency")(item.discount, "", "") + " VNĐ";
          break;
        }
        case "percent": {
          text = item.discount + ` %`;
          break;
        }
      }
      return text;
    };

    $scope.delete = function (item, index) {
      if (item.used || $scope.countUsedCode(item.promotionCodes))
        return error("Không thể xoá khuyến mãi đang được sự dụng");

      if (item.active) return error("Không thể xoá dịch vụ đang hoạt động");

      $http({
        method: "DELETE",
        url: API_DELETE_PROMOTION + item._id,
        data: {
          one_health_msg: {}
        },
        headers: $scope.headers
      }).then(
        function (success) {
          $scope.data.splice(index, 1);
        },
        function (err) {
          console.log("err", err);
          error("Có lỗi xảy ra, vui lòng thử lại");
        }
      );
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

    function showContentServicetype(type) {
      var text = "";
      switch (type) {
        case "video": {
          text = "Video Call";
          break;
        }
        case "chat": {
          text = "Chat với bác sĩ";
          break;
        }
        case "service": {
          text = "Dịch vụ";
          break;
        }
        case "prescription": {
          text = "Toa thuốc";
          break;
        }
        case "paraclinical": {
          text = "Cận lâm sàn";
          break;
        }
        case "appointment": {
          text = "Lịch hẹn";
          break;
        }
        case "referal": {
          text = "Mã giới thiệu";
          break;
        }
        case "schedule_appointment": {
          text = "Đặt khám bệnh viện";
          break;
        }
        case "other": {
          text = "Khác";
          break;
        }
      }
      return text;
    }

    $scope.showNo = function (no) {
      if ($scope.current_page) return no + $scope.current_page * 10;
      else return no;
    };

    $scope.SetPage = function (page) {
      $scope.current_page = page;
      const fetchUrl = `${GET_LIST_URL}${$scope.filter.phoneNumber}?page=${
        $scope.current_page
      }`;
      fetchData(fetchUrl, $scope.headers);
    };

    $scope.PreviousPage = function () {
      if ($scope.current_page > 1) {
        $scope.current_page--;
        $scope.SetPage($scope.current_page);
      }
    };

    $scope.NextPage = function () {
      if ($scope.current_page < $scope.total_page) {
        $scope.current_page++;
        $scope.SetPage($scope.current_page);
      }
    };

    $scope.Search = function () {
      $scope.current_page = 1;
      const fetchUrl = `${GET_LIST_URL}${$scope.filter.phoneNumber}?page=${
        $scope.current_page
      }`;
      fetchData(fetchUrl, $scope.headers);
    };

    $scope.getDetail = function (item) {
      console.log("item", item);
      $http({
        method: "POST",
        url: GET_TRANS_URL,
        headers: $scope.headers,
        data: {
          one_health_msg: {
            transID: item.transID,
            createdDate: item.createdAt
          }
        }
      }).then(
        function (success) {
          // console.log("=========> TRANS INFO", success);
          // if (success.data && success.data.one_health_msg) {
          return $mdDialog
            .show({
              templateUrl: "/client/views/manage_system/payments/epay/popup_detail.html",
              locals: {},
              controller: function (scope, locals) {
                scope.detail = success.data.one_health_msg.data;
                // scope.detail = {
                //   ID: "2199664",
                //   transID: "fb67b2ca85db7a60f30684970fe15cfd",
                //   bank: "Vietinbank",
                //   amount: "30,000.00",
                //   currency: "VND",
                //   fee: "0",
                //   merchantFee: "0",
                //   date: "8/05/2019 7:44:11 a.m.",
                //   status: "I",
                //   period: "1"
                // };
                scope.init = function (scope) {};

                scope.selectTemplate = function (item) {
                  scope.export_template = item.key;
                  scope.close();
                };

                scope.close = function () {
                  if (scope.export_template) {
                    $mdDialog.hide(scope.export_template);
                  } else {
                    $mdDialog.hide();
                  }
                };
              }
            })
            .then(function (template) {
              console.log("=======> THEN SHOW POPUP !");
            });
          // }
        },
        function (err) {
          console.log("err", err);
        }
      );
    };

    function getFilterQuery() {
      let result = "";
      if (
        $scope.filterQuery.date_start &&
        $scope.filterQuery.date_start !== ""
      ) {
        result +=
          result.indexOf("?") >= 0 ?
          `&start_date=${convertStringToDate(
                $scope.filterQuery.date_start
              )}` :
          `?start_date=${convertStringToDate(
                $scope.filterQuery.date_start
              )}`;
      }
      if ($scope.filterQuery.date_end && $scope.filterQuery.date_end !== "") {
        result +=
          result.indexOf("?") >= 0 ?
          `&end_date=${convertStringToDate($scope.filterQuery.date_end)}` :
          `?end_date=${convertStringToDate($scope.filterQuery.date_end)}`;
      }
      if ($scope.filterQuery.status && $scope.filterQuery.status !== "") {
        result +=
          result.indexOf("?") >= 0 ?
          `&status=${$scope.filterQuery.status}` :
          `?status=${$scope.filterQuery.status}`;
      }
      return result;
    }

    function convertStringToDate(str) {
      let dateString = "";
      let dateArray = str.split("/");
      if (dateArray.length === 3) {
        dateString = `${dateArray[2]}/${dateArray[1]}/${dateArray[0]}`;
      }
      return dateString;
    }

    function getList() {
      const fetchUrl = `${GET_LIST_URL}${$scope.filter.phoneNumber}`;
      // console.log("======> test data", fetchUrl, $scope);
      fetchData(fetchUrl, $scope.headers);
    }

    function getConfigedData() {
      let url = GET_CONFIGED_URL;
      $http({
        method: "GET",
        url,
        headers: $scope.headers
      }).then(
        function (success) {
          if (success.data && success.data.one_health_msg) {
            $scope.showNumber = success.data.one_health_msg.showNumber;
          }
        },
        function (err) {
          console.log("err", err);
        }
      );
    }

    function fetchData(url, headers = {}) {
      $http({
        method: "GET",
        url,
        headers
      }).then(
        function (success) {
          // console.log("========> RESPONSE DATA", success);
          $scope.pages = [];
          if (success.data) {
            $scope.data = success.data.one_health_msg.data;
            const page = Math.ceil(success.data.one_health_msg.total / 20);
            let i = 1;
            while (i <= page) {
              $scope.pages.push(i);
              i++;
            }
            $scope.total_page = $scope.pages.length;
          }
        },
        function (err) {
          console.log("err", err);
        }
      );
    }
  });