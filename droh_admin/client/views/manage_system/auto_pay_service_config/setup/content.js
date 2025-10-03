angular
  .module('myApp')
  .controller('AutoPayServiceConfigCtrl_SetupAccount', function(
    $timeout,
    $scope,
    $http,
    $routeParams,
    $timeout,
    $mdDialog,
    commonService,
    $localStorage,
    $window
  ) {
    const DEFAULT_PAGE = 1;
    const DEFAULT_LIMIT = 10;
    const GET_CONFIGS_URL = commonService.PREFIX_SERVER_URL + '/auto-pay-service-config';
    const GET_PROFILES_URL = GET_CONFIGS_URL + '/search/';

    // Get param with token
    const defaultParam = { oh_token: $localStorage.token };

    // mockup datas
    $scope.sourceList = [
      {
        key: 'hong_duc',
        name: 'Hồng Đức III'
      },
      {
        key: 'ung_buou',
        name: 'Ung Bướu'
      },
      {
        key: 'nhi_dong',
        name: 'Nhi Đồng'
      },
      {
        key: 'drkhoa',
        name: 'Dr Khoa'
      }
    ];
    $scope.statusList = [
      {
        key: true,
        name: 'Hoạt động'
      },
      {
        key: false,
        name: 'Không hoạt động'
      }
    ];

    // filter data
    $scope.filter = {
      username: '',
      patient_code: '',
      hospital_source: '',
      active_status: ''
    };

    // datas
    $scope.data = {
      list: []
    };

    $scope.init = function() {
      $scope.current_page = DEFAULT_PAGE;
      $scope.limit = DEFAULT_LIMIT;
      GetConfigs();
    };

    $scope.Search = function(evt, page) {
      const clearParams = Object.keys($scope.filter).reduce((rs, filterKey) => {
        const isValid =
          (filterKey !== 'active_status' && !$scope.filter[filterKey] && $scope.filter[filterKey] !== '') ||
          $scope.filter[filterKey] !== '';
        if (isValid) {
          rs[filterKey] = $scope.filter[filterKey];
        }
        return rs;
      }, {});
      GetConfigs($scope.current_page, $scope.limit, clearParams);
    };

    function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.limit = limit;
      $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }

    $scope.resetFilterData = function() {
      $scope.filter = {
        username: '',
        patient_code: '',
        hospital_source: '',
        active_status: ''
      };
      $scope.current_page = DEFAULT_PAGE;
      GetConfigs();
    };

    $scope.disableClearFilterBtn = function() {
      return Object.keys($scope.filter).every(
        filterKey => !$scope.filter[filterKey] && $scope.filter[filterKey] === ''
      );
    };

    function GetConfigs(page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, otherParams = {}) {
      return $http({
        url: GET_CONFIGS_URL,
        params: {
          ...otherParams,
          page,
          limit
        },
        method: 'GET'
      })
        .then(suc => {
          const { result, one_health_msg } = suc.data;
          const { data, total, limit } = one_health_msg;
          if (result !== true && result !== 'true') {
            console.error('[GetConfigs] with suc', suc);
            alert('Không thể load dữ liệu !');
            return;
          }
          $scope.data.list = data && data instanceof Array ? [...data] : [];
          CallPage(total, limit);
        })
        .catch(err => {
          console.error('[GetConfigs] with error: ', err);
          alert('Không thể load dữ liệu !');
        });
    }

    $scope.searchWithFilter = function() {
      return $scope.Search();
    };

    $scope.getClearRelationship = function(rawRelationship) {
      let result = '';
      switch (rawRelationship) {
        case 'owner': {
          result = 'Chủ tài khoản';
          break;
        }
        case 'husband': {
          result = 'Chồng';
          break;
        }
        case 'wife': {
          result = 'Vợ';
          break;
        }
        case 'mother': {
          result = 'Mẹ';
          break;
        }
        case 'father': {
          result = 'Cha';
          break;
        }
        case 'son': {
          result = 'Con trai';
          break;
        }
        case 'daughter': {
          result = 'Con gái';
          break;
        }
        case 'sister': {
          result = 'Chị gái';
          break;
        }
        case 'younger_sister': {
          result = 'Em gái';
          break;
        }
        case 'brother': {
          result = 'Anh trai';
          break;
        }
        case 'younger_brother': {
          result = 'Em trai';
          break;
        }
        case 'grandmother': {
          result = 'Bà';
          break;
        }
        case 'grandfather': {
          result = 'Ông';
          break;
        }
        case 'uncle': {
          result = 'Chú';
          break;
        }
        case 'aunt': {
          result = 'Cô';
          break;
        }
        default: {
          result = 'Khác';
        }
      }
      return result;
    };

    $scope.getClearHosSource = function(rawSource) {
      let result = '';
      switch (rawSource) {
        case 'hong_duc': {
          result = 'Hồng Đức III';
          break;
        }
        case 'nhi_dong': {
          result = 'Nhi Đồng';
          break;
        }
        case 'ung_buou': {
          result = 'Ung Bướu';
          break;
        }
        case 'drkhoa': {
          result = 'Dr Khoa';
          break;
        }
        default: {
          result = 'Không tìm thấy';
        }
      }
      return result;
    };

    $scope.getClearConfirmService = function(rawConfirmService){
      if(rawConfirmService === 'true' || rawConfirmService === true){
        return 'Có'
      }
      return 'Không'
    }

    $scope.safeApply = function(fn) {
      var phase = this.$root.$$phase;
      if (phase == '$apply' || phase == '$digest') {
        if (fn && typeof fn === 'function') {
          fn();
        }
      } else {
        this.$apply(fn);
      }
    };

    $scope.getClearStatus = function(rawStatus) {
      let result = '';
      switch (rawStatus) {
        case true:
        case 'true': {
          result = 'Hoạt động';
          break;
        }
        default: {
          result = 'Không hoạt động';
        }
      }
      return result;
    };

    $scope.getClearSex = function(rawSex) {
      let result = '';
      switch (rawSex) {
        case 'male': {
          result = 'Nam';
          break;
        }
        default: {
          result = 'Nữ';
        }
      }
      return result;
    };

    $scope.addNew = function() {
      return $mdDialog
        .show({
          locals: {
            getClearRelationship: $scope.getClearRelationship,
            getClearSex: $scope.getClearSex,
            sourceList: $scope.sourceList,
            statusList: $scope.statusList,
            title: 'Tạo mới'
          },
          templateUrl: 'client/views/manage_system/auto_pay_service_config/setup/popup.html',
          controller: function(scope, locals) {
            function Init() {
              console.log('======>init scope', scope);
              scope.statusList = locals.statusList;
              scope.popup_info = {
                title: locals.title
              };
              scope.filter = {
                username: '',
                source: 'hong_duc',
              };
              scope.user_info = {
                user_id: null,
                profile_id: null,
                patient_code: null,
                profile: null,
                profiles: []
              };
              scope.getClearRelationship = locals.getClearRelationship;
              scope.getClearSex = locals.getClearSex;
              scope.sourceList = locals.sourceList;
              scope.updateData = {
                is_active: false,
                confirm_service:'false'
              };
            }

            const resetUserInfo = function() {
              scope.user_info = {
                user_id: null,
                profile_id: null,
                patient_code: null,
                profile: null,
                profiles: []
              };
            };

            scope.getProfileOption = function(profileItem) {
              let result = 'Không xác định';
              if (profileItem && Object.keys(profileItem).length > 0) {
                const hasHisPatientCode = profileItem.his_profile && profileItem.his_profile.patient_code;
                const hisPatientCode = hasHisPatientCode ? profileItem.his_profile.patient_code : 'Không tìm thấy';
                result = `${profileItem.last_name || ''} ${profileItem.first_name || ''} - ${hisPatientCode}`;
              }
              return result;
            };

            scope.getProfiles = function() {
              resetUserInfo();
              return $http({
                url: GET_PROFILES_URL + scope.filter.username + '/' + scope.filter.source,
                method: 'GET'
              })
                .then(suc => {
                  const { result, one_health_msg, error } = suc.data;
                  if (result !== true && result !== 'true') {
                    console.error('[getProfiles] with suc', suc);
                    const errMess = error && error.message ? error.message : null;
                    if (errMess) {
                      alert(errMess);
                      return;
                    }
                    alert('Không thể load danh sách hồ sơ !');
                    return;
                  }
                  scope.user_info =
                    one_health_msg && typeof one_health_msg === 'object'
                      ? { ...one_health_msg }
                      : { ...scope.user_info };
                  if (scope.user_info.profiles instanceof Array && scope.user_info.profiles.length < 1) {
                    alert('Không tìm thấy danh sách hồ sơ của người dùng này !');
                  }
                })
                .catch(err => {
                  console.error('[getProfiles] with error: ', err);
                  alert('Không thể load danh sách hồ sơ !');
                });
            };

            scope.profileChange = function() {
              const { filter, user_info } = scope;
              const currentProfileId = scope.user_info.profile_id;
              user_info.profile = scope.user_info.profiles.find(
                proItem => proItem._id.toString() === currentProfileId.toString()
              );
              // udpate for many hospital
              if (filter.source === 'hong_duc') {
                user_info.patient_code = user_info.profile.his_profile.patient_code || null;
              } else if (filter.source === 'ung_buou') {
                user_info.patient_code = user_info.profile.ung_buou.patient_code || null;
              } else if (filter.source === 'nhi_dong') {
                user_info.patient_code = user_info.profile.nhi_dong.patient_code || null;
              } else if (filter.source === 'drkhoa') {
                user_info.patient_code = user_info.profile.drkhoa.patient_code || null;
              }
            };

            scope.hosChange = function() {
              const { filter } = scope;
              if (filter.username && filter.username !== '') {
                return scope.getProfiles();
              }
              return;
            };

            scope.close = function(action) {
              if (action === 'accept') {
                const { user_info, filter } = scope;
                const { patient_code, user_id, profile_id } = user_info;
                const validData = user_id && profile_id && patient_code ? true : false;
                if (validData === false) {
                  alert('Dữ liệu không hợp lệ !');
                  return;
                }
                return $mdDialog.hide({
                  user_id,
                  profile_id,
                  patient_code,
                  source: filter.source,
                  is_active: scope.updateData.is_active
                });
              }
              $mdDialog.hide(null);
            };

            scope.init = () => Init();
            console.log('end', scope);
          }
        })
        .then(
          one_health_msg => {
            if (one_health_msg) {
              return $http({
                url: GET_CONFIGS_URL,
                method: 'POST',
                data: { one_health_msg }
              })
                .then(suc => {
                  const { result, one_health_msg, error } = suc.data;
                  if (result !== true && result !== 'true') {
                    console.error('[create_new] with suc', suc);
                    const errMess = error && error.message ? error.message : null;
                    if (errMess) {
                      alert(errMess);
                      return;
                    }
                    alert('Thêm mới không thành công !');
                    return;
                  }
                  const newConfigItem = { ...one_health_msg };
                  $scope.data.list.unshift(newConfigItem);
                  alert('Thêm thành công !');
                })
                .catch(err => {
                  console.error('[create_new] with error: ', err);
                  alert('Thêm mới thất bại !');
                });
            }
          },
          deny => {
            console.log('deny', deny);
          }
        );
    };

    $scope.editRecord = function(item) {
      console.log('item', item);
      return $mdDialog
        .show({
          locals: {
            getClearRelationship: $scope.getClearRelationship,
            getClearSex: $scope.getClearSex,
            sourceList: $scope.sourceList,
            statusList: $scope.statusList,
            title: 'Cập nhật'
          },
          templateUrl: 'client/views/manage_system/auto_pay_service_config/setup/popup.html',
          controller: function(scope, locals) {
            function Init() {
              console.log('======>init scope', scope);
              scope.statusList = locals.statusList;
              scope.isUpdate = true;
              scope.popup_info = {
                title: locals.title
              };
              scope.filter = {
                username: item.user_id.username || item.user_id.username2,
                source: item.source,
              };
              scope.user_info = {
                user_id: item.user_id._id,
                profile_id: item.profile_id._id,
                patient_code: item.patient_code,
                profile: { ...item.profile_id },
                profiles: []
              };
              scope.getClearRelationship = locals.getClearRelationship;
              scope.getClearSex = locals.getClearSex;
              scope.sourceList = locals.sourceList;
              scope.updateData = {
                is_active: item.is_active,
                confirm_service: item.confirm_service ? item.confirm_service.toString() : 'false'
              };
            }
            // handle functions
            scope.hasNewUpdate = function() {
              return Object.keys(scope.updateData).some(updateKey => scope.updateData[updateKey] !== item[updateKey]);
            };

            scope.close = function(action) {
              if (action === 'accept') {
                const one_health_msg = { ...scope.updateData };
                return $mdDialog.hide(one_health_msg);
              }
              $mdDialog.hide(null);
            };

            scope.init = () => Init();
          }
        })
        .then(
          one_health_msg => {
            if (one_health_msg) {
              return $http({
                url: GET_CONFIGS_URL + '/' + item._id,
                method: 'PUT',
                data: { one_health_msg }
              })
                .then(suc => {
                  const { result, one_health_msg, error } = suc.data;
                  if (result !== true && result !== 'true') {
                    console.error('[update] with suc', suc);
                    const errMess = error && error.message ? error.message : null;
                    if (errMess) {
                      alert(errMess);
                      return;
                    }
                    alert(' Cập nhật không thành công !');
                    return;
                  }
                  const targetIndex = $scope.data.list.findIndex(
                    listItem => listItem._id.toString() === one_health_msg._id.toString()
                  );
                  if (targetIndex < 0) {
                    alert('Không xác định được record cập nhật !');
                    return;
                  }
                  $scope.data.list[targetIndex] = { ...one_health_msg };
                  alert('Cập nhật thành công !');
                })
                .catch(err => {
                  console.error('[update] with error: ', err);
                  alert(' Cập nhật thất bại !');
                });
            }
          },
          deny => {
            console.log('deny', deny);
          }
        );
    };

    $scope.deleteRecord = function(item) {
      const confirm = $mdDialog
        .confirm()
        .title('Xác nhận xóa cài đặt')
        .textContent('Bạn có chắc rằng muốn xóa cài đặt này ?')
        .ariaLabel('Xác nhận')
        .ok('Đồng ý')
        .cancel('Không');
      return $mdDialog.show(confirm).then(
        function() {
          return $http({
            url: GET_CONFIGS_URL + '/' + item._id,
            method: 'DELETE'
          })
            .then(suc => {
              const { result, one_health_msg, error } = suc.data;
              if (result !== true && result !== 'true') {
                console.error('[delete] with suc', suc);
                const errMess = error && error.message ? error.message : null;
                if (errMess) {
                  alert(errMess);
                  return;
                }
                alert(' Xoá không thành công !');
                return;
              }
              $scope.data.list = [...$scope.data.list].filter(
                listItem => listItem._id.toString() !== one_health_msg._id.toString()
              );
              alert('Xoá thành công !');
            })
            .catch(err => {
              console.error('[delete] with error: ', err);
              alert(' Xoá thất bại !');
            });
        },
        function() {
          console.log('bạn đã hủy bỏ');
        }
      );
    };
  });
