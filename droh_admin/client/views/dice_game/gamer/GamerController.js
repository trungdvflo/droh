angular.module("myApp").controller("GamerController", function ($scope, $localStorage, $http, $mdDialog, commonService, constant) {
    let format = "DD/MM/YYYY";
    let DICE_GAME_GAMER_LIST = "/dice-game/gamer";
    let DICE_GAME_GAMER_DETAIL = "/dice-game/gamer/:gamer_id";
    let DICE_GAME_UPDATE = "/dice-game/history/turn-update";
    let DICE_GAME_GAMER_BANNED = "/dice-game/gamer/banned/:gamer_id";

    $scope.limit = commonService.perpage;
    $scope.permission = commonService.getPermission() || [];
    $scope.list_user = [];
    
    $scope.sortBy = 'total_turn';
    $scope.sortByList = [
        {
            key : 'total_turn',
            value : 'Số lượt chơi'
        },
        {
            key : 'most_gift',
            value : 'Số quà tặng'
        }
    ];
  
    $scope.Search = async function (evt, page, exportType = "") {
      let params = { }; // refundType: $scope.selectedRefundType 
      let dateFrom = angular.element("#dateFrom").val();
      let dateTo = angular.element("#dateTo").val();
      
      
      $scope.current_page = page;
      params.page = page || 1;
      params.limit = $scope.limit;
    
      if ($scope.sortBy) {
        params["sortBy"] = $scope.sortBy;
      }
      
      if ($scope.inputPhone) {
        params["username"] = $scope.inputPhone;
      }

      $http({
        url: DICE_GAME_GAMER_LIST,
        method: "GET",
        params: params
      }).then(success => {
        let data = commonService.Success(success);
        CallPage(data.count, $scope.limit);
        $scope.list = data.list;
      });
    };
  
    $scope.resetPage = function () {
      $scope.list = [];
    };
  
    $scope.init = function () {
      $scope.Search(null, 1);
    };
  
    $scope.Submit = function (evt) {
      evt.preventDefault();
      $scope.current_page = 1;
      $scope.Search(null, 1,null, true);
    };
  
    $scope.Clear = function () {
      $scope.importData = [];
      $scope.diffRecords = [];
      $scope.importCount = 0;
    };
    
    $scope.Banned = function (id, username, isBanned) {
      let textAlert = `Bạn có chắc chắn mở tài khoản ${ username } ?`;
      
      if (isBanned) { textAlert = `Bạn có chắc chắn khoá tài khoản ${ username } ?`; }
      
      $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent(textAlert).ariaLabel('Thông báo').ok('Áp dụng').cancel('Đóng')).then(async function () {
        
        $http({ url: DICE_GAME_GAMER_BANNED.replace(":gamer_id", id), method: 'PUT', data: { one_health_msg: { isBanned : isBanned } } }).then(success => {
          let data = commonService.Success(success);
          if (data.error) {
            console.log(`Error ${ data.error }`);
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Áp dụng thất bại. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
          }

          if (data) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Áp dụng thành công.`).ariaLabel('Cảnh báo').ok('Đóng'));
          }
        })
      },function () {
        $mdDialog.hide();
      }).finally(() => {
        setTimeout(() => {
          $scope.Search(null, 1);  
        }, 1000);
      });
    }

    $scope.Detail = function (id) {
      $mdDialog.show({
          templateUrl: "client/views/dice_game/gamer/gamer_detail.html",
          locals: { id: id  },
          controller: function (scope, locals) {
            let id = locals.id;
            scope.permission = commonService.getPermission() || [];
            Detail(id);
            scope.typeUpdateTurn = "NEW";
            scope.typeUpdateTurns = [
              {
                key : "NEW",
                value : "Cộng lượt"
              },
              {
                key : "RESET",
                value : "Trừ lượt"
              }
            ]
            
            scope.Apply = function (turn_ammount, typeUpdateTurn) {
              if (!turn_ammount) {
                return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Vui lòng điển số lượt.').ariaLabel('Cảnh báo').ok('Đóng'));
              }

              if (turn_ammount == 0) {
                return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Số lượt phải > 0.').ariaLabel('Cảnh báo').ok('Đóng'));
              }

              let data = {
                turn_ammount : turn_ammount,
                typeUpdateTurn : typeUpdateTurn,
                user : scope.user
              };
              
              $http({ url: DICE_GAME_UPDATE, data: { one_health_msg: data }, method: 'POST' }).then(success => {
                let data = commonService.Success(success);

                if (data.error) {
                  console.log(`Error ${ data.error }`);
                  return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Áp dụng thất bại. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
                }

                if (data) {
                  $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Áp dụng thành công.').ariaLabel('Cảnh báo').ok('Đóng'));
                }
              }).catch(err => {
                console.log(`Error ${ err }`);
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Áp dụng thất bại. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
              })
            }

            function Detail(id) {
              $http({url: DICE_GAME_GAMER_DETAIL.replace(":gamer_id", id)}).then(success => {
                let data = commonService.Success(success);
                let gamer = data.gamer;
                scope.gamer = gamer || {};
                scope.gifts = gamer.gifts;
                scope.wishes = gamer.wishes;
                scope.user = gamer.user;
                
              }).catch(msg => {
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