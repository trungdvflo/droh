angular.module("myApp").controller("FeedbackController", function ($scope, $localStorage, $http, $mdDialog, commonService, constants, TakebloodService) {
  let format = "DD/MM/YYYY";
  let FEEDBACK_REPORT_LIST = "/takeblood/order/feedback-report";
  let DETAIL_INVOICE = "/invoices/:id";
  let REFUND_INVOICE = "/invoices/refund/:id"; 

  $scope.isRoot = $localStorage.isRoot;
  $scope.current_user = commonService.getCurrentUserId();
  $scope.current_page = 1;
  $scope.limit = commonService.perpage;
  $scope.format_datetime = "dd/MM/yyyy hh:mm";
  $scope.permission = commonService.getPermission() || [];


  $scope.clickedExpand = false;

  $scope.Search = async function (evt, page, exportType = "") { 
    $scope.resetPage();
    let params = {};
    let dateFrom = angular.element("#dateFrom").val();
    let dateTo = angular.element("#dateTo").val();
    
    $scope.submit = true;
    $scope.paymentType = 'all';
    $scope.selectedAccountings = [];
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
      let toDate = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes");
      params.to = new Date(toDate);
    }

    option = $scope.selectedCate;
    params.page = page || 1;
    params.limit = $scope.limit;

    if ($scope.user) {
      params["user"] = $scope.user;
    }

    if ($scope.code) {
      params["code"] = $scope.code;
    }

    if ($scope.shipper) {
      params["shipper"] = $scope.shipper;
    }

    $http({
      url: FEEDBACK_REPORT_LIST,
      method: "GET",
      params: params
    }).then(success => {
      let data = commonService.Success(success);
      $scope.count = data.count;
      CallPage(data.count, $scope.limit);
      $scope.list = data.list;
      $scope.report = data.report;
    });
  };

  $scope.resetPage = function () {
    $scope.list = [];
    $scope.totalInvoice = 0;
    $scope.report = null;
  };

  $scope.init = function () {
    $scope.selectedCate = "all";
    $scope.selectedPayment = "all";
    $scope.selectedType = "all";
    $scope.dateFrom = moment().format("DD/MM/YYYY") + " 00:00";
    $scope.dateTo = moment().format("DD/MM/YYYY hh:mm");
    $scope.Search(null, 1);
  };

  $scope.Submit = function (evt) {
    evt.preventDefault();
    $scope.current_page = 1;
    $scope.Search(null, 1);
  };

  $scope.ShowOrderDetaiPopup = function (code) {
      //code = "SV62004783";
      TakebloodService.ShowOrderDetail(code);
  }

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
  }
});