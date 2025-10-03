var LIST_SCHE = "/other_hos/schedule_appointments";
var DETAIL_SCHE = "/other_hos/schedule_appointments/:id";
var LIST_SOURCE = "/other_hos/sources";
var LIST_EXAM_TYPES = "/other_hos/exam_types";
var LIST_EXAM_AREA = "/other_hos/exam_areas";
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var FIND_DOCTOR = "/other_hos/doctors";
var LIST_TIME = "/other_hos/times";
angular
  .module("myApp")
  .controller("ScheduleAppointmentController", function(
    $scope,
    $sessionStorage,
    $rootScope,
    $filter,
    $http,
    $location,
    $routeParams,
    $timeout,
    md5,
    $cookies,
    $mdDialog,
    commonService,
    $localStorage,
    $storageService
  ) {
    $rootScope.permission =    $storageService.getSessionStorage(
        "permission_by_user"
    );
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.opts = {};
    $scope.limit = commonService.perpage;
    $scope.format_date = "MM/DD/YYYY";
    $scope.listStatus = [
      {
        key: "Chờ đăng kí",
        value: "draft"
      },
      {
        key: "Đã đăng kí",
        value: "registed"
      },
      {
        key: "Đã hủy",
        value: "cancel"
      },
      {
        key: "Đã hoàn tiền",
        value: "refund"
      },
      {
        key: "Đã thanh toán",
        value: "paid"
      },
      {
        key: "Thất bại",
        value: "fail"
      },
      {
        key: "Hết hạn",
        value: "expire"
      },
      {
        key: "Đã hoàn thành",
        value: "done"
      }
    ];
    // $scope.listSearchType = [
    //     {
    //         key: "Tài khoản",
    //         value: 'username'
    //     },
    //     {
    //         key: "Mã đặt khám",
    //         value: 'code'
    //     },
    //     {
    //         key: "Bệnh viện",
    //         value: "source"
    //     },
    //     {
    //         key : "Mã bệnh nhân",
    //         value : "patient_code",

    //     }
    // ]
    // $scope.typeSearchText = "username";
    $scope.selectSearch = [
      {
        key: "Hồng Đức",
        value: "hong_duc"
      },
      {
        key: "Ung Bướu",
        value: "ung_buou"
      },
      {
        key: "Nhi Đồng",
        value: "nhi_dong"
      },
      {
        key: "Dr Khoa",
        value: "drkhoa"
      }
    ];

    if ($localStorage.hospitalList && $localStorage.hospitalList.length === 1) {
      $scope.selectedSource = $localStorage.hospitalList[0].value;
    } else {
      $scope.selectedSource = "";
    }
    $scope.listSources = $localStorage.hospitalList
      ? $localStorage.hospitalList
      : [
          {
            key: "Tất cả",
            value: ""
          },
          {
            key: "Hồng Đức",
            value: "hong_duc"
          },
          {
            key: "Ung Bướu",
            value: "ung_buou"
          },
          {
            key: "Nhi Đồng",
            value: "nhi_dong"
          },
          {
            key: "Dr Khoa",
            value: "drkhoa"
          }
        ];
    $scope.selectValue = "hong_duc";
    $scope.init = function() {
      $scope.selectedExamArea = ""
      if ($rootScope.permission.indexOf("create_schedule_appointment") > -1) {
        $scope.btnAdd = {
          text: "Tạo mới",
          click: function() {
            $location.path("create_schedule_appointment");
          }
        };
      }
      LoadExamTypes();
      LoadExamArea();
      LoadSources();
      LoadTimes();
      //   $scope.selectedSource = "";
      $scope.Search(null, 1);
    };

    $scope.SourceChange = function(){
      if ($scope.selectedSource){
        LoadExamArea($scope.selectedSource)
      }
    }

    $scope.Search = function(evt, page) {
      var params = {
        limit: $scope.limit,
        page: page || 1
      };

      if ($scope.status) {
        params.status = $scope.status;
        //alert($scope.status);
      }

      // if ($scope.typeSearchText) {
      //     if ($scope.typeSearchText == 'source') {
      //         if ($scope.selectValue)
      //             params.source = $scope.selectValue;
      //     }

      //     if ($scope.typeSearchText == 'username')
      //         if ($scope.search_value)
      //             params.username = $scope.search_value

      //     if ($scope.typeSearchText == 'code')
      //         if ($scope.search_value)
      //             params.code = $scope.search_value

      //     if($scope.typeSearchText == 'patient_code'){
      //         if ($scope.search_value)
      //             params.patient_code = $scope.search_value;
      //         if ($scope.selectValue)
      //             params.source = $scope.selectValue;
      //     }

      // } else {
      //     if ($scope.searchPatientCode && $scope.searchPatientCode.trim() != "") {
      //         params.patient_code = $scope.searchPatientCode;
      //     }

      //     if ($scope.selectedUsername && $scope.selectedUsername.trim() != ""){
      //         params.username = $scope.selectedUsername;
      //     }

      //     if ($scope.search_value)
      //         params.code = $scope.search_value

      //     if ($scope.selectedSource && $scope.selectedSource != ""){
      //         params.source = $scope.selectedSource
      //     }

      //     if ($scope.search_value)
      //         params.search = $scope.search_value
      // }

      if ($scope.searchPatientCode && $scope.searchPatientCode.trim() != "") {
        params.patient_code = $scope.searchPatientCode;
      }

      if ($scope.selectedUsername && $scope.selectedUsername.trim() != "") {
        params.username = $scope.selectedUsername;
      }

      if ($scope.search_value) params.code = $scope.search_value;

      if ($scope.selectedSource && $scope.selectedSource.trim() != "") {
        params.source = $scope.selectedSource;
      }

      if ($scope.search_value) params.search = $scope.search_value;

      if ($scope.from) {
        var dateFrom = new Date(
          moment($scope.from, $scope.format_date)
        ).setHours(0, 0, 0);
        params.from = new Date(dateFrom).toISOString();
      }

      if ($scope.to) {
        var dateTo = new Date(moment($scope.to, $scope.format_date)).setHours(
          23,
          59,
          59
        );
        params.to = new Date(dateTo).toISOString();
      }

     
      if ($scope.selectedExamArea){
        params.exam_area = $scope.selectedExamArea;
      }

      //alert(JSON.stringify(params))
      $http({
        url: LIST_SCHE,
        method: "GET",
        params: params
      }).then(success => {
        var data = commonService.Success(success);
        if (data) {
          $scope.list = data.list;
          $scope.stat = data.stat;
          $scope.stat.count = data.count;
          CallPage(data.count, $scope.limit);
        }
      });

      // FaKe data
      // var data = {
      //     count: 5,
      //     list: [
      //         {
      //             code : "SA00011",
      //             user : {
      //                 username : "0904531347",
      //             },
      //             name : "Minh Phú",
      //             source : {
      //                 name : "Hồng đức",
      //             },
      //             status : "draft",
      //             created_time : new Date(),
      //             appoint_date : new Date(),
      //         },
      //         {
      //             code : "SA00012",
      //             user : {
      //                 username : "0904531347",
      //             },
      //             name : "Hoàng Minh",
      //             source : {
      //                 name : "Ung Bướu",
      //             },
      //             status : "registed",
      //             created_time : new Date(),
      //             appoint_date : new Date(),
      //         }
      //     ]

      // }

      //$scope.list = data.list;
      // $scope.series_exam = data.data;
      // CallPage(data.count, $scope.limit)
    };

    $scope.SelectSearchChange = function() {
      if ($scope.typeSearchText == "source") {
        $scope.opts = {
          hide_text_search: true,
          select_search: true
        };
      } else if ($scope.typeSearchText == "patient_code") {
        $scope.opts = {
          select_search: true
        };
      } else {
        $scope.opts = {};
      }
    };

    function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination(
        $scope.total_page,
        limit,
        3,
        $scope.current_page || 1
      );
      console.log($scope.paging);
    }

    $scope.Access = Access;

    function Access(id) {
      //alert("test ",id)
      var isAdd = false;
      if (!id) isAdd = true;
      $mdDialog
        .show({
          templateUrl:
            "/client/views/schedule_appointment/popup_schedule_appointment.html",
          locals: {
            id: id,
            isAdd: isAdd,
            isRoot: $scope.root,
            sources: $scope.sources,
            exam_types: $scope.exam_types,
            exam_areas: $scope.exam_areas,
            times: $scope.times
          },
          controller: function(scope, locals) {
            scope.isAdd = locals.isAdd;
            scope.root = locals.isRoot;
            scope.sources = locals.sources;
            scope.exam_types = locals.exam_types;
            scope.exam_areas = locals.exam_areas;
            scope.times = locals.times;
            scope.id = locals.id || null;
            scope.disableService = false;
            // scope.sources = [
            //     {
            //         name: 'Hồng Đức',
            //         value: 'hong_duc'
            //     },
            //     {
            //         name: 'Ung Bướu',
            //         value: 'ung_buou'
            //     },
            //     {
            //         name: 'Nhi Đồng',
            //         value: 'nhi_dong'
            //     }
            // ]

            scope.listStatus = [
              {
                key: "Chờ xác nhận",
                value: "draft"
              },
              {
                key: "Thất bại",
                value: "fail"
              },
              {
                key: "Hủy",
                value: "cancel"
              },
              {
                key: "Đã đăng kí",
                value: "registed"
              },
              {
                key: "Đã hoàn tiền",
                value: "refund"
              }
            ];

            scope.close = function() {
              $mdDialog.hide();
            };

            scope.init = function() {
              if (!scope.id) return;

              $http({
                url: DETAIL_SCHE.replace(":id", scope.id),
                method: "GET"
              }).then(success => {
                var data = commonService.Success(success);
                if (data) {
                  scope.data = data;
                  if (scope.data.exam_area) {
                    scope.exam_areas = scope.exam_areas || [];

                    if (scope.exam_areas.indexOf(scope.data.exam_area) == -1)
                      scope.exam_areas.push(scope.data.exam_area);

                    scope.data.exam_area = scope.data.exam_area._id;
                  }

                  if (scope.data.exam_type) {
                    scope.exam_types = scope.exam_types || [];
                    if (scope.exam_types.indexOf(scope.data.exam_type) == -1)
                      scope.exam_types.push(scope.data.exam_type);

                    scope.data.exam_type = scope.data.exam_type.type;
                  }

                  if (scope.data.time) {
                    scope.times = scope.times || [];
                    if (
                      scope.times.indexOf({
                        key: scope.data.time,
                        value: scope.data.time
                      }) == -1
                    )
                      scope.times.push({
                        key: scope.data.time,
                        value: scope.data.time
                      });
                    //alert(JSON.stringify(scope.times))
                  }
                  // if (!scope.data.exam_type)
                  //     scope.data.exam_type = ""
                  // if (!scope.data.exam_area)
                  //     scope.data.exam_area = ""
                  scope.appoint_date = moment(data.appoint_date).format(
                    "DD/MM/YYYY"
                  );
                  if (!data.suggest_time)
                    scope.data.suggest_time = data.appoint_date;
                  disableStatus(scope.data.status);
                  try {
                    scope.selectedDistrict = data.location.district;
                    scope.selectedWard = data.location.ward;
                    scope.selectedProvince = data.location.province;
                    scope.address = data.location.address;
                    scope.selectedDoctor = data.doctor;
                    scope.patient_code = "";
                    if (data.source.key == "hong_duc") {
                      scope.patient_code =
                        data.profile.his_profile.patient_code;
                    } else if (data.source.key == "ung_buou") {
                      scope.patient_code = data.profile.ung_buou.patient_code;
                    } else if (data.source.key == "nhi_dong") {
                      scope.patient_code = data.profile.nhi_dong.patient_code;
                    }

                    //alert(scope.patient_code)
                  } catch (ex) {
                    console.error(ex);
                  }

                  //disableStatus(scope.serial_exam.status);

                  // scope.selectedServices = scope.serial_exam.services;

                  //     scope.selectedServices = [
                  //         {
                  //             code: 'SV000123',
                  //             selected: true,
                  //             user: {
                  //                 username: '0904531347'
                  //             },
                  //             amount: 10000,
                  //             service : 'Gói khám a'
                  //         },
                  //         {
                  //             code: 'SV0001456',
                  //             user: {
                  //                 username: '0904531347'
                  //             },
                  //             amount: 20000,
                  //             service : 'Gói kham b'
                  //         }
                  //     ]
                }
              });
            };

            scope.Filter = function() {
              setDate();
              var params = {
                limit: 1000,
                page: 1
              };
              if (scope.from) params.from = scope.from;

              if (scope.to) params.to = scope.to;

              $http({
                url: LIST_ORDER,
                method: "GET",
                params: params
              }).then(success => {
                var data = commonService.Success(success);
                if (data) {
                  var list = data;
                  var listTemp = scope.selectedServices;
                  scope.selectedServices.forEach((item, index) => {
                    if (!item.selected) listTemp.splice(index, 1);
                  });

                  scope.selectedServices = listTemp;

                  list.forEach(item => {
                    if (
                      listTemp.findIndex(ele => ele.code == item.code) == -1
                    ) {
                      scope.selectedServices.push({
                        code: item.code,
                        selected: false,
                        order_status: item.order_status,
                        user: {
                          username: item.user.username
                        },
                        amount: item.invoice.totalMoney
                      });
                    }
                  });
                }
              });
            };

            scope.showItem = function(item) {
              var codeSearch = scope.codeSearch || "";
              var usernameSearch = scope.usernameSearch || "";
              var serviceSearch = scope.serviceSearch || "";
              var show = false;

              if (
                codeSearch == "" &&
                usernameSearch == "" &&
                serviceSearch == ""
              )
                show = true;

              if (codeSearch != "") {
                show = false;
                if (
                  item.code.toUpperCase().indexOf(codeSearch.toUpperCase()) > -1
                )
                  show = true;
              }

              if (serviceSearch != "") {
                show = false;
                if (
                  item.service
                    .toUpperCase()
                    .indexOf(serviceSearch.toUpperCase()) > -1
                )
                  show = true;
              }

              if (usernameSearch != "") {
                show = false;
                if (
                  item.user.username
                    .toUpperCase()
                    .indexOf(usernameSearch.toUpperCase()) > -1
                )
                  show = true;
              }

              return show;
            };

            scope.save = function() {
              if (isAdd) {
                if (!scope.nameSerial)
                  return (scope.errorHandle = {
                    type: "error",
                    message: "Bạn chưa điền tên đợt khám"
                  });

                Add();
              } else {
                Edit();
              }
            };

            scope.checkAll = function(isTrue) {
              if (isTrue)
                scope.selectedServices.forEach(item => {
                  item.selected = true;
                });
              else
                scope.selectedServices.forEach(item => {
                  item.selected = false;
                });

              calReport();
            };

            scope.itemClick = function(index, isTrue) {
              scope.selectedServices[index].selected = isTrue;
              calReport();
            };

            scope.Detail = function(index) {
              if (index == scope.showDetail) {
                scope.showDetail = null;
              } else scope.showDetail = index;
            };

            scope.searchDoctor = function(text) {
              var params = {
                name: text,
                source: scope.data.source.key
              };

              return $http({
                url: FIND_DOCTOR,
                params: params,
                method: "GET"
              }).then(success => {
                var data = commonService.Success(success);
                console.log("data ", data);
                return data.list;
              });
            };

            scope.searchProvince = function(text) {
              //alert(text);
              var params = {
                search: text
              };

              scope.selectedDistrict = null;
              scope.selectedWard = null;

              return $http({
                url: SEARCH_PROVINCE,
                params: params,
                method: "GET"
              }).then(success => {
                var data = commonService.Success(success);
                console.log("data ", data);
                return data;
              });
            };

            scope.SearchDistrict = function(text) {
              //alert(text);
              var params = {
                search: text
              };

              scope.selectedWard = null;
              if (scope.selectedProvince)
                params.province_id = scope.selectedProvince.province_id;
              return $http({
                url: SEARCH_DISTRICT,
                params: params,
                method: "GET"
              }).then(success => {
                var data = commonService.Success(success);
                console.log("data ", data);
                return data;
              });
            };

            scope.SearchWard = function(text) {
              //alert(text);
              var params = {
                search: text
              };
              if (scope.selectedDistrict)
                params.district_id = scope.selectedDistrict.district_id;
              return $http({
                url: SEARCH_WARD,
                params: params,
                method: "GET"
              }).then(success => {
                var data = commonService.Success(success);
                console.log("data ", data);
                return data;
              });
            };

            function Add() {
              $http({
                url: CREATE_SERIES_EXAM,
                method: "POST",
                data: {
                  one_health_msg: {
                    name: scope.nameSerial
                  }
                }
              }).then(success => {
                var data = commonService.Success(success);
                if (data)
                  return (scope.errorHandle = {
                    type: "success",
                    message: "Tạo đợt khám thành công."
                  });

                return (scope.errorHandle = {
                  type: "error",
                  message: "Đã có lỗi xảy ra."
                });
              });
            }

            function Edit() {
              var update = {
                status: scope.data.status,
                name: scope.data.name,
                exam_area: scope.data.exam_area,
                exam_type: scope.data.exam_type,
                time: scope.data.time,
                appoint_date: new Date(
                  moment(scope.appoint_date, "DD/MM/YYYY")
                ),
                doctor: scope.data.doctor ? scope.data.doctor.id : null,
                province: scope.selectedProvince
                  ? scope.selectedProvince.province_id
                  : null,
                district: scope.selectedDistrict
                  ? scope.selectedDistrict.district_id
                  : null,
                ward: scope.selectedWard ? scope.selectedWard.ward_id : null,
                address: scope.address ? scope.address : ""
              };

              //alert('editData ' + JSON.stringify(editData))

              $http({
                url: DETAIL_SCHE.replace(":id", scope.id),
                method: "PUT",
                data: {
                  one_health_msg: update
                }
              }).then(success => {
                var data = commonService.Success(success);
                if (data) {
                  return (scope.errorHandle = {
                    type: "success",
                    message: "Cập nhật thành công."
                  });
                }

                return (scope.errorHandle = {
                  type: "error",
                  message: "Đã có lỗi xảy ra."
                });
              });
            }

            function setDate() {
              var from = angular.element("#dateFrom").val();
              var to = angular.element("#dateTo").val();
              var dateFrom = new Date(moment(from, "DD/MM/YYYY"));
              var dateTo = new Date(moment(to, "DD/MM/YYYY"));
              scope.from = dateFrom;
              scope.to = dateTo;
            }

            function calReport() {
              var report = {
                reg_order_count: 0,
                amount: 0
              };
              scope.selectedServices.forEach(item => {
                if (item.selected) {
                  report.reg_order_count++;
                  report.amount += item.amount;
                }
              });
              scope.report = report;
            }

            function disableStatus(status) {
              scope.listStatus.forEach(item => {
                item.disabled = false;
              });

              console.error(scope.root);

              switch (status) {
                case "draft":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (
                        item.value == "refund" ||
                        item.value == "paid" ||
                        item.value == "fail"
                      )
                        item.disabled = true;
                  });
                  break;
                case "fail":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (
                        item.value == "refund" ||
                        item.value == "paid" ||
                        item.value == "draft"
                      )
                        item.disabled = true;
                  });
                  break;
                case "registed":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (
                        item.value == "draft" ||
                        item.value == "refund" ||
                        item.value == "fail"
                      ) {
                        item.disabled = true;
                      }
                  });
                  break;
                case "cancel":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (item.value == "draft" || item.value == "registed")
                        item.disabled = true;
                  });
                  break;
                case "refund":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (item.value != "refund") item.disabled = true;
                  });
                  break;
                case "done":
                  scope.listStatus.forEach(item => {
                    if (!scope.root)
                      if (item.value != "done") item.disabled = true;
                  });
                  break;
              }

              console.error(scope.listStatus);
            }
          }
        })
        .finally(function() {
          $scope.init();
        });
    }

    function LoadExamTypes(source) {
      $scope.exam_types = [
        {
          name: "Dịch vụ",
          type: "27"
        }
      ];

      var params = {
        limit: 100
      };
      if (source) params.source = source;

      $http({
        url: LIST_EXAM_TYPES,
        params: params,
        method: "GET"
      }).then(suc => {
        var data = commonService.Success(suc, true);
        if (data) {
          $scope.exam_types = data.list;
          $scope.exam_types.push({ name: "Không", type: "" });
        }
      });
    }

    function LoadExamArea(source) {
      $scope.exam_areas = [
        {
          _id: "1",
          name: "Đầu",
          ung_buou: "001",
          nhi_dong: "002",
          hong_duc: "001"
        },
        {
          _id: "2",
          name: "Mình",
          ung_buou: "002",
          nhi_dong: "003",
          hong_duc: "005"
        }
      ];

      var params = {
        limit: 100,
        show_web: true
      };

      if (source) params.source = source;

      $http({
        url: LIST_EXAM_AREA,
        method: "GET",
        params: params
      }).then(suc => {
        var data = commonService.Success(suc, true);
        if (data) $scope.exam_areas = data.list;
        $scope.exam_areas.push({
          name: "Không",
          _id: ""
        });
      });
    }

    function LoadSources(source) {
      $scope.sources = [];
      var params = {
        limit: 100
      };

      if (source) params.source = source;

      $http({
        url: LIST_SOURCE,
        method: "GET",
        params: params
      }).then(suc => {
        var data = commonService.Success(suc, true);
        if (data) $scope.sources = data.list;
      });
    }

    function LoadTimes(source) {
      $scope.times = [];
      var params = {
        limit: 100
      };

      if (source) params.source = source;

      $http({
        url: LIST_TIME,
        method: "GET",
        params: params
      }).then(suc => {
        var data = commonService.Success(suc, true);
        if (data && data.length > 0) {
          data.forEach(item => {
            $scope.times.push({
              key: item,
              value: item
            });
          });

          console.error($scope.times);
        }
      });
    }
  });
