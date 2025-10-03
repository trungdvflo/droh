angular.module("myApp").controller("AccoutingReportController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService, constant ) {
  $scope.root = $localStorage.isRoot;
  $scope.current_page = 1;
  $scope.limit = commonService.perpage;
  // $scope.format_date = constant.FORMAT_DATE_UPPERCASE;
  let ACCOUNTING_REPORT = "/report/accounting/list";
  let PREFIX_SERVER_REPORT = commonService.PREFIX_SERVER_REPORT;
  let ACCOUNTING_EXPORT = PREFIX_SERVER_REPORT + '/ex/bytemplatefile';
  let ACCOUNTING_UPDATE = "/accounting/:id";
  let GET_USER_BY_ID  = '/users/:id';
  let listExpenditure = ['expenditure','accreditative_mb_bank','accreditative_vcb_bank'];
  $scope.current_user = commonService.getCurrentUserId();
  $scope.report = { count : 0, origin : 0, discount : 0, total : 0, cash_basic : 0 }
  $scope.clickedNumber = 0;
  $scope.paymentTypes = [
    {
      name : "Trả trước",
      key : 'prepay'
    },
    {
      name : "Trả sau",
      key : "postpaid"
    },
    {
      name : "Tất cả",
      key : ""
    }
  ]
  $scope.init = function(){
      window.localStorage.setItem('accounting-list-excel', []);
      // $scope.dateFrom = moment().format($scope.format_date);
      // $scope.dateTo = moment().format($scope.format_date);
      $scope.paymentType = "";
      $scope.Search(null,1);
  }
  
  $scope.Search = function (evt, page, exportType = "") {
    $scope.list = [];
    $scope.report = {
      count: 0,
      origin: 0,
      discount: 0,
      total: 0,
      cash_basic: 0
    }

    var params = {
      limit: $scope.limit,
      page: page || 1
    }
    $scope.current_page = page;

    var dateFrom = angular.element("#dateFrom").val();
    var dateTo = angular.element("#dateTo").val();
    let accoutings = window.localStorage.getItem('accounting-list-excel') ? JSON.parse(window.localStorage.getItem('accounting-list-excel')) : [];

    /* -------------------------------- DATE TIME ------------------------------- */
    if (dateFrom && dateFrom != ""){
      params.from = new Date(moment(dateFrom, "DD/MM/YYYY"));
    }
    if (dateTo && dateTo != ""){
      params.to = new Date(moment(dateTo, "DD/MM/YYYY").add(1439, "minutes"));
    }
    
    if (!params.from) { params.from = new Date(moment().format("MM/DD/YYYY")); }

    if (!params.to) { params.to = new Date(moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes")); }
    /* -------------------------------- DATE TIME ------------------------------- */
    
    if ($scope.username_confirm && $scope.username_confirm.trim != "") { params.username_confirm = $scope.username_confirm; }

    if ($scope.accounting_id) { params.accounting_id = $scope.accounting_id; }
    
    if (exportType === "excel") {
      params.export = exportType;
      params.template = "COD";
      let exportURL = ACCOUNTING_REPORT + "?";
      let symbol = "";
      for (let key in params) {
        exportURL += symbol + key + "=" + params[key];
        symbol = "&";
      }

      exportURL += symbol + "oh_token=" + $localStorage.token;

      return window.open(exportURL);
    }else if (exportType === "excel-export") {
      if (accoutings.length === 0) { return $mdDialog.show($mdDialog.alert().title('Thông báo').textContent('Vui lòng chọn hoá đơn hạch toán.').ariaLabel('Thông báo').ok('Đóng')) }
      params.title = "Báo cáo hạch toán"
      params.export = exportType;
      params.template = "COD";
      params.accoutings = JSON.stringify(accoutings);
      let exportURL = ACCOUNTING_REPORT + "?";
      let symbol = "";
      
      for (let key in params) {
        exportURL += symbol + key + "=" + params[key];
        symbol = "&";
      }

      exportURL += symbol + "oh_token=" + $localStorage.token;
      window.localStorage.setItem('accounting-list-excel', []);
      $scope.clickedNumber = 0;
      return window.open(exportURL);
    }else {
      $http({
        url: ACCOUNTING_REPORT,
        method: 'GET',
        params: params
      }).then(suc => {
        let data = commonService.Success(suc, true);
        CallPage(data.count, $scope.limit) 
        if (!suc.data) { return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.') }
        if (!suc.data.result == 'false') { return alert(suc.data.error.message) }
        if (data && data.count && data.count > 0) {
          $scope.list = data.list || [];
          $scope.report = data.report;
          $scope.invoices = [];
          $scope.list.forEach(item => {
            item.totalInvoiecCredit = 0;
            if (item.type) { item.acc_type = commonService.accoutingType(item.type); }
            if (item.invoices && item.invoices.length !== 0) {
              item.invoices.forEach(invoice => {
                if (invoice.invoiceRefund || invoice.invoiceType === 'debit') {  
                  item.totalInvoiecCredit -= invoice.totalCredit;
                }else{
                  item.totalInvoiecCredit += invoice.totalCredit;
                }
                $scope.invoices.push(item);
              });
            }
          })
        }
      })
    }
  }

  $scope.DetailInvoice = function (accounting, totalCredit) {
    $mdDialog
    .show({
      templateUrl: "client/views/manage_report/accounting/popup_detail_accounting.html",
      locals: {
        accounting : accounting,
        accounting_id : accounting._id,
        invoices : accounting.invoices,
        totalInvoiecCredit : totalCredit,
        commonService : commonService
      },
      controller: function (scope, locals) {          
        scope.invoices = locals.invoices;
        scope.accounting = locals.accounting;
        scope.commonService = locals.commonService;
        scope.accounting_id = locals.accounting_id;
        scope.totalInvoiecCredit = locals.totalInvoiecCredit;
        
        scope.InvoiceExportPDF = async function () {
          let params = {};
          let isExpentudite = listExpenditure.indexOf(scope.accounting.type) > -1;
          params.accounting_id = scope.accounting_id;
          params.template = "EXPENDITURE_INVOICE_PDF";
          params.name = isExpentudite ? 'Báo cáo trả tiền' : 'Báo cáo thu tiền';
          params.isCashInSource = scope.accounting.type == 'revenue' ? true : false
          urlExport = await $scope.Export(ACCOUNTING_REPORT, params, "pdf");
          return window.open(urlExport);
        }

        scope.InvoiceExport = async function () {
          $mdDialog.hide();
          $mdDialog.show({ templateUrl: "client/views/manage_report/accounting/popupExport.html", locals: { data: scope.accounting }, controller: scope.controllerPopupExport }).finally(() => { })
          // let params = {};
          // let urlPDF = await $scope.Export(ACCOUNTING_REPORT, params, 'pdf');
          // return window.open(urlPDF);
        }
        scope.controllerPopupExport = function (scope, locals) {
          
          scope.accounting = locals.data;

          scope.export = async function (evt) {
            scope.submited = true;
            evt.preventDefault();

            if (!scope.reason || !scope.sender) { return false; }
            let params = {};
            params.sender = scope.sender;
            params.reason = scope.reason;
            params.accounting_type = scope.accounting.type;
            params.template = commonService.templateExportName(params.accounting_type);
            params.accounting_id = scope.accounting._id;
            let urlPDF = await $scope.Export(ACCOUNTING_REPORT, params, 'pdf');
            window.open(urlPDF);
            scope.submited = false;
          }
          scope.close = function () { $mdDialog.hide(); }
        }
        scope.Close = () =>{ $mdDialog.hide() }
      }
    }).finally(() => {
      $scope.Search(null, 1);
    });
  }

  /* ----------------------------- Checked Listing ---------------------------- */
  $scope.CheckAll = function () {
    ++ $scope.clickedNumber;

    let isChooseAll = false;
    if ($scope.clickedNumber % 2 === 0) {
      isChooseAll = false;
    }else{
      isChooseAll = true;
    }
    $scope.toggle(null, isChooseAll);
  }

  $scope.existsAll = function () {
    return $scope.clickedNumber % 2 !== 0;
  }

  $scope.toggle = function (item, isChooseAll) {
    let listTemp = window.localStorage.getItem('accounting-list-excel') ? JSON.parse(window.localStorage.getItem('accounting-list-excel')) : [];

    if (isChooseAll) {
      for (let i = 0; i < $scope.list.length; i++) {
        const accoutingItem = $scope.list[i];
        listTemp.push(accoutingItem._id);
      }
    } else {
      if (isChooseAll === false) {
        listTemp = [];
      }else{
        let idx = listTemp.findIndex(index => index === item._id);
        if (idx > -1) {
          listTemp.splice(idx, 1);
        } else {
          listTemp.push(item._id);
        }
      }
    }
    
    window.localStorage.setItem('accounting-list-excel', JSON.stringify(listTemp));
  };

  $scope.exists = function (item, isUncheck) {
    if (isUncheck) { return false; }
    let listTemp = window.localStorage.getItem('accounting-list-excel') ? JSON.parse(window.localStorage.getItem('accounting-list-excel')) : [];
    return listTemp.findIndex(index => index === item._id) > -1;
  };
  /* ----------------------------- Checked Listing ---------------------------- */
  
  $scope.Export = function (url, params, exportType) {
    return new Promise((resolve) => {
      params.export = exportType;
      if (Array.isArray(params.invoiceType)) {
        params.invoiceType = JSON.stringify(params.invoiceType);
      }
      let exportURL = url + "?";
      let symbol = "";
      for (let key in params) {
        exportURL += symbol + key + "=" + params[key];
        symbol = "&";
      }
      return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
    })

  }

  $scope.ExportAccouting = async function (accounting) {
    let invoices = accounting.invoices || [];
    let totalCredit = 0;
    if (invoices.length !== 0) {
      invoices.forEach(invoice => {
        totalCredit += invoice.invoiceRefund ? 0 : invoice.totalCredit;
      });
    }
    let name_result = accounting.acc_type + ".xlsx";
    let reason = await getReasonExcel(accounting.type, $scope.current_user);
    let dataExcel = { date : new Date(), reason : reason, amount : totalCredit.toLocaleString(), amount_text : commonService.convertMoneyToText(totalCredit) }
    let data = { template : accounting.type , data: dataExcel };
    
    $http({ url: ACCOUNTING_EXPORT, method: "POST", data: data, headers: { 'Content-type': 'application/json' }, responseType: 'arraybuffer' }).then(function (data) {
      $http({ url: ACCOUNTING_UPDATE.replace(":id", accounting._id), method: "PUT", data: { isExport : true }}).then(function (result) {
        if (!result || !result.data || !result.data.result || result.data.result == "false") {
          $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật thời gian xuất hạch toán').ariaLabel('Cảnh báo').ok('Đóng'))
        }
      })
      var blob = new Blob([data.data], { type: 'application/vnd.ms-excel' });
      if (window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveOrOpenBlob(blob, name_result);
      } else {
        var anchor = angular.element('<a/>');
        anchor.css({ display: 'none' });
        angular.element(document.body).append(anchor);
        anchor.attr({ href: (window.URL || window.webkitURL).createObjectURL(blob), target: '_blank', download: name_result })[0].click();
        anchor.remove();
      }
    }); 
  }

  function getReasonExcel(type, userId) {
    return new Promise(resolve => {
      $http({ url: GET_USER_BY_ID.replace(":id", userId) }).then(result => {
        let reason = "";
        try {
          if (!result ||!result.data ||!result.data.result ||result.data.result == "false") {
            $mdDialog.show($mdDialog.alert().title('Thông báo').textContent('Lỗi lấy thông tin người đăng nhập').ariaLabel('Thông báo').ok('Đóng'))
          }
          let user = commonService.Success(result)[0];
          if (type === "revenue") {
            reason = 'Thu tiền Topup ' + user.username;
          }else{
            reason = 'Chi trả tiền thu hộ Bệnh Viện Hồng Đức theo bảng kê đính kèm';
          }
          
          resolve(reason);
        } catch (error) {
          $mdDialog.show($mdDialog.alert().title('Thông báo').textContent(error).ariaLabel('Thông báo').ok('Đóng'))
          resolve(reason);
        }
      });
    });
  }

  function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
      console.log($scope.paging);
  }

})