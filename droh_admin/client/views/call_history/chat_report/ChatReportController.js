
var LIST_CHAT = '/chat'
angular.module("myApp").controller("ChatReportController", function ($scope, $mdDialog, $http, commonService, $localStorage ) {
  $scope.root = $localStorage.isRoot;
  $scope.current_page = 1;
  $scope.limit = commonService.perpage;
  $scope.format_date = "DD/MM/YYYY"
  $scope.listStatus = [
    {
      value : 1 ,
      key : "Chưa đóng"
    },
    {
      value : 2,
      key : "Đã đóng"
    },
    {
      value : "",
      key : "Tất cả"
    }
  ]
  $scope.report = {
    open : 0,
    close : 0
  }
  $scope.init = function () {
    $scope.status = "";
    $scope.durationTime = "";
    $scope.dateFrom = moment().format($scope.format_date);
    $scope.dateTo = moment().format($scope.format_date);
    $scope.Search(null, 1);
  }

  $scope.durations = [
    {
      key : '12',
      name : "sau 12 giờ"
    },
    {
      key : '24',
      name : "sau 24 giờ"
    },
    {
      key : '48',
      name : "sau 48 giờ"
    },
    {
      key : '68',
      name : "sau 68 giờ"
    },
    {
      key : "",
      name : "Không"
    }
  ]


  $scope.Search = function (evt, page) {
    try {

      var params = {
        page: page || 1,
        limit: $scope.limit,
        type : 'doctor' // just report doctor chat
      }

      
      var dateFrom = angular.element("#dateFrom").val();
      var dateTo = angular.element("#dateTo").val();
      if (dateFrom && dateFrom != "")
          params.from = new Date(moment(dateFrom,   $scope.format_date )).toISOString()
      if (dateTo && dateTo != "")
          params.to = new Date(moment(dateTo,$scope.format_date ).add(1439, 'minutes')).toISOString()

      if (!params.from) {
          params.from = new Date(moment().format($scope.format_date ))
      }

      if (!params.to) {
          var toDate = moment(moment().format($scope.format_date ),$scope.format_date ).add(1439, 'minutes')
          params.to = new Date(toDate)
      }

      if ($scope.durationTime && $scope.durationTime !=""){
        params.after_duration = $scope.durationTime;
      }

      if ($scope.username_doctor && $scope.username_doctor.trim() !==""){
        params.username_doctor = $scope.username_doctor
      }

      if ($scope.username_patient && $scope.username_patient.trim() !==""){
        params.username_patient = $scope.username_patient
      }

      if ($scope.status && $scope.status != ""){
        params.status = $scope.status;
      }

      $http({
        url: LIST_CHAT,
        method: 'GET',
        params: params
      }).then(suc => {
        var data = commonService.Success(suc, true);

        if (data) {
          $scope.list = data.list;
          
          $scope.list.forEach(item => {
            let days = moment().diff(moment(item.last_message_time), 'days');
            let hours = moment().diff(moment(item.last_message_time), 'hours') % 24;
            let minutes = moment().diff(moment(item.last_message_time), 'minutes') % 60;
            item.isLate = false;
            if (((days == 1 && hours > 12) || days >2) && item.status != 2 )
              item.isLate = true;
            item.duration = `${days} ngày, ${hours} giờ, ${minutes} phút`
          })
          $scope.report =  data.report;
       
          CallPage(data.count, $scope.limit)
          

        }
      })

    } catch (ex) {
      console.error(ex);
    }
  }

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
    console.log($scope.paging);
  }

})