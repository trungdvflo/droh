angular.module("myApp").controller("VideoCallScheduleController", function ($scope, $localStorage, $http, $mdDialog, commonService, constant, UserService, $sessionStorage, Helper) {
  let VIDEO_CALL_SCHEDULE = "/video_call_schedule";
  const PUSH_NOTIFY_DOCTOR = "/firebase-token/push-notification";
  const CANCEL_BOOKING = "/video_call_schedule/cancel_booking";
  const USER_ID = $sessionStorage.user;
  const USER_TOKEN = $localStorage.token;
  $scope.isRoot = $localStorage.isRoot;
  $scope.current_page = 1;
  $scope.limit = commonService.perpage;
  $scope.permission = commonService.getPermission() || [];
  $scope.status = 'all';
  $scope.current_user = "";
  $scope.statuses = [
    {
      value : "Tất cả",
      key: "all"
    },
    {
      value: "Đã gọi",
      key: "called",
    },
    {
      value: 'Hết hạn',
      key: "expired",
    },
    {
      value: 'Huỷ bỏ',
      key: "cancel",
    }
  ]
  $scope.active = false;
  $scope.scripts = [];

  $scope.Search = async function (evt, page, exportType = "") {
    $scope.active = true;
    let params = { }; // refundType: $scope.selectedRefundType 
    //Start Time
    let dateFromStartTime = angular.element("#dateFromStartTime").val();
    let dateToStartTime = angular.element("#dateToStartTime").val();

    // if (!dateFromStartTime) {
    //   dateFromStartTime = moment().format('DD/MM/YYYY'); 
    // }
    // if(!dateToStartTime){
    //     dateToStartTime = moment().format('DD/MM/YYYY');
    // }

    if (dateFromStartTime && dateFromStartTime != '') {
      let fromDateStartTime = dateFromStartTime;
      params.from_start_time = new Date(moment(fromDateStartTime,"DD/MM/YYYY"));
      $scope.dateFromStartTime = moment(fromDateStartTime,"DD/MM/YYYY").format('DD/MM/YYYY');
    }

    if (dateToStartTime && dateToStartTime != '') {
      let toDateStartTime = dateToStartTime;
      params.to_start_time = new Date(moment(toDateStartTime,"DD/MM/YYYY").add(1439, "minutes"));
      $scope.dateToStartTime = moment(toDateStartTime,"DD/MM/YYYY").format('DD/MM/YYYY');
    }
    
    //Created Time
    let dateFromCreatedTime = angular.element("#dateFromCreatedTime").val();
    let dateToCreatedTime = angular.element("#dateToCreatedTime").val();

    // if (!dateFromCreatedTime) {
    //   dateFromCreatedTime = moment().format('DD/MM/YYYY'); 
    // }
    // if(!dateToCreatedTime){
    //     dateToCreatedTime = moment().format('DD/MM/YYYY');
    // }
    if (dateFromCreatedTime || dateFromCreatedTime != '') {
      let fromDateCreatedTime = dateFromCreatedTime;
      params.from_created_time = new Date(moment(fromDateCreatedTime,"DD/MM/YYYY"));
      $scope.dateFromCreatedTime = moment(fromDateCreatedTime,"DD/MM/YYYY").format('DD/MM/YYYY');
    }
    
    if (dateToCreatedTime || dateToCreatedTime != '') {
      let toDateCreatedTime = dateToCreatedTime;
      params.to_created_time = new Date(moment(toDateCreatedTime,"DD/MM/YYYY").add(1439, "minutes"));
      $scope.dateToCreatedTime = moment(toDateCreatedTime,"DD/MM/YYYY").format('DD/MM/YYYY');
    }
    

    $scope.current_page = page;
    params.page = page || 1;
    params.limit = $scope.limit;

    if ($scope.status !== 'all') {
      params.status = $scope.status;
    }

    if ($scope.doctor) {
      params.doctor = $scope.doctor;
    }

    if ($scope.patient) {
      params.patient = $scope.patient;
    }

    $http({
      url: VIDEO_CALL_SCHEDULE,
      method: "GET",
      params: params
    })
    // $http.get('/client/views/video_call_schedule/DemoList.json')
    .then(success => {
      // let data = success.data.one_health_msg;
      this.list = [];
      let data = commonService.Success(success);
      if ((!data && !data.one_health_msg) || data.one_health_msg.count == 0 || !data.one_health_msg.list || data.one_health_msg.list.length == 0) {
        return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent("Không có dữ liệu. Vui lòng thử lại.").ok("ĐÓNG"));
      }
      CallPage(data.one_health_msg.count, $scope.limit);
      $scope.list = data.one_health_msg.list;
      
      this.list.forEach(item => {
        let now = new Date().getTime();
        let current_time = new Date(item.start_time).getTime();
        let remain_time = now - current_time;
        item.date = moment(current_time).format("DD-MM-YYYY");
        // item.color = "success";
        let status = item.status;
        if (status === "called") {
          item.color = "success";
        } else if (status === "expired") {
          item.color = "active";
        } else if (status === "cancel") {
          item.color = "active";
        } else {
          if (remain_time <= constant.TIME_ALERT_WANING && remain_time > 0) {
            item.color = "danger";
          } else if (remain_time <= 0 && remain_time >= (constant.TIME_ALERT)) {
            item.color = "warning";
          }
        }
      });

    });
    
    if ($scope.active === true) {
      setTimeout(() => {
        if ($scope.active === false) { return false; }
        $scope.Search(null,1);
      }, constant.TIME_REFESH_DATA);  
    }

  };

  $scope.resetPage = function () {
    $scope.list = [];
    $scope.totalInvoice = 0;
    $scope.report = null;
  };

  $scope.init = function () {
    $scope.Search(null, 1);
    UserService.FindUserByID(USER_ID, function (err, result) {
      if (err || !result.data) {
        return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent("Lỗi kết nồi vui lòng thử lại.").ok("ĐÓNG"));;
      }
      if (result.data && result.data.result !== "true" && result.data.error) {
        return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent(result.data.error).ok("ĐÓNG"));;  
      }

      $scope.current_user = result.data.one_health_msg && result.data.one_health_msg.length !== 0 ? result.data.one_health_msg[0] : "";
    })
    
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

  $scope.clearSearchTerm = function() {
    $scope.searchTerm = '';
  };

  $scope.Detail = function (booking) {
    $mdDialog.show({
      templateUrl: "client/views/video_call_schedule/popup_detail_video_call_schedule.html",
      locals: {
        current_user : this.current_user,
        booking: booking,
        token: USER_TOKEN,
      },
      controller: function (scope, locals) {
        scope.booking = locals.booking;
        scope._id = locals._id;
        scope.createdDateRefundOtps = [
          {
            key: 'current_date',
            value: 'Ngày hiện tại',
            show: true
          },
          {
            key: 'same_invoice_date',
            value: 'Ngày tạo hóa đơn thanh toán',
            show: true
          },
          {
            key: 'custom_date',
            value: 'Chọn Ngày',
            show: false
          }
        ]
        scope.units = [
          {
            name: 'Credit',
            value: 'credit'
          },
          {
            name: 'Tiền mặt',
            value: 'vnd'
          }
        ]
        scope.refundOpts = [
          {
            key: 'all_bill',
            value: 'Hoàn tiền toàn bill'
          },
          {
            key: 'multi_time',
            value: 'Hoàn tiền một phần'
          }
        ]
        scope.token = locals.token;
        scope.showingCancelBooking = false;
        scope.current_user = locals.current_user;
        
        function Init() {
          scope.selectedDateOpt = 'current_date';
          scope.selectedTypeRefund = 'all_bill';
          scope.selectedUnit = 'credit';
          
          if (scope.booking.status !== "cancel") { scope.showingCancelBooking = true; }
        }

        scope.cancelBooking = function () {
          CancelBooking(scope.booking._id);
        }

        scope.close = function () {
          $mdDialog.hide();
        };
        
        scope.sendNotify = function (booking) {
          
          if (!scope.booking.doctor && !scope.booking.doctor.username) {
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent(`Không đủ dữ liệu thông báo. Vui lòng thử lại`).ok("ĐÓNG"));
          }
          const data = {
            "to": scope.booking.doctor.username,
            "data" : {
              "title" : "Gọi đặt khám",
              "body" : `Còn ${Helper.GetTimeRemain(new Date(booking.start_time))} tới thời gian đặt khám.`,
              "type": 1007,
              "extra" : {
                    "invoiceId": booking.invoice && booking.invoice._id ? booking.invoice._id : "",
                    "badge": "1",
                    "examId": booking._id
                  }
            }
          }
          
          $http({ method: "POST", url: PUSH_NOTIFY_DOCTOR, data: data }).then(suc => {
            let data = commonService.Success(suc);
            if (data.result !== "true") {
              return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent("Có lỗi khi gửi thông báo. Vui lòng thử lại.").ok("ĐÓNG"));
            }
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent("Gửi thông báo thành công.").ok("ĐÓNG"));
          })
        }

        function CancelBooking(id) {
          let data = { "one_health_msg": { "note": scope.refund_note || "", bookingId: id } };
          $http({ method: "POST", url: CANCEL_BOOKING, data: data }).then(suc => {
            if (!suc || !suc.data || suc.data.result == "false") {
              return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent(suc.data.error).ok("ĐÓNG"));
            }
            if (!suc || !suc.data || !suc.data.result || suc.data.result == 'false') {
              return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent(suc.data.error).ok("ĐÓNG"));
            }
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title("Cảnh báo").textContent('Huỷ lịch hẹn thành công').ok("ĐÓNG"));
          })
        }

        Init();

      }
    }).finally(() => {
      $scope.Search(null, 1);
    })
  }

  $scope.$on('$destroy', function iVeBeenDismissed() {
    $scope.active = false;
  })

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
  }


});