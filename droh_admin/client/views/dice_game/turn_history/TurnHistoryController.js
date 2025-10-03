angular.module("myApp").controller("TurnHistoryController", function ($scope, $localStorage, $http, $mdDialog, commonService, constant, $timeout) {
  let format = "DD/MM/YYYY";
  let DICE_GAME_HISTORY = "/dice-game/history";

  $scope.limit = commonService.perpage;
  $scope.permission = commonService.getPermission() || [];
  $scope.list_user = [];
  $scope.filterBy = "";
  $scope.filterBys = [
    {
      value: "Quà tặng",
      key: "gift"
    },
    {
      value: "Câu chúc",
      key: "wishes"
    },
    {
      value: "Tất cả",
      key: ""
    }
  ]

  $scope.Search = async function (evt, page, exportType = "") {
    let params = {}; // refundType: $scope.selectedRefundType 
    let dateFrom = angular.element("#dateFrom").val();
    let dateTo = angular.element("#dateTo").val();

    $scope.current_page = page;
    params.page = page || 1;
    params.limit = $scope.limit;

    if (dateFrom && dateFrom != ""){
      params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
    }
    if (dateTo && dateTo != ""){
      params.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();
    }

    if ($scope.inputPhone) {
      params["username"] = $scope.inputPhone;
    }

    if ($scope.filterBy) {
      params.filterBy = $scope.filterBy;
    }

    $http({
      url: DICE_GAME_HISTORY,
      method: "GET",
      params: params
    }).then(success => {
      let data = commonService.Success(success);
      CallPage(data.count, $scope.limit);
      $scope.list = data.list;

      // if ($scope.list && $scope.list.length !== 0) {
      //   for (let i = 0; i < $scope.list.length; i++) {
      //     let item = $scope.list[i];
      //     if (item.gift_data) {
      //       item.isGift = true;
      //     }
      //   }
      // }

    });

    $timeout(function(){
      $scope.Search(null, 1);
    },constant.TIME_REFESH_DATA)
  };

  $scope.IS_HIGHT_LIGHT = function (is_gift) {
    if (is_gift) {
      return "info";
    }
    return "";
  }

  $scope.resetPage = function () {
    $scope.list = [];
  };

  $scope.init = function () {
    $scope.type   = "";
    $scope.status = "";
    $scope.level  = "";
    $scope.Search(null, 1);
  };

  $scope.Submit = function (evt) {
    evt.preventDefault();
    $scope.current_page = 1;
    $scope.Search(null, 1, null, true);
  };

  $scope.Clear = function () {
    $scope.importData = [];
    $scope.diffRecords = [];
    $scope.importCount = 0;
  };

  $scope.Export = function (url, params, exportType) {
    return new Promise((resolve) => {
      params.export = exportType;
      if (Array.isArray(params.invoiceType)) {
        params.invoiceType = JSON.stringify(params.invoiceType);
      }
      let exportURL = url + "?";
      let symbol = "";
      for (let key in params) {
        exportURL += symbol + key + "=" + params[key];
        symbol = "&";
      }
      return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
    })
  }

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
  }

});