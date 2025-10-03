angular
  .module('myApp')
  .controller('SearchVoucherCtrl', function($scope, $http, $mdDialog, commonService, $localStorage) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var SEARCH_API = PREFIX + '/api/exchange/search/voucher',
      USE_VOUCHER_API = PREFIX + '/api/exchange/search_use';

    const SEARCH_PROMO = PREFIX + '/api/promotion/new/';
    const APPLY_PROMO = PREFIX + '/api/exchange/promotion/update-status/';

    $scope.init = function() {
      $scope.allowApplyType = '';

      $scope.data = {};

      $scope.headers = {
        token: $localStorage.token
      };
    };

    $scope.Search = function() {
      if ($scope.data.code) {
        $http({
          method: 'PUT',
          url: SEARCH_API,
          headers: $scope.headers,
          data: {
            one_health_msg: $scope.data
          }
        }).then(
          function(success) {
            if (success.data) {
              if (success.data.result == 'false') error(success.data.one_health_msg.message);
              else {
                if (!success.data.one_health_msg.ex) {
                  return error('Không có dữ liệu phù hợp');
                } else $scope.result = success.data.one_health_msg;
              }
            }
          },
          function(err) {
            if (
              err &&
              err.data &&
              err.data.one_health_msg &&
              typeof err.data.one_health_msg.message === 'string' &&
              err.data.one_health_msg.message !== ''
            ) {
              return error(err.data.one_health_msg.message);
            }
            error('Có lỗi xảy ra vui lòng thử lại');
          }
        );
      }
    };
    $scope.keyUp = function(e) {
      if (e.key.toLowerCase() == 'enter') $scope.Search();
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

    $scope.useVoucher = function(ex) {
      $scope.data.invoiceCode = ex.invoiceCode;
      if (ex && ex._id) {
        $http({
          method: 'POST',
          url: USE_VOUCHER_API + `/${ex._id}`,
          headers: $scope.headers,
          data: {
            one_health_msg: $scope.data
          }
        }).then(
          function(success) {
            if (success.data) {
              if (success.data.result == 'false') error(success.data.one_health_msg.message);
              else {
                $scope.result.ex = success.data.one_health_msg;
              }
            }
          },
          function(err) {
            error('Có lỗi xảy ra vui lòng thử lại');
          }
        );
      }
    };

    function showPopUp(content = '') {
      return $mdDialog.show({
        parent: angular.element(document.body),
        clickOutsideToClose: true,
        template: content
      });
    }

    function _getPromoByCode() {
      return new Promise((resolve, reject) => {
        return $http({
          url: SEARCH_PROMO + $scope.txtPromotionCode.toUpperCase(),
          method: 'GET'
        })
          .then(result => {
            resolve(result);
          })
          .catch(err => {
            reject(err);
          });
      });
    }

    $scope.applyVoucher = function() {
      const exchangeId = $scope.promoInfo.exchange_info && $scope.promoInfo.exchange_info._id;
      return $mdDialog
        .show(
          $mdDialog
            .confirm()
            .title('Xác nhận áp dụng khuyến mãi')
            .textContent('Bạn có chắc muốn sử dụng khuyến mãi cho người dùng này !')
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không')
        )
        .then(accept => {
          if (accept === true) {
            return $http({
              url: APPLY_PROMO + exchangeId,
              method: 'PUT',
              data: {
                one_health_msg: {}
              }
            })
              .then(result => {
                if (result.data && result.data.result == 'true') {
                  showPopUp(`<div style="padding: 1rem">
                    <h4>Khuyến mãi đã được sử dụng thành công !</h4>
                  </div>`);
                  $scope.promoInfo.exchange_info.status = 'used';
                }
              })
              .catch(err => {
                showPopUp(err.message);
              });
          }
        })
        .catch(cancel => {
          console.log('cancel', cancel);
        });
    };

    $scope.searchPromotion = async function(e) {
      e.preventDefault();
      try {
        const fetchData = await _getPromoByCode();
        $scope.promoInfo = null;
        if (typeof fetchData.data === 'string') {
          showPopUp(fetchData.data);
        } else if (
          fetchData.data &&
          fetchData.data.one_health_msg &&
          Object.keys(fetchData.data.one_health_msg).length > 0
        ) {
          $scope.promoInfo = { ...fetchData.data.one_health_msg };
        }
      } catch (error) {
        console.error('has error: ', error);
        showPopUp(error.message);
      }
      // console.log('$scope.promoInfo', $scope.promoInfo);
      $scope.$apply();
    };

    $scope.getFullName = (firstName, lastName) => `${firstName} ${lastName}`;

    function getDateString(dateString) {
      if (parseInt(dateString) >= 10) {
        return `${dateString}`;
      }
      return `0${dateString}`;
    }

    $scope.getClearDate = (inputDate, withTime = true) => {
      let result = '';
      const date = new Date(inputDate);
      if (!isNaN(date.getTime())) {
        const time = `${getDateString(date.getHours())}:${getDateString(date.getMinutes())}:${getDateString(
          date.getMilliseconds()
        )}`;
        result = `${getDateString(date.getDate())}/${getDateString(date.getMonth() + 1)}/${date.getFullYear()}`;
        if (withTime) {
          result += ` ${time}`;
        }
      }
      return result;
    };

    $scope.getClearGiftStt = giftStt => {
      let result;
      switch (giftStt) {
        case 'new': {
          result = 'Chưa sử dụng';
          break;
        }
        case 'used': {
          result = 'Đã sử dụng';
          break;
        }
        case 'expire': {
          result = 'Đã hết hạn';
          break;
        }
        default: {
          result = 'Không xác định';
        }
      }
      return result;
    };

    $scope.getPromotionStt = promoStt => {
      let result = 'Không hoạt động';
      if (promoStt === true) {
        result = 'Hoạt động';
      }
      return result;
    };

    $scope.getClearPromoType = rawType => {
      let text;
      switch (rawType) {
        case 'allService': {
          text = 'Tất cả';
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
        case 'other': {
          text = 'Khác';
          break;
        }
        default: {
          text = 'Không xác định';
          break;
        }
      }
      return text;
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
  });
