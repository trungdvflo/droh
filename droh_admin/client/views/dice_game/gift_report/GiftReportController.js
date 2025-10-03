angular.module("myApp").controller("GiftReportController", function ($scope, $localStorage, $http, $mdDialog, commonService, constant) {
  let format = "DD/MM/YYYY";
  var GET_LIST_GIFT = "/dice-game/gift";
  let DICE_GAME_GIFT_DETAIL = "/dice-game/gift/get-user-by-gift/:gift_id";

  $scope.limit = commonService.perpage;
  $scope.permission = commonService.getPermission() || [];
  $scope.list_user = [];
  $scope.list_status = [
    {
      value: "Hoạt động",
      key: true
    },
    {
      value: "Ẩn",
      key: false
    },
    {
      value: "Tất cả",
      key: ""
    }
  ]

  $scope.list_level = [
    {
      value: "Chuột xám",
      key: 'CHUOT_XAM'
    },
    {
      value: "Chuột đồng",
      key: 'CHUOT_DONG'
    },
    {
      value: "Chuột bạc",
      key: 'CHUOT_BAC'
    },
    {
      value: "Chuột vàng",
      key: 'CHUOT_VANG'
    },
    {
      value: "Chuột kim cương",
      key: 'CHUOT_KIM_CUONG'
    },
    {
      value: "Tất cả",
      key: ""
    }
  ];

  $scope.list_type = [{
    value: "Qùa tặng",
    key: 'NORMAL'
  },
  {
    value: "Khuyến mãi",
    key: 'PROMOTION'
  },
  {
    value: "Phiếu quà tặng Urbox",
    key: 'URBOX'
  },
  {
    value: "Tất cả",
    key: ""
  }
  ]

  $scope.Search = function (evt, page, getReport = false) {
    var params = {
      limit: $scope.limit,
      page: page || 1,
    }
    if ($scope.type && $scope.type != "") params.type = $scope.type;
    if ($scope.level && $scope.level != "") params.level = $scope.level;
    if ($scope.hasOwnProperty('status')) params.status = $scope.status;

    $http({url: GET_LIST_GIFT,method: 'GET',params: params}).then(suc => {

      let data = commonService.Success(suc, true);
      if (!suc.data)
        return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

      if (!suc.data.result == 'false')
        return alert(suc.data.error.message)

      if (data && data.list) {
        $scope.list = data.list || [];
        $scope.count = data.count || 0;
        CallPage($scope.count, $scope.limit)
      }

    });
  }


  $scope.init = function () {
    $scope.type   = "";
    $scope.status = "";
    $scope.level  = "";
    $scope.Search(null, 1);
  };

  $scope.Submit = function (evt) {
    evt.preventDefault();
    $scope.current_page = 1;
    $scope.Search(null, 1);
  };
  
  $scope.Clear = function () {
    $scope.importData = [];
    $scope.diffRecords = [];
    $scope.importCount = 0;
  };

  $scope.Detail = function (id) {
    $mdDialog
      .show({
        templateUrl: "client/views/dice_game/gift_report/gift_report_detail.html",
        locals: { id: id, },
        controller: function (scope, locals) {
          let id = locals.id;

          Detail(id);

          function Detail(id) {
            $http({ url: DICE_GAME_GIFT_DETAIL.replace(":gift_id", id) }).then(success => {
              let data = commonService.Success(success);
              scope.list = data;
            })
              .catch(msg => {
                console.log(`Error ${{ msg }}`);
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi lấy thông tin người chơi.').ariaLabel('Cảnh báo').ok('Đóng'));
              });
          }

          scope.close = function () { $mdDialog.hide(); };
        }
      })
      .finally(() => {
        $scope.Search(null, 1);
      });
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