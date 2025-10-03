angular
  .module("myApp")
  .controller("ListBuyVoucherCtrl", function($localStorage, $scope, $http, commonService, $routeParams, $mdDialog) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var LIST_EXCHANGE = PREFIX + "/api/exchange/voucher/user_list/";
    var LIST_EXCHANGE_PROMOTION = PREFIX + "/api/exchange/voucher/user_list/promotion/";
    var API_DETAIL = PREFIX + "/api/voucher/";
    const GIFT_STATUS = "/urbox/gift-status/";

    //init
    $scope.init = function() {
      $scope.voucherId = $routeParams.id;
      $scope.headers = {
        oh_token: $localStorage.token,
        limit: 20,
        skip: 0,
        sort: { created_time: -1 }
      };
      $scope.current_page = 1;
      getList($scope.headers, $scope.voucherId);
    };

    $scope.showDateUse = function(dates) {
      var time = null;

      console.log("typeof", typeof dates);

      for (var element in dates) {
        if (dates[element] && dates[element].type == "use code") time = dates[element].time;
      }

      if (time) return moment(time).format("DD-MM-YYYY HH:mm");
      else return "";
    };

    $scope.SetPage = function(page) {
      $scope.current_page = page;
      getList($scope.headers, $scope.voucherId, page);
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

    $scope.giftStatus = function(item) {
      const { urBoxVoucher } = item;
      const { cart } = urBoxVoucher;
      $http({
        method: "GET",
        url: PREFIX + GIFT_STATUS + cart.id,
        headers: {
          oh_token: $localStorage.token
        }
      }).then(
        function(success) {
          console.log("suc", success);
          $mdDialog
            .show({
              locals: {
                data: success.data
              },
              templateUrl: "client/views/module_voucher/gift_info.html",
              controller: function(scope, locals) {
                const { data } = locals;
                const giftInfo = data.one_health_msg.data;
                scope.giftInfo = giftInfo;
                if (giftInfo.done !== 1) {
                  scope.errMess = giftInfo.msg;
                }
                console.log("scope", scope);
              }
            })
            .then(
              () => {
                console.log("then");
              },
              deny => {
                console.log("deny", deny);
              }
            );
        },
        function(err) {
          console.log("err", err);
        }
      );
    };

    function getList(headers, voucherId, page, isExport = false) {
      $http({
        method: "GET",
        url: API_DETAIL + voucherId,
        headers: headers
      }).then(
        function(success) {
          // console.log('suc', success)
          if (success.data) {
            console.log(success.data);
            $scope.promotion = success.data.one_health_msg;
          }
        },
        function(err) {
          console.log("err", err);
        }
      );

      if (page) headers["page"] = page;

      $http({
        method: "GET",
        url: LIST_EXCHANGE + voucherId,
        params : { isExport : isExport },
        headers: headers
      }).then(
        function(success) {
          // console.log('???', success)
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
        },
        function(err) {
          console.log("err", err);
        }
      );
    }

    $scope.ExportExcel = function (promotion) {
     
      
      // data.forEach(item => {
      //   dataExcel.data.list.push({
      //     'username': item.buyer.username,
      //     'name': item.buyer.last_name + ' ' + item.buyer.first_name,
      //     'created_time': item.created_time,
      //     'updated_time': item.updated_time[0].time,
      //     'voucher_title': item.voucher.title
      //   })
      // });
      $http({ method: "GET", url: LIST_EXCHANGE_PROMOTION + promotion.promotionId }).then(
        function (success) {
          let list = success.data.one_health_msg.list;
          let route = "/ex/bytemplatedata";
          let url = commonService.LIST_EXCHANGE_PROMOTION + route;
          if (!list || list.length === 0) {
            $mdDialog.show($mdDialog.alert({ clickOutsideToClose: true, title: 'Thông báo', textContent: 'Chưa có dữ liệu vui lòng thủ lại.', ariaLabel: 'Cảnh báo', ok: 'Đóng' }));
            return false;
          }
          if (success.data) {
            let dataExcel = {
              data: { list: list },
              template: 'USER_USE_VOUCHER'
            }
            
            $http({ url: url, method: 'POST', data: dataExcel, headers: { 'Content-type': 'application/json' }, responseType: 'arraybuffer' }).then(res => {
              if (res.status !== 200) {
                scope.errorHandle = { type: 'error', message: 'Lỗi tải file. Vui lòng thử lại.' };
                return false;
              }
              let file_name = res && res.config && res.config.data && res.config.data.template ? res.config.data.template : '';
              return Export(res.data, file_name);
            }).catch(err => {
              console.log(err);
              $mdDialog.show($mdDialog.alert({ clickOutsideToClose: true, title: 'Thông báo', textContent: 'Lỗi tải file vui lòng thử lại.', ariaLabel: 'Cảnh báo', ok: 'Đóng' }))
            });
          }
        },
        function (err) {
          console.log("err", err);
        }
      );
    }

    function Export (data, file_name) {
      var a = document.createElement("a");
      document.body.appendChild(a);
      a.style = "display: none";
      var blob = new Blob([data], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
      var objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = file_name;
      a.click();
      window.URL.revokeObjectURL(objectUrl);
      // return window.open(objectUrl);
    }
  });
