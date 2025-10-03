/**
 * Created by Admin on 7/3/2017.
 */
angular.module("myApp").controller("DashBoardController", function ($scope, $rootScope, $storageService, $location, PrescriptionService, ParaclinicalService, PaymentHistoryService, QuestionService, UserService, CallHistoryService) {
    $scope.prescriptionCount = 0;
    $scope.questionCount = 0;
    $scope.userCount = 0;
    $scope.callCount = 0;
    $scope.totalCashIn = 0;
    $scope.totalParaclinical = 0;
    $scope.totalRevenueByDrug = 0;
    $scope.cashInStat = {
      total_day: 0,
      total_month: 0,
      total_cash: 0
    };
    $scope.dataChart = [];
    $scope.error = 0;

    var Init = function() {
      // console.log("=========> INIT NE !");
      var options = {
        type: "day",
        day: new Date().getDate(),
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
      };

      QuestionService.StatQuestion(options, function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        $scope.questionCount = 0;
        if (result.data.one_health_msg && result.data.one_health_msg.count) {
          $scope.questionCount = result.data.one_health_msg.count;
        }
      });

      PrescriptionService.StatPrescription(options, function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (result.data.one_health_msg && result.data.one_health_msg.count) {
          $scope.prescriptionCount = result.data.one_health_msg.count;
        }
      });

      UserService.StatUser(options, function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (result.data.one_health_msg && result.data.one_health_msg.count) {
          $scope.userCount = result.data.one_health_msg.count;
        }
      });

      CallHistoryService.StatCallHistory(options, function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (result.data.one_health_msg && result.data.one_health_msg.count) {
          $scope.callCount = result.data.one_health_msg.count;
        }
      });

      PaymentHistoryService.TotalCashIn(
        "napas",
        function(err, result) {
          if (
            err ||
            !result.data ||
            !result.data.result ||
            result.data.result == "false"
          )
            $scope.error = 1;
          if (
            result.data.one_health_msg.length > 0 &&
            result.data.one_health_msg[0].total_cash
          ) {
            $scope.totalCashIn = result.data.one_health_msg[0].total_cash;
          }
        }, {
          cashIn: 1
        }
      );

      ParaclinicalService.StatRevenue(function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (
          result.data.one_health_msg &&
          result.data.one_health_msg.count &&
          result.data.one_health_msg.count.length > 0
        ) {
          $scope.totalParaclinical =
            result.data.one_health_msg.count[0].total_day;
        }
      });

      PrescriptionService.StatRenvenue(function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (
          result.data.one_health_msg &&
          result.data.one_health_msg.count &&
          result.data.one_health_msg.count.length > 0
        ) {
          $scope.totalRevenueByDrug =
            result.data.one_health_msg.count[0].total_day;
        }
      });

      PaymentHistoryService.CashInStat(function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (result.data.one_health_msg.length > 0) {
          $scope.cashInStat = result.data.one_health_msg[0];
        }
      });

      CallHistoryService.GetTop5DoctorHaveManyCall(function(err, result) {
        if (
          err ||
          !result.data ||
          !result.data.result ||
          result.data.result == "false"
        )
          $scope.error = 1;
        if (result.data.one_health_msg.length > 0) {
          $scope.topDoctor = result.data.one_health_msg;
        } else {
          $scope.topDoctor;
        }
      });

      PaymentHistoryService.CashInStatMonthsInYear(options.year, function(
        err,
        result
      ) {
        /*if(err || !result.data || !result.data.result || result.data.result == "false")
                checkAndShowErrorMsg()*/
        var statMonth = [];
        if (result.data.one_health_msg.length > 0) {
          var months = result.data.one_health_msg || [];
          months.sort((a, b) => {
            return a._id - b._id;
          });
          for (var i = 0; i < months.length; i++) {
            statMonth.push(months[i].total_in_month);
          }

          // for(var i = 0; i < 12;i++){
          //     var month = (i+1);
          //     var current_month = null;
          //     for (var j =0; j < result.data.one_health_msg.length;j++){
          //         //console.log(result.data.one_health_msg[j]);
          //         if(result.data.one_health_msg[j]._id == month ){
          //             current_month = month;
          //             //console.log(result.data.one_health_msg[j].total_in_month)
          //             var objMonth = [ month,result.data.one_health_msg[j].total_in_month]
          //             statMonth.push(result.data.one_health_msg[j].total_in_month)
          //             $scope.dataChart.push(objMonth)
          //         }
          //     }

          //     if(!current_month){
          //         var objMonth = [ month,0]
          //         $scope.dataChart.push(objMonth)
          //     }
          // }

          // var divChart = $("#divChart");
          // var strOption =  "["
          // + "{ data:" + JSON.stringify($scope.dataChart) + ", points: { show: true, radius: 6}, splines: { show: true, tension: 0.45, lineWidth: 5, fill: 0 } }],"
          // + "{colors: ['#39B45A'], series: { shadowSize: 3 },xaxis:{font: { color: '#ccc' },position: 'bottom', ticks: [[ 1, 'Tháng 1' ], [ 2, 'Tháng 2' ], [ 3, 'Tháng 3' ], [ 4, 'Tháng 4' ], [ 5, 'Tháng 5' ], [ 6, 'Tháng 6' ], [ 7, 'Tháng 7' ], [ 8, 'Tháng 8' ], [ 9, 'Tháng 9' ], [ 10, 'Tháng 10' ], [ 11, 'Tháng 11' ], [ 12, 'Tháng 12' ]]},"
          // + "yaxis:{ font: { color: '#ccc' } },grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },tooltip: true, tooltipOpts: { content: '%x is %y',  defaultTheme: false, shifts: { x: 0, y: 20 } }}"

          // //console.log(strOption);
          // divChart.attr("ui-options",strOption)
          // render_ui("divChart");
          //console.log($scope.dataChart);
        }

        while (statMonth.length < 12) {
          statMonth.push(0);
        }

        $scope.data = [statMonth];
      });
    };

    $scope.labels = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ];
    $scope.series = ["Nạp tài khoản"];
    //   $scope.data = [
    //     [65, 59, 80, 81, 56, 55, 40]
    //   ];
    $scope.onClickChart = function(points, evt) {
      // console.log(points, evt);
    };
    $scope.datasetOverride = [{
      yAxisID: "y-axis-1"
    }];
    $scope.options = {
      scales: {
        yAxes: [{
          id: "y-axis-1",
          type: "linear",
          color: "#DCDCDC",
          display: true,
          position: "left"
        }]
      }
    };

    $scope.init = function() {
      try {
        $rootScope.permissions = $storageService.getSessionStorage(
          "permission_by_user"
        );
        // console.log("=====> root scope permissions", $rootScope.permissions);
        // console.error( $rootScope.permissions )
        if ($rootScope.permissions.indexOf("show_home") > -1) {
          Init();
          return;
        } else if (
          $rootScope.permissions.indexOf("list_schedule_appointments") > -1
        ) {
          $location.path("schedule_appointments");
          return;
        } else {
          // console.log(
          //   "=====> HERE3 !",
          //   $rootScope.permissions.indexOf("list_schedule_appointments")
          // );
        }
      } catch (error) {
        console.error("=====> ERROR", error.message);
      }
    };
  });