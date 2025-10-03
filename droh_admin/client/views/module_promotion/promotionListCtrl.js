angular
  .module('myApp')
  .controller('ModulePromotionCtrl', function(
    $filter,
    $localStorage,
    $scope,
    $http,
    $location,
    commonService,
    $routeParams,
    PromotionCodeService,
    $cookies,
    $mdDialog,
    constant
  ) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var LIST_PROMOTION = PREFIX + '/api/promotion/list',
      API_DELETE_PROMOTION = PREFIX + '/api/promotion/delete/';
    $scope.permission = commonService.getPermission();
    //init
    $scope.init = function() {
      $scope.headers = {
        oh_token: $localStorage.token,
        limit: 20,
        sort: { created_time: 'DESC' }
      };
      $scope.current_page = 1;
      getList($scope.headers, ($scope.current_page = 1));
    };

    $scope.create = function() {
      $location.path('/promotion-detail/create');
    };

    $scope.edit = function(data) {
      $location.path('/promotion-detail/' + data._id);
    };

    $scope.viewUseCode = function(item) {
      $location.path('/use-promotion/' + item._id);
    };

    $scope.showContentServicetype = function(type) {
      return showContentServicetype(type);
    };

    $scope.countUsedCode = function(codes) {
      var count = 0;
      codes.forEach(element => {
        if (element && element.isUsed) count++;
      }, this);
      return count;
    };

    $scope.showDiscount = function(item) {
      var text = '';
      switch (item.discountType) {
        case 'amount': {
          text = $filter('currency')(item.discount, '', '') + ' VNĐ';
          break;
        }
        case 'percent': {
          text = item.discount + ` %`;
          break;
        }
      }
      return text;
    };

    $scope.delete = function(item, index) {
      if (item.used || $scope.countUsedCode(item.promotionCodes))
        return error('Không thể xoá khuyến mãi đang được sự dụng');

      if (item.active) return error('Không thể xoá dịch vụ đang hoạt động');

      $http({
        method: 'DELETE',
        url: API_DELETE_PROMOTION + item._id,
        data: {
          one_health_msg: {}
        },
        headers: $scope.headers
      }).then(
        function(success) {
          $scope.data.splice(index, 1);
        },
        function(err) {
          console.log('err', err);
          error('Có lỗi xảy ra, vui lòng thử lại');
        }
      );
    };

    function error(error) {
      $mdDialog.show(
        $mdDialog
          .alert()
          .clickOutsideToClose(true)
          .title('Thông báo')
          .textContent(error)
          .ariaLabel('Cảnh báo')
          .ok('Đóng')
      );
    }

    function showContentServicetype(type) {
      var text = '';
      switch (type) {
        case 'allService': {
          text = 'Tất cả';
          break;
        }
        case 'video_call_schedule': {
          text = 'Gọi đặt khám';
          break;
        }
        case 'video': {
          text = 'Video Call';
          break;
        }
        case 'chat': {
          text = 'Chat với bác sĩ';
          break;
        }
        case 'service': {
          text = 'Dịch vụ';
          break;
        }
        case 'prescription': {
          text = 'Toa thuốc';
          break;
        }
        case 'paraclinical': {
          text = 'Cận lâm sàn';
          break;
        }
        case 'appointment': {
          text = 'Lịch hẹn';
          break;
        }
        case 'referal': {
          text = 'Mã giới thiệu';
          break;
        }
        case 'schedule_appointment': {
          text = 'Đặt khám bệnh viện';
          break;
        }
        case 'urbox_tet2020': {
          text = 'UrBox Tết 2020';
          break;
        }

        case 'dice_game': {
          text = 'Đổi quà lắc xí ngầu';
          break;
        }
        
        case 'other': {
          text = 'Khác';
          break;
        }
      }
      return text;
    }

    $scope.showNo = function(no) {
      if ($scope.current_page) return no + $scope.current_page * 10;
      else return no;
    };

    $scope.Search = function() {
      getList($scope.headers, 1);
    };

    $scope.SetPage = function(page) {
      $scope.current_page = page;
      getList($scope.headers, page);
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

    function getList(headers, page) {
      $scope.pages = [];
      let params = {};
      if (page) headers['page'] = page;
      // if (active == true || active == false)
      //     headers['active'] = active
      // if (startDate && endDate) {
      //     headers['start'] = startDate;
      //     headers['end'] = endDate
      // } else {
      //     delete headers['start']; delete headers['end']
      // };

      let dateFrom = angular.element('#dateFrom').val();
      let dateTo = angular.element('#dateTo').val();

      if (dateFrom && dateFrom != '') {
        params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
      }

      if (dateTo && dateTo != '') {
        params.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, 'minutes')).toISOString();
      }

      if ($scope.promotion_code) {
        params.code = $scope.promotion_code;
      }

      $http({
        method: 'GET',
        url: LIST_PROMOTION,
        params: params,
        headers: headers
      }).then(
        function(success) {
          console.log('suc', success);
          if (success.data) {
            $scope.data = success.data.one_health_msg.result;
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
          console.log('err', err);
        }
      );
    }
  });
