var CREATE_USER = '/users/no_password';
var UPDATE_USER_BY_PHONES = '/users/phones/:phone';
var GET_BY_INV_CODE = '/api/pointAccount/other_invs/:code';
var GET_BY_PHONE = '/users/phones/:phone';
var SEARCH_PROVINCE = '/provinces';
var SEARCH_DISTRICT = '/districts';
var SEARCH_WARD = '/wards';
var LIST_POINT_TYPE = '/api/pointAccount/types';
var EXCHANGE_VOUCHER = '/users/exchange_voucher';

angular
  .module('myApp')
  .controller('SignUpController', function(
    $scope,
    $http,
    $location,
    $routeParams,
    $cookies,
    $mdDialog,
    commonService,
    $localStorage
  ) {
    var PREFIX = commonService.PREFIX_SERVER_URL;
    var API_VOUCHER = PREFIX + '/api/voucher/';
    var LIST_VOUCHER = API_VOUCHER + 'list';
    var ITEM_VOCHER_SELECTED = {};

    $scope.root = $localStorage.isRoot;
    $scope.autoAddMoney = false;
    $scope.add = false;
    $scope.otherActions = [
      {
        key: 'Nạp điểm',
        value: 'pluspoint'
      },
      {
        key: 'Tặng voucher',
        value: 'plusservice'
      },
      {
        key: 'Không',
        value: 'noaction'
      }
    ];

    $scope.reset = function(resetError) {
      $scope.autoAddMoney = false;
      $scope.selectedAction = 'noaction';
      $scope.selectedDistrict = null;
      $scope.selectedProvince = null;
      $scope.selectedWard = null;
      $scope.address = '';
      $scope.selPointType = 'royal_tea';
      $scope.user = {
        sexStr: 'male'
      };
      $scope.phone = '';
      if (resetError) {
        $scope.errorHandle = null;
        $scope.errorHandleFindPhone = null;
      }

      $scope.add = false;
      $scope.amount = 0;
      $scope.invoiceCode = null;
      $scope.current_page = 1;
    };

    $scope.init = function() {
      $scope.reset();

      $http({
        url: commonService.PREFIX_SERVER_URL + LIST_POINT_TYPE,
        method: 'GET'
      }).then(success => {
        var data = commonService.Success(success);
        if (data) {
          $scope.pointTypes = data;
          //alert(JSON.stringify($scope.pointTypes));
          //$scope.selPointType = 'gym';
        }
      });

      $scope.headers = {
        oh_token: $localStorage.token,
        sort: { created_time: -1 },
        limit: 20
      };
      $scope.listStatus = [
        {
          value: true,
          name: 'Hoạt Động'
        },
        {
          value: false,
          name: 'Không Hoạt Động'
        }
      ];

      $scope.current_page = 1;
      let dateStart = new Date();
      let dateEnd = new Date();
      dateStart.setDate(dateStart.getDate());
      dateEnd.setDate(dateEnd.getDate() + 36500);
      initData($scope.headers, $scope.current_page, true, dateStart, dateEnd);
    };

    function initData(headers, page, active, startDate, endDate) {
      if (page) headers['page'] = page;
      if (active == true || active == false) headers['active'] = active;
      if (startDate && endDate) {
        headers['start'] = startDate;
        headers['end'] = endDate;
      } else {
        delete headers['start'];
        delete headers['end'];
      }
      $http({
        method: 'GET',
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
      // initData($scope.headers, page);
      let dateStart = new Date();
      let dateEnd = new Date();
      dateStart.setDate(dateStart.getDate());
      dateEnd.setDate(dateEnd.getDate() + 36500);
      initData($scope.headers, page, true, dateStart, dateEnd);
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

    $scope.viewSendVoucher = function(item) {
      ITEM_VOCHER_SELECTED = item;

      var confirm = $mdDialog
        .confirm()
        .title(`Xác nhận`)
        .textContent(`Bạn có chắc muốn gửi voucher này`)
        .targetEvent(event)
        .ok('Yes')
        .cancel('No');

      $mdDialog.show(confirm).then(
        function() {
          DoSave();
        },
        function() {
          // No thing
        }
      );
    };

    $scope.searchProvince = function(text) {
      //alert(text);
      var params = {
        search: text
      };

      $scope.selectedDistrict = null;
      $scope.selectedWard = null;

      return $http({
        url: SEARCH_PROVINCE,
        params: params,
        method: 'GET'
      }).then(success => {
        var data = commonService.Success(success);
        console.log('data ', data);
        return data;
      });
    };

    $scope.SearchDistrict = function(text) {
      //alert(text);
      var params = {
        search: text
      };

      $scope.selectedWard = null;
      if ($scope.selectedProvince) params.province_id = $scope.selectedProvince.province_id;
      return $http({
        url: SEARCH_DISTRICT,
        params: params,
        method: 'GET'
      }).then(success => {
        var data = commonService.Success(success);
        console.log('data ', data);
        return data;
      });
    };

    $scope.SearchWard = function(text) {
      //alert(text);
      var params = {
        search: text
      };
      if ($scope.selectedDistrict) params.district_id = $scope.selectedDistrict.district_id;
      return $http({
        url: SEARCH_WARD,
        params: params,
        method: 'GET'
      }).then(success => {
        var data = commonService.Success(success);
        console.log('data ', data);
        return data;
      });
    };

    $scope.findPhone = function() {
      if (!$scope.phone || $scope.phone.trim == '') {
        return; // Error handle
      }
      var phone = $scope.phone;
      $scope.reset();
      $scope.user = {};
      $scope.phone = phone;

      $scope.user.username = $scope.phone;
      $scope.user.sexStr = 'male';

      $http({
        url: GET_BY_PHONE.replace(':phone', $scope.phone),
        method: 'GET',
        params: {
          show_detail: true
        }
      }).then(success => {
        var data = commonService.Success(success, true);

        if (success.data.result == 'false') {
          $scope.user.username = $scope.phone;
          $scope.errorHandleFindPhone = { type: 'error', message: 'Số điện thoại không tồn tại, vui lòng tạo mới.' };
          $scope.add = true;
          return;
        }
        if (data) {
          $scope.user = data;
          $scope.user.sexStr = $scope.user.sex == 1 ? 'male' : 'female';
          $scope.user.name = $scope.user.last_name + ' ' + $scope.user.first_name;
          if ($scope.user.birthday) $scope.user.birthday = moment($scope.user.birthday).format('DD/MM/YYYY');
          $scope.selectedDistrict = $scope.user.district;
          $scope.selectedProvince = $scope.user.province;
          $scope.selectedWard = $scope.user.ward;
          $scope.address = $scope.user.address;
          $scope.errorHandleFindPhone = {
            type: 'success',
            message: 'Tìm kiếm thành công.'
          };
          $scope.errorHandle = null;
          $scope.errorHandleFindPhone = null;
        }
      });

      // if($scope.phone =='0904531347'){
      //     $scope.user = {
      //         name : 'Minh Phu',
      //         sex : 'male',
      //         birhday : '24/01/1991',
      //         phone : '0904531347'
      //     }
      // }
    };

    $scope.save = function() {
      DoSave();
    };

    function DoSave() {
      console.log('$scope.userForm.$error ', $scope.userForm.$error);
      var birthday = angular.element('#userBirthday').val();

      if (!$scope.userForm.$valid)
        return ($scope.errorHandle = {
          type: 'error',
          message: 'Vui lòng điền đủ các thông tin.'
        });

      if (!$scope.selectedProvince || !$scope.selectedDistrict || !$scope.selectedWard)
        return ($scope.errorHandle = {
          type: 'error',
          message: 'Bạn chưa điền thông tin địa chỉ.'
        });

      //alert(JSON.stringify($scope.selectedProvince))
      if (!$scope.selectedProvince.province_id)
        return ($scope.errorHandle = {
          type: 'error',
          message: 'Tỉnh thành không đúng.'
        });

      if (!$scope.selectedDistrict.district_id)
        return ($scope.errorHandle = {
          type: 'error',
          message: 'Quận/huyện không đúng.'
        });

      if (!$scope.selectedWard.ward_id)
        return ($scope.errorHandle = {
          type: 'error',
          message: 'Phường xã không đún.'
        });

      var user = $scope.user;
      var dataReq = {
        username: user.username,
        name: user.name,
        sex: user.sex == 'male' ? 1 : 2,
        device_source : "WEB"
      };

      if (birthday != '' && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(birthday))
        dataReq.birthday = new Date(moment(birthday, 'DD/MM/YYYY'));

      if ($scope.selectedProvince && $scope.selectedDistrict && $scope.selectedWard) {
        (dataReq.province = $scope.selectedProvince),
          (dataReq.district = $scope.selectedDistrict),
          (dataReq.ward = $scope.selectedWard),
          (dataReq.address = $scope.address);
      }

      if ($scope.otherActions) {
        //alert($scope.selectedAction)
        if ($scope.selectedAction == 'pluspoint') {
          //console.log("$scope.otherActionForm.$error ",$scope.otherActionForm.$error)
          if ($scope.selPointType == 'royal_tea') {
            if (!$scope.otherActionForm.$valid) {
              return ($scope.errorHandle = {
                type: 'error',
                message: 'Thông tin nạp điểm không đủ.'
              });
            }

            var format = $scope.invoiceCode + '-' + moment().format('DDMMYYYY');

            $http({
              url: commonService.PREFIX_SERVER_URL + GET_BY_INV_CODE.replace(':code', format),
              method: 'GET'
            }).then(success => {
              if (success.data.result == 'false') {
                if (success.data.error.name == 'CodeInvalid') {
                  dataReq.plus_point = {
                    amount: $scope.amount,
                    type: $scope.selPointType,
                    invoice_code: $scope.invoiceCode,
                    note: $scope.note
                  };
                  SuccessSave(dataReq);
                  return;
                }

                return ($scope.errorHandle = {
                  type: 'error',
                  message: 'Không thể cập nhật vui lòng kiểm tra lại thông tin.'
                });
              } else {
                return ($scope.errorHandle = {
                  type: 'error',
                  message: 'Mã HĐ đã tồn tại.'
                });
              }
            });
          } else {
            dataReq.plus_point = {
              amount: $scope.amount,
              type: $scope.selPointType,
              invoice_code: $scope.invoiceCode,
              note: $scope.note
            };
            SuccessSave(dataReq);
          }
        } else if ($scope.selectedAction == 'plusservice') {
          if (!$scope.actionServiceForm.$valid) {
            return ($scope.errorHandle = {
              type: 'error',
              message: 'Thông tin nạp điểm không đủ.'
            });
          } else {
            $scope.errorHandle = null;
            $scope.errorHandleFindPhone = null;
          }

          var rate = commonService.MONEY_PER_POINT;
          var amount = ITEM_VOCHER_SELECTED.rewards * rate;

          dataReq.plus_point = {
            amount: amount,
            type: $scope.selPointType,
            invoice_code: $scope.invoiceCode,
            note: 'Tặng voucer'
          };
          SuccessSave(dataReq);
        } else {
          SuccessSave(dataReq);
        }
      }
    }

    $scope.TextChange = function(e, text) {
      text = text ? text : '';
      //alert(e.keyCode)
      if ((58 > e.keyCode && e.keyCode > 47) || (e.keyCode > 95 && e.keyCode < 106)) {
        //alert(text.length)
        text = text.length == 2 ? text + '/' : text;
        text = text.length == 5 ? text + '/' : text;
      }

      return text;
    };

    $scope.onKeyDown = function(e) {
      if (!((e.keyCode > 95 && e.keyCode < 106) || (e.keyCode > 47 && e.keyCode < 58) || e.keyCode == 8)) {
        return false;
      }
    };

    $scope.formatMoney = function(value) {
      //alert(value)
      if (!$scope.autoAddMoney) {
        $scope.autoAddMoney = true;
        return value * 1000;
      }
      return value;
    };

    function SuccessSave(dataReq) {
      console.log('SuccessSave dataReq:' + JSON.stringify(dataReq));
      var params = {
        action: 'pluspoint'
      };
      if ($scope.selectedAction == 'pluspoint') {
        //console.log("$scope.otherActionForm.$error ",$scope.otherActionForm.$error)
        params.action = 'pluspoint';
      } else if ($scope.selectedAction == 'plusservice') {
      } else {
        params.action = 'noaction';
      }
      if ($scope.add) {
        return $http({
          url: CREATE_USER,
          method: 'POST',
          params: params,
          data: dataReq
        }).then(success => {
          var data = commonService.Success(success, true);
          if (success.data.result == 'false')
            return ($scope.errorHandle = {
              type: 'error',
              message: 'Vui lòng kiểm tra lại dử liệu.'
            });

          if ($scope.selectedAction == 'plusservice') {
            dataReq.idservice = ITEM_VOCHER_SELECTED._id;
            $http({
              url: EXCHANGE_VOUCHER,
              method: 'POST',
              params: {
                no_location: true,
                no_profile: true,
                action: 'pluspoint'
              },
              data: dataReq
            }).then(success => {
              var dataSub = commonService.Success(success, true);

              console.log('EXCHANGE_VOUCHER:' + JSON.stringify(dataSub));

              if (dataSub != null && dataSub.result == 'false') {
                return ($scope.errorHandle = {
                  type: 'error',
                  message: 'Vui lòng kiểm tra lại dử liệu.'
                });
              }

              if (dataSub) {
                $scope.reset();
                $scope.errorHandle = {
                  type: 'success',
                  message: 'Lưu thành công.'
                };
              }
            });
          } else if ($scope.selectedAction == 'pluspoint') {
            console.log('pluspoint:' + JSON.stringify(data));
            if (data) {
              $scope.reset();
              $scope.errorHandle = {
                type: 'success',
                message: 'Lưu thành công.'
              };
            }
          } else {
            console.log('pluspoint:' + JSON.stringify(data));
            if (data) {
              $scope.reset();
              $scope.errorHandle = {
                type: 'success',
                message: 'Tạo tài khoản thành công.'
              };
            }
          }
        });
      } else {
        return $http({
          url: UPDATE_USER_BY_PHONES.replace(':phone', $scope.phone),
          method: 'PUT',
          params: {
            action: 'pluspoint'
          },
          data: dataReq
        }).then(success => {
          var data = commonService.Success(success, true);

          console.log('success.data.result:' + success.data.result);
          console.log('success:' + JSON.stringify(success));

          if (success.data.result == 'false')
            return ($scope.errorHandle = {
              type: 'error',
              message: 'Có lổi trong cập nhật vui lòng kiểm tra lại thông tin.'
            });

          if ($scope.selectedAction == 'plusservice') {
            console.log('plusservice');
            dataReq.idservice = ITEM_VOCHER_SELECTED._id;
            $http({
              url: EXCHANGE_VOUCHER,
              method: 'POST',
              params: {
                no_location: true,
                no_profile: true,
                action: 'pluspoint'
              },
              data: dataReq
            }).then(success => {
              var dataSub = commonService.Success(success, true);

              console.log('EXCHANGE_VOUCHER:' + JSON.stringify(dataSub));

              if (dataSub != null && dataSub.result == 'false') {
                return ($scope.errorHandle = {
                  type: 'error',
                  message: 'Vui lòng kiểm tra lại dử liệu.'
                });
              }

              if (dataSub) {
                $scope.reset();
                $scope.errorHandle = {
                  type: 'success',
                  message: 'Lưu thành công.'
                };
              }
            });
          } else {
            console.log('pluspoint:' + JSON.stringify(data));
            if (data) {
              $scope.reset();
              $scope.errorHandle = {
                type: 'success',
                message: 'Lưu thành công.'
              };
            }
          }
        });
      }
    }
  });
