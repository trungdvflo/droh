const API_LIST = "/lucky-money/list";
const tableCols = [
  "Người Gửi",
  "Người Nhận",
  "Lời Chúc",
  "Hình Thức",
  "Tổng Tiền",
  "Trạng Thái",
  "Ngày Tạo"
];
const PERPAGE = 20;

function convertStartDate(date) {
  let result;
  date = date.split("+")[0];
  let tempDate = new Date(date);
  tempDate.setHours(0, 0, 0, 1);
  result = tempDate.toISOString();
  return result;
}

function convertEndDate(date) {
  let result;
  date = date.split("+")[0];
  let tempDate = new Date(date);
  tempDate.setHours(23, 59, 59, 59);
  result = tempDate.toISOString();
  return result;
}

angular
  .module("myApp")
  .controller("LuckyMoneyCtrl", function(
    $scope,
    $http,
    $location,
    $routeParams,
    $cookies,
    $mdDialog,
    commonService
  ) {
    $scope.tableCols = tableCols;
    $scope.current_page = 1;
    $scope.list = [];
    $scope.totalRecords = 0;
    $scope.searchValue = "";
    $scope.queryParam = "";
    $scope.serviceTypes = [
      { key: "money", value: "Tiền" },
      { key: "service", value: "Dịch vụ" }
    ];

    function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination(
        $scope.total_page,
        limit,
        3,
        $scope.current_page || 1
      );
      console.log("============>", $scope);
    }

    $scope.phoneChange = function() {
      //alert($scope.phoneSearch)
      if ($scope.phoneSearch.trim() != "") $scope.init();
    };

    $scope.Search = function(evt, page, condition = "") {
      let tempCondi;
      if ($scope.selectType) {
        tempCondi = `${$scope.queryParam}&service_type=${$scope.selectType}`;
      } else {
        tempCondi = $scope.queryParam;
      }
      $http
        .get(
          `${API_LIST}?page=${page}${condition !== "" ? condition : tempCondi}`
        )
        .then(success => {
          let datas = success["data"]["one_health_msg"]["data"] || [];
          let total = parseInt(success["data"]["one_health_msg"]["total"]);
          $scope.totalRecords = total;
          $scope.list = datas;
          CallPage(total, PERPAGE);
        });
    };

    $scope.SearchByParam = function() {
      $scope.current_page = 1;
      let fromDate =
        $scope.date_start && $scope.date_start !== "Invalid date"
          ? convertStartDate($scope.date_start)
          : null; // 2019-01-01T08:58:23+07:00
      let toDate =
        $scope.date_end && $scope.date_end !== "Invalid date"
          ? convertEndDate($scope.date_end)
          : null; // 2019-01-01T08:58:23+07:00
      let condString = "";
      if ($scope.searchValue.trim() !== "") {
        condString += `&search_phone=${$scope.searchValue.trim()}`;
      }

      if (fromDate) {
        condString += `&from_date=${fromDate}`;
      }

      if (toDate) {
        condString += `&to_date=${toDate}`;
      }

      if (condString !== "") {
        $scope.queryParam = condString;
        if ($scope.selectType) {
          $scope.Search(
            null,
            $scope.current_page,
            `${$scope.queryParam}&service_type=${$scope.selectType}`
          );
        } else {
          $scope.Search(null, $scope.current_page, $scope.queryParam);
        }
      } else {
        $scope.queryParam = "";
        if ($scope.selectType) {
          $scope.Search(
            null,
            $scope.current_page,
            `${$scope.queryParam}&service_type=${$scope.selectType}`
          );
        } else {
          $scope.Search(null, $scope.current_page, $scope.queryParam);
        }
      }
    };

    $scope.serviceTypeChanged = function() {
      console.log("ahihi", $scope.selectType);
      if ($scope.selectType) {
        $scope.Search(
          null,
          $scope.current_page,
          `${$scope.queryParam}&service_type=${$scope.selectType}`
        );
      } else {
        $scope.Search(null, $scope.current_page, $scope.queryParam);
      }
    };

    $scope.Search(null, $scope.current_page, $scope.queryParam);
  });
