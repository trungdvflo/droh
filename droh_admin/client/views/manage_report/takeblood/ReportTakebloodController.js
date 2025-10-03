angular.module("myApp").controller("ReportTakebloodController", function ($scope, $localStorage, $http, $mdDialog, commonService, constants) {
  let format = "DD/MM/YYYY";
  let TAKEBLOOD_REPORT_LIST = "/report/takeblood/list";
  let DETAIL_INVOICE = "/invoices/:id";
  let REFUND_INVOICE = "/invoices/refund/:id"; 

  $scope.isRoot = $localStorage.isRoot;
  $scope.current_user = commonService.getCurrentUserId();
  $scope.current_page = 1;
  $scope.limit = commonService.perpage;
  $scope.format_datetime = "dd/MM/yyyy hh:mm";
  $scope.selectedAccountings = [];
  $scope.permission = commonService.getPermission() || [];

  $scope.statuses = [
    { key: "Chờ xác nhận", value: 1 }, 
    { key: "Mới tạo", value: 2 }, 
    { key: "Xác nhận thanh toán(Trả trước)", value: 3 }, 
    { key: "Xác nhận thanh toán(Trả sau)", value: 4 }, 
    { key: "Chờ giao hàng", value: 5 }, 
    { key: "Hoàn thành", value: 6 }, 
    { key: "Hủy", value: 7 }, 
    { key: "Đã hoàn tiền", value: 8 }
  ];

  $scope.totalRefund = 0;
  $scope.totalPayment = 0;
  $scope.cashtypes = [
    {
      value: "Tất cả",
      key: "all"
    },
    {
      value: "Thanh toán",
      key: "payment"
    },
    {
      value: "Hoàn tiền",
      key: "refund"
    }
  ];
  $scope.payments = [{
    value: "Tất cả",
    key: "all"
  },
  {
    value: "Trả bằng credit",
    key: "prepay"
  },
  {
    value: "Trả bằng tiền mặt",
    key: "postpaid"
  }
  ];
  $scope.refundType = [
    {
      value: "Tất cả",
      key: ""
    },
    {
      value: "Credit",
      key: "credit"
    },
    {
      value: "Tiền mặt",
      key: "money"
    }
  ];
  $scope.selectedRefundType = "";
  $scope.list_user = [];
  $scope.clickedExpand = false;

  $scope.isShowPayment = true;
  $scope.isShowService = true;
  $scope.isShowRefund = true;

  $scope.Search = async function (evt, page, exportType = "") { 
    $scope.resetPage();
    let params = {};
    let dateFrom = angular.element("#dateFrom").val();
    let dateTo = angular.element("#dateTo").val();
    let batchDate = angular.element("#batchDate").val() ? angular.element("#batchDate").val() : $scope.batchDate;
    
    $scope.list_user = [];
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

    if ($scope.code) {
      params["code"] = $scope.code
    }

    if ($scope.user) {
      params["username_creator"] = $scope.user;
    }

    if ($scope.order_code) {
      params["order_code"] = $scope.order_code;
    }

    if ($scope.order_user_confirm) {
      params["order_user_confirm"] = $scope.order_user_confirm;
    }

    if(batchDate && batchDate !=""){
        params["order_batchDate"] = new Date(moment(batchDate, format )).toISOString();
    }
    
    if ($scope.order_shipper) {
      params["order_shipper"] = $scope.order_shipper;
    }

    if (exportType) {
      params.template = "TAKE_BLOOD";
      params.title = 'Báo cáo lấy máu tại nhà';
      let urlExport = await $scope.Export(TAKEBLOOD_REPORT_LIST, params, exportType);
      return window.open(urlExport);
    }

    $http({
      url: TAKEBLOOD_REPORT_LIST,
      method: "GET",
      params: params
    }).then(success => {
      let data = commonService.Success(success);
      data.count = data.count ? data.count : (data.report ? data.report.totalInvoice :0) ;
      CallPage(data.count, $scope.limit);
      $scope.list = data.list;
      $scope.totalInvoice = data.count;
      $scope.report = data.report;
      $scope.listInvoiceRefund = data.listInvoiceRefund || [];
      $scope.listCodeRefund = data.listCodeRefund || [];
      
      // if ($scope.list && $scope.list.length !== 0) {
      //   $scope.list.forEach(item => {
      //     item.invoiceTypeTitle = commonService.invoiceType(item.invoiceType);
      //     if (item.invoiceRefund) {
      //       item.moneyType = "refund";
      //     } else {
      //       item.moneyType = "payment";
      //     }
      //   });
      // }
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
    $scope.dateFrom = moment().format("DD/MM/YYYY");
    $scope.dateTo = moment().format("DD/MM/YYYY");
    $scope.Search(null, 1);
  };

  $scope.Submit = function (evt) {
    evt.preventDefault();
    $scope.current_page = 1;
    $scope.Search(null, 1);
  };

  $scope.Detail = function (id) {
    $mdDialog
      .show({
        templateUrl: "client/views/manage_report/popup_detail_invoice.html",
        locals: {
          id: id,
          format_datetime: $scope.format_datetime,
          report: $scope.report,
          invoicePayment: $scope.invoicePayment,
          invoiceRefund: $scope.invoiceRefund,
          invoiceCashIn: $scope.invoiceCashIn
        },
        controller: function (scope, locals) {
          scope.format_datetime = locals.format_datetime;
          scope.report = locals.report;
          scope.invoiceTypeinvoiceTypes =
            locals.report.invoiceTypeinvoiceTypes;
          scope.invoicePayment = locals.invoicePayment;
          scope.invoiceRefund = locals.invoiceRefund;
          scope.invoiceCashIn = locals.invoiceCashIn;

          scope.createdDateRefundOtps = [{
            key: "current_date",
            value: "Ngày hiện tại",
            show: true
          },
          {
            key: "same_invoice_date",
            value: "Ngày tạo hóa đơn thanh toán",
            show: true
          },
          {
            key: "custom_date",
            value: "Chọn Ngày",
            show: false
          }
          ];
          scope.units = [{
            name: "Credit",
            value: "credit"
          },
          {
            name: "Tiền mặt",
            value: "vnd"
          }
          ];

          scope.refundOpts = [{
            key: "all_bill",
            value: "Hoàn tiền toàn bill"
          },
          {
            key: "multi_time",
            value: "Hoàn tiền một phần"
          }
          ];

          let id = locals.id;

          function Init() {
            scope.selectedDateOpt = "current_date";
            scope.selectedTypeRefund = "all_bill";
            scope.selectedUnit = "credit";
            Detail(id);
          }

          function Detail(id) {
            $http({
              url: DETAIL_INVOICE.replace(":id", id)
            })
              .then(success => {
                scope.invoice = commonService.Success(success);
              })
              .catch(msg => {
                const errorData = commonService.ErrorHandel(msg);
              });
          }

          scope.typeRefundChange = function () {
            if (scope.selectedTypeRefund == "all_bill")
              scope.refund_amount = scope.invoice.totalCredit;
            else scope.refund_amount = 0;
          };

          scope.refundClick = function () {
            scope.errorHandle = null;
            if (
              scope.amount < 0 ||
              scope.amount > scope.invoice.totalCredit
            ) {
              return (scope.errorHandle = {
                type: "error",
                message: "Số tiền không âm và không đươc lớn hơn tổng giá trị của hóa đơn thanh toán."
              });
            }

            let data = {
              one_health_msg: {
                type: $scope.selectedTypeRefund,
                amount: scope.refund_amount,
                note: scope.refund_note,
                date_otp: "current_date", // Default,
                amount_type: scope.selectedUnit
              }
            };

            if ($scope.selectedDateOpt) {
              data.date_otp = scope.selectedDateOpt;
              if (scope.selectedDateOpt == "custom_date") {
                let dateRefund = angular.element("#dateRefund").val();
                if (dateRefund) {
                  data.date = moment(dateRefund, "DD/MM/YYYY");
                }
              }
            }
            $http({
              url: REFUND_INVOICE.replace(":id", id),
              method: "POST",
              data: data
            }).then(suc => {
              console.error(suc);
              if (!suc || !suc.data || !suc.data.result || suc.data.result == "false") {
                if (suc.data.error) {
                  return (scope.errorHandle = {
                    type: "error",
                    message: suc.data.error.message
                  });
                }

                return (scope.errorHandle = { type: "error", message: "Không thể tạo hóa đơn hoàn vui lòng kiểm tra lại thông tin và  thử lại." });
              }

              let data = commonService.Success(suc, true);
              return (scope.errorHandle = {
                type: "success",
                message: `Mã hoàn tiền ${data.code}.`
              });
            });
          };

          scope.close = function () { $mdDialog.hide(); };

          scope.init = () => Init();

          scope.invoiceType = function (invoice) {
            return commonService.invoiceType(invoice);
          };
        }
      })
      .finally(() => {
        $scope.Search(null, 1);
      });
  };

  $scope.convertInvoiceType = function (invoiceType) {
    if (!invoiceType) { return ""; }

    return commonService.invoiceType(invoiceType);
  };

  $scope.convertValueInvoiceType = function (invoiceType, listType) {
    if (!listType[invoiceType]) { return "0"; }

    return listType[invoiceType];
  };

  $scope.$watch('selectedRefundType', function (input) {
    if (["credit", "money"].indexOf(input) !== -1) {
      $scope.isShowService = false;
      $scope.isShowPayment = false
    } else {
      $scope.isShowService = true;
      $scope.isShowPayment = true
    }
  });

  $scope.$watch('selectedPayment', function (input) {
    if (input === 'all') {
      $scope.isShowRefund = true;
    } else {
      $scope.isShowRefund = false;
    }
  });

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

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
  }
});