
angular.module("myApp").controller("ScheduleAppointmentNewReportController", function($scope,$timeout,$sessionStorage,$localStorage,$http,$location,$cookies,$routeParams,$mdDialog,$storageService,commonService, constant) {
  var format = "DD/MM/YYYY";
  var REPORT = "/report/schedule-appointment/list";
  $scope.isRoot = $localStorage.isRoot;
  $scope.format_datetime = "dd/MM/yyyy hh:mm";

  $scope.sources = constant.SOURCE;
  $scope.types = constant.PAYMENT_TYPE;
  $scope.limit = 20;
  $scope.current_page = 1;
  $scope.totalRecords = 0;
  $scope.Search = function (exportType, page) {
    var params = {};

    var dateFrom = angular.element("#dateFrom").val();
    var dateTo = angular.element("#dateTo").val();
    
    if (dateFrom && dateFrom != "") { params.from = new Date(moment(dateFrom, format)).toISOString(); }
    
    if (dateTo && dateTo != "") { params.to = new Date(moment(dateTo, format).add(1439, "minutes")).toISOString(); }

    if (!params.from) { params.from = new Date(moment().format("MM/DD/YYYY")); }

    if (!params.to) {
      var toDate = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes").toISOString();
      params.to = new Date(toDate);
    }

    if ($scope.selectedSource && $scope.selectedSource != "all") {
      params.schedule_appointment_source = $scope.selectedSource;
    }

    if ($scope.selectedType && $scope.selectedType != "all") {
      params.schedule_appointment_type = $scope.selectedType;
    }
    
    if ($scope.filterPatientCode) {
      params.patient_code_schedule_appointment = $scope.filterPatientCode;
    }
    if ($scope.filterOrderCode) {
      params.schedule_appointment_code = $scope.filterOrderCode;
    }
    if ($scope.filterInvoiceCode) {
      params.code = $scope.filterInvoiceCode;
    }
    if ($scope.filterUsername) {
      params.username = $scope.filterUsername;
    }

    //console.error('param ==',params)
    if (exportType) {
      params.export = exportType;
      params.page = 1;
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
    $scope.current_page = page;
    params.page = page || 1;
    params.limit = $scope.limit;
    
    console.log("params =", params);
    $http({ url: REPORT, method: "GET", params: params }).then(success => {
      let data = commonService.Success(success);
      /* --------------------------------- Paging --------------------------------- */
      if (data.count) { $scope.totalRecords = data.count; }
      CallPage($scope.totalRecords, $scope.limit);
      
      if (data.report) { $scope.report = data.report;}
      
      $scope.list = data.list;  
      $scope.total_payment_by_page = 0;
      $scope.total_refund_by_page = 0;
      if ($scope.list && $scope.list.length !== 0) {
        $scope.list.forEach(item => {
          if (item.invoiceType == "schedule_appointment"){
            item.moneyType = "payment";
            $scope.total_payment_by_page += item.totalCredit;
          }
          if (item.invoiceType == "refund_schedule_appointment"){
            item.moneyType = "refund";
            $scope.total_refund_by_page += item.totalCredit;
          }
          if (item.item && item.item.amount_origin) {
            item.book_price = item.originCredit - item.item.amount_origin;
          }else{
            item.book_price = item.originCredit;
          }
        });
      }
    });
  }

  $scope.init = function() {
    $scope.selectedType = "all";
    $scope.selectedSource = "all";
    $scope.current_page = 1;

    $scope.report = {
      totalPayCredit: 100000,
      totalRefund: 100000
    };

    $scope.Search();
  };

  $scope.Export = function(tableid) {
    var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
    //XLSX.writeFile(wb, "export.xlsx");
    $scope.Search("excel");
    //Search('pdf');
  };

  $scope.ExportUitl = function(type) {
    if (type == "excel") $scope.Search("excel");
    else if (type == "pdf") $scope.Search("pdf");
  };

  $scope.Clear = function() {
    $scope.importData = [];
    $scope.diffRecords = [];
    $scope.importCount = 0;
  };

  $scope.Submit = function(evt) {
    evt.preventDefault(); 
    $scope.current_page = 1;
    $scope.limit = 20;
    $scope.Search(null,1);
  };

  $scope.Detail = function(id) {};

  function CallPage(total, limit) {
    if (total) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);  
    }
  }
});
