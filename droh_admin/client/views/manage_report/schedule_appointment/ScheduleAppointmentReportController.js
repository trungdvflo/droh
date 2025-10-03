
angular
  .module("myApp")
  .controller("ScheduleAppointmentReportController", function(
    $scope,
    $timeout,
    $sessionStorage,
    $localStorage,
    $http,
    $location,
    $cookies,
    $routeParams,
    $mdDialog,
    $storageService,
    commonService
  ) {
    var format = "DD/MM/YYYY";
    var REPORT = "/other_hos/schedule_appointments/report";
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = "dd/MM/yyyy hh:mm";
    $scope.sources = [
      {
        text: "Tất cả",
        key: "all"
      },
      {
        text: "Ung Bướu",
        key: "ung_buou"
      },
      {
        text: "Hồng Đức",
        key: "hong_duc"
      },
      {
        text: "Nhi Đồng",
        key: "nhi_dong"
      }
    ];

    $scope.types = [
      {
        text: "Tất cả",
        key: "all"
      },
      {
        text: "Thanh toán",
        key: "payment"
      },
      {
        text: "Hoàn tiền",
        key: "refund"
      }
    ];

    function Search(exportType) {
      var params = {
        showall: true
      };

      var dateFrom = angular.element("#dateFrom").val();
      var dateTo = angular.element("#dateTo").val();
      if (dateFrom && dateFrom != "")
        params.from = new Date(moment(dateFrom, format)).toISOString();
      if (dateTo && dateTo != "")
        params.to = new Date(
          moment(dateTo, format).add(1439, "minutes")
        ).toISOString();

      if (!params.from) {
        params.from = new Date(moment().format("MM/DD/YYYY"));
      }

      if (!params.to) {
        var toDate = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(
          1439,
          "minutes"
        );
        params.to = new Date(toDate);
      }

      if ($scope.selectedSource && $scope.selectedSource != "all") {
        params.source = $scope.selectedSource;
      }

      if ($scope.selectedType && $scope.selectedType != "all") {
        params.type = $scope.selectedType;
      }

      if ($scope.filterPatientCode) {
        params.patient_code = $scope.filterPatientCode;
      }
      if ($scope.filterOrderCode) {
        params.order_code = $scope.filterOrderCode;
      }
      if ($scope.filterInvoiceCode) {
        params.invoice_code = $scope.filterInvoiceCode;
      }
      if ($scope.filterUsername) {
        params.username = $scope.filterUsername;
      }

      //console.error('param ==',params)
      if (exportType) {
        params.export = exportType;
        var exportURL = REPORT + "?";
        var symbol = "";
        for (var key in params) {
          exportURL += symbol + key + "=" + params[key];
          symbol = "&";
        }

        exportURL += symbol + "oh_token=" + $localStorage.token;
        window.open(exportURL);
        return;
      }

      console.log("params =", params);

      //   $http({
      //     url: REPORT,
      //     method: "GET",
      //     params: params
      //   }).then(success => {

      //   });
      params.page = $scope.current_page;
      
      sendRequest(REPORT, "GET", params).then(success => {
        var data = commonService.Success(success);
        console.log("data == ", JSON.stringify(data));
        $scope.list = data.list;
        $scope.report = data.report;
        $scope.list.forEach(item => {
          if (item.invoiceType == "schedule_appointment")
            item.moneyType = "payment";
          if (item.invoiceType == "refund_schedule_appointment")
            item.moneyType = "refund";
        });
        $scope.pages = [];
        var page = Math.ceil(data.total / 20);
        var i = 1;
        while (i <= page) {
          $scope.pages.push(i);
          i++;
        }
        $scope.total_page = $scope.pages.length;
        $scope.byPage = data.byPage;
      });
    }

    function sendRequest(url, method, params) {
      return $http({ url, method, params });
    }

    $scope.SetPage = function(page) {
      $scope.current_page = page;
      Search();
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

    $scope.init = function() {
      // $scope.selectedCate = "all";
      // $scope.selectedPayment = "all"
      $scope.selectedType = "all";
      $scope.selectedSource = "all";
      $scope.current_page = 1;

      $scope.report = {
        totalPayCredit: 100000,
        totalRefund: 100000
      };

      // $scope.list = [
      //     {
      //         code : 'INV000123',
      //         creator : {
      //             username : "0904531347",
      //             first_name : "Phú",
      //             last_name : "Phạm"
      //         },
      //         user : {
      //             username : "0904531347",
      //             first_name : "Phú",
      //             last_name : "Phạm"
      //         },
      //         created_time : new Date(),
      //         moneyType : 'payment',
      //         totalCredit : 1000000,
      //         invoiceType : 'schedule_appointment',
      //     },
      //     {
      //         code : "INV000123",
      //         creator : {
      //             username : "0904531347",
      //             first_name : "Phú",
      //             last_name : "Phạm"
      //         },
      //         user : {
      //             username : "0904531347",
      //             first_name : "Phú",
      //             last_name : "Phạm"
      //         },
      //         created_time : new Date(),
      //         moneyType : 'refund',
      //         totalCredit : 1000000,
      //         invoiceType : 'schedule_appointment',
      //     }
      // ]

      Search();
    };

    $scope.Export = function(tableid) {
      var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
      //XLSX.writeFile(wb, "export.xlsx");
      Search("excel");
      //Search('pdf');
    };

    $scope.ExportUitl = function(type) {
      if (type == "excel") Search("excel");
      else if (type == "pdf") Search("pdf");
    };

    $scope.Clear = function() {
      $scope.importData = [];
      $scope.diffRecords = [];
      $scope.importCount = 0;
    };

    $scope.Submit = function(evt) {
      evt.preventDefault();
      $scope.current_page = 1;
      Search();
    };

    $scope.Detail = function(id) {};
  });
