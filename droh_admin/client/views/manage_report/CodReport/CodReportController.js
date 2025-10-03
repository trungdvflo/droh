angular.module("myApp").controller("CodReportController", function ($scope, $localStorage, $http, $mdDialog, commonService, constant) {
  let format = "DD/MM/YYYY";
  let COD_REPORT_LIST = "/report/cod/list";
  let DETAIL_INVOICE = "/invoices/:id";
  let REFUND_INVOICE = "/invoices/refund/:id";
  let UPDATE_MANY_INVOICE = "/invoices/updateMany";
  let ACCOUNTING_INSERT_MANY = "/accounting/create-many";
  let ACCOUNTING_REPORT = '/report/accounting/list';
  let ACCOUNTING_UPDATE = "/accounting/:id";

  $scope.isRoot = $localStorage.isRoot;
  $scope.current_user = commonService.getCurrentUserId();
  $scope.current_page = 1;
  $scope.countCheckAll = 0;
  $scope.limit = commonService.perpage;
  $scope.format_datetime = "dd/MM/yyyy hh:mm";
  $scope.selectedAccountings = [];
  $scope.hisTypes = constant.HIS_TYPE;
  $scope.permission = commonService.getPermission() || [];

  $scope.types = constant.COD_HIS_TYPE;
  $scope.refund_list = constant.COD_REFUND_LIST;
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
  $scope.payments = [
  {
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
  $scope.isAccountings = [
    {
      value: "Tất cả",
      key: "all"
    },
    {
      value: "Đã hạch toán",
      key: true
    },
    {
      value: "Chưa hạch toán",
      key: false
    }
  ];
  $scope.thuho_sources = constant.THUHO_SOURCE;
  $scope.selectedAccounting = "all";
  $scope.thuho_source = 'all';
  $scope.selectedRefundType = "";
  $scope.list_user = [];
  $scope.clickedExpand = false;

  $scope.isShowPayment = true;
  $scope.isShowService = true;
  $scope.isShowRefund = true;
  $scope.isShowByInvType = false;

  $scope.Search = async function (evt, page, exportType = "", isClickReportButton) {
    let params = { isCod: true, cod_type : 'HIS' }; // refundType: $scope.selectedRefundType 
    let dateFrom = angular.element("#dateFrom").val();
    let dateTo = angular.element("#dateTo").val();
    let hisTypesParams = [];
    $scope.list_user = [];
    $scope.submit = true;
    $scope.paymentType = 'all';
    $scope.selectedAccountings = [];
    if (dateFrom && dateFrom != ""){
      params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
    }
    if (dateTo && dateTo != ""){
      params.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();
    }

    if (!params.from) {
      params.from = new Date(moment().format("MM/DD/YYYY"));
    }

    if (!params.to) {
      let toDate = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes");
      params.to = new Date(toDate);
    }

    option = $scope.selectedCate;
    $scope.current_page = page;
    params.page = page || 1;
    params.limit = $scope.limit;
    
    if (option == "all") {
      params["report_type"] = "all";
    } else if (option == "payment") {
      params["report_type"] = "payment";
    } else if (option == "refund") {
      params["report_type"] = "refund";
    }

    if ($scope.selectedType && $scope.selectedType != "") {
      if (constant.COD_PAYMENT_LIST.indexOf($scope.selectedType) !== -1) {
        $scope.isShowByInvType = true;
      }
      if ($scope.selectedType === "all") {
        params["invoiceType"] = $scope.hisTypes;
      } else {
        hisTypesParams = [$scope.selectedType];
        params["invoiceType"] = hisTypesParams;
      }
    }

    if ($scope.selectedRefundType) {
      if ($scope.selectedRefundType === 'credit') {
        $scope.paymentType = 'prepay';
      } else if ($scope.selectedRefundType === 'money') {
        $scope.paymentType = 'postpaid';
      }
      params["payment"] = $scope.paymentType;
    } else {
      if ($scope.selectedPayment) {
        params["payment"] = $scope.selectedPayment;
      }
    }

    if ($scope.inputInvoiceCode) {
      params["code"] = $scope.inputInvoiceCode;
    }
    
    if ($scope.inputPhoneCreator) {
      params["username_creator"] = $scope.inputPhoneCreator;
    }

    if ($scope.inputPhone) {
      params["username_user"] = $scope.inputPhone;
    }

    // if ($scope.selectedRefundType) {
    //   params["refundType"] = $scope.refundType;
    // }

    if ($scope.list_user.length !== 0) {
      params["list_user"] = JSON.stringify($scope.list_user);
    }

    if ($scope.inputTicket) {
      params["ticket"] = $scope.inputTicket;
    }

    if ($scope.inputPatientCode) {
      params["patient_code"] = $scope.inputPatientCode;
    }

    if ($scope.thuho_source !== 'all') {
      params["thuho_source"] = $scope.thuho_source;
    }

    if ($scope.selectedAccounting !== 'all') {
      params["isAccounting"] = $scope.selectedAccounting;
    }

    if (isClickReportButton) {
      $scope.ResetAccounting();
    }

    if (exportType) {
      params.template = "COD";
      let urlExport = await $scope.Export(COD_REPORT_LIST, params, exportType);
      return window.open(urlExport);
    }
    $http({
      url: COD_REPORT_LIST,
      method: "GET",
      params: params
    }).then(success => {
      let data = commonService.Success(success);
      CallPage(data.count, $scope.limit);
      $scope.list = data.list;
      $scope.totalInvoice = data.count;
      $scope.report = data.report;
      $scope.listRefund = data.listRefund || [];
      $scope.listCodeRefund = data.listCodeRefund || [];
      $scope.list_price = [];
      
      $scope.selectedAccountings = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];

      let idx = $scope.selectedAccountings.findIndex( item => item.invoiceId === data.list[0]._id);
      $scope.countCheckAll = idx > -1 ? 1 : 0 ;
      
      if ($scope.report) {
        for (const item in $scope.report.totalTypePrices) {
          if ($scope.report.totalTypePrices.hasOwnProperty(item)) {
            const value = $scope.report.totalTypePrices[item];
            $scope.list_price.push({ key : item, value : value })
          }
        }
      }

      if ($scope.list && $scope.list.length !== 0) { 
        $scope.list.forEach(item => {
          item.invoiceTypeTitle = commonService.invoiceType(item.invoiceType);
          // if (item.invoiceRefund && Object.keys(item.invoiceRefund).length !== 0) {
          //   item.moneyType = "refund";
          // } else {
          //   item.moneyType = "payment";
          // }
        });
      }
      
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
    window.localStorage.setItem('accounting-list',[]);
    $scope.Search(null, 1);
  };

  $scope.Submit = function (evt) {
    evt.preventDefault();
    $scope.current_page = 1;
    $scope.Search(null, 1,null, true);
  };

  $scope.Clear = function () {
    $scope.importData = [];
    $scope.diffRecords = [];
    $scope.importCount = 0;
  };

  $scope.toggle = function (item, listDeleted, isChooseAll, ) {
    let listTemp = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
    if (isChooseAll) {
      for (let i = 0; i < $scope.list.length; i++) {
        const item = $scope.list[i];
        if (!item.isAccounting) {
          let accoutingData = {
            invoiceId: item._id,
            invoiceCode: item.code,
            invoiceTypeNormal : item.invoiceType,
            invoiceType: commonService.invoiceType(item.invoiceType),
            invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
            invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
            invoiceCredit: item.totalCredit || 0,
            invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
            invoiceRefund: item.invoiceRefund,
          }
          listTemp.push(accoutingData);
        }
      }
    } else {
      let idx = listTemp.findIndex(index => index.invoiceId === item._id);
      if (idx > -1) {
        listTemp.splice(idx, 1);
      } else {
        let accoutingData = {
          invoiceId: item._id,
          invoiceCode: item.code,
          invoiceTypeNormal : item.invoiceType,
          invoiceType: commonService.invoiceType(item.invoiceType),
          invoiceTicket: item.his_meta && item.his_meta.ticket ? item.his_meta.ticket.ticket_id : "",
          invoiceHisMeta: item.his_meta && item.his_meta.item ? item.his_meta.item.his_invoice : "",
          invoiceCredit: item.totalCredit || 0,
          invoicepatientInfo: item.his_meta && item.his_meta.patient_info ? item.his_meta.patient_info.patient_code : "",
          invoiceRefund: item.invoiceRefund
        }
        listTemp.push(accoutingData);
      }
    }
    
    window.localStorage.setItem('accounting-list', JSON.stringify(listTemp));
    
  };
  
  $scope.exists = function (item, list) {
    let listTemp = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
    $scope.selectedAccountings = listTemp;
    return listTemp.findIndex(index => index.invoiceId === item._id) > -1;
  };

  $scope.ConfirmAccounting = function () {
    // $scope.selectedAccountings = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
    $mdDialog.show({
        templateUrl: "client/views/manage_report/CodReport/accounting_cofirm.html",
        locals: {
          // invoice: invoice,
          current_user: $scope.current_user,
          selectedAccountings: $scope.selectedAccountings,
          commonService: commonService
        },
        controller: function (scope, locals) {
          // scope.invoice = locals.invoice;
          scope.selectedAccountings = locals.selectedAccountings || [];
          scope.current_user = locals.current_user;
          scope.typeAccountings = [
            // {  key: "Thu",  value: "revenue"},
            { key: "Chi", value: "expenditure" },
            { key: "Uỷ nhiệm chi MB bank", value: "accreditative_mb_bank" },
            { key: "Uỷ nhiệm chi Vietcom bank", value: "accreditative_vcb_bank" }
          ]
          scope.selectedTypeAccounting = "expenditure";
          scope.totalMoneyAccouting = 0;
          scope.invoices = [];
          scope.commonService = locals.commonService;
          scope.Close = function () {
            window.localStorage.setItem('accounting-list',[]);
            $mdDialog.hide();
          };

          Init();

          function Init() {
            if (scope.selectedAccountings && scope.selectedAccountings.length !== 0) {
              for (let i = 0; i < scope.selectedAccountings.length; i++) {
                const dataInvoice = scope.selectedAccountings[i];
                if (constant.COD_PAYMENT_LIST.indexOf($scope.selectedType) !== -1) {
                  if (constant.COD_PAYMENT_LIST.indexOf(dataInvoice.invoiceTypeNormal) === -1) {
                    scope.totalMoneyAccouting -= dataInvoice.invoiceCredit;
                  }else{
                    scope.totalMoneyAccouting += dataInvoice.invoiceCredit;
                  }
                }else{
                  if (dataInvoice.invoiceRefund) {
                    scope.totalMoneyAccouting -= dataInvoice.invoiceCredit;
                  }else{
                    scope.totalMoneyAccouting += dataInvoice.invoiceCredit;
                  }
                }
                
                scope.invoices.push(dataInvoice.invoiceId);
              }
            }
          }

          scope.AccountingConfirm = function () {
            if (scope.selectedAccountings.length === 0) { return false; }

            let accountingData = {
              confirm_user: scope.current_user,
              invoices: scope.invoices,
              type: scope.selectedTypeAccounting
            };

            $http({ url: ACCOUNTING_INSERT_MANY, method: "POST", data: accountingData }).then(result => {
              try {
                if (!result || !result.data || !result.data.result || result.data.result == "false") {
                  if (result.data.error) { return scope.errorHandle = { type: "error", message: result.data.error.message }; }
                  scope.errorHandle = { type: "error", message: "Lỗi hạch toán vui lòng kiểm tra lại" }
                }

                if (scope.errorHandle && scope.errorHandle.type === "error") {
                  $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(message).ariaLabel('Cảnh báo').ok('Đóng'))
                }
                scope.totalAccouting = 0;
                scope.data = commonService.Success(result, true);

                if (scope.data) {

                  let invoiceDataUpdate = { invoices: scope.data.invoices, accounting: scope.data._id }

                  $http({ url: UPDATE_MANY_INVOICE, method: "POST", data: invoiceDataUpdate }).then(function (result) {
                    if (!result || !result.data || !result.data.result || result.data.result == "false") {
                      $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'))
                      return false;
                    }
                    $mdDialog.hide();
                    $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent("Hạch toán thành công. Xuất báo cáo hạch toán ?").ariaLabel('Thông báo').ok('Xuất báo cáo').cancel('Để sau')).then(async function () {
                      let template = scope.selectedTypeAccounting;
                      let data = { template: template, accounting_id: scope.data._id };

                      $http({ url: ACCOUNTING_UPDATE.replace(":id", scope.data._id), method: "PUT", data: { isExport: true } }).then(function (result) {
                        if (!result || !result.data || !result.data.result || result.data.result == "false") {
                          $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi cập nhật thời gian xuất hạch toán').ariaLabel('Cảnh báo').ok('Đóng'))
                          return false;
                        }
                        $mdDialog.hide();
                        $mdDialog.show({ templateUrl: "client/views/manage_report/CodReport/popupExport.html", locals: { data: data }, controller: controllerPopupExport }).finally(() => { })
                      })
                      function controllerPopupExport(scope, locals) {
                        scope.data = locals.data;
                        scope.accounting_type = data.template;
                        scope.isExportExpenditures = false;
                        scope.export_template = "";
                        scope.list_template = [
                          // { name: "Tất cả", val: "all" },
                          { name: "Xuất danh sách hoá đơn hạch toán", val: "invoice" },
                          { name: "Xuất phiếu hạch toán", val: "accounting" }
                        ];

                        scope.selectTemplate = async function (item) {
                          if (item.val === "accounting") { scope.isExportExpenditures = true; }
                          let valueOptionReport = await chooseOptionsReport(item.val, scope.data.accounting_id, scope.accounting_type);
                          scope.dataExport = valueOptionReport;
                        }

                        scope.export = async function (evt) {
                          scope.submited = true;
                          evt.preventDefault();

                          if (!scope.reason || !scope.sender) { return false; }
                          let params = {};
                          let accounting_type = scope.dataExport.accounting_type || "";
                          params.accounting_id = scope.dataExport.accounting_id;
                          params.sender = scope.sender;
                          params.reason = scope.reason;
                          params.accounting_type = accounting_type;
                          params.template = commonService.templateExportName(accounting_type);
                          let urlPDF = await $scope.Export(ACCOUNTING_REPORT, params, 'pdf');
                          window.open(urlPDF);
                          scope.submited = false;
                        }

                        scope.close = function () {
                          $mdDialog.hide();
                          $scope.Search(null, 1);
                        }

                        let chooseOptionsReport = async function (exportType, accounting_id, accounting_type) {
                          let params = {};
                          let urlExport = "";
                          let dataExport = { isExportExpenditures: false, export_template: exportType, accounting_type: accounting_type, accounting_id: accounting_id }
                          
                          switch (exportType) {
                            case 'invoice':
                              params.accounting_id = accounting_id;
                              params.template = "EXPENDITURE_INVOICE_PDF";
                              params.name = "BÁO CÁO TRẢ TIỀN";
                              urlExport = await $scope.Export(ACCOUNTING_REPORT, params, "pdf");
                              window.open(urlExport);
                              return dataExport;
                            case 'accounting':
                              dataExport.isExportExpenditures = true;
                              return dataExport;
                          }
                        }
                      }
                      window.localStorage.setItem('accounting-list',[]);
                    }, function () {
                      window.localStorage.setItem('accounting-list',[]);
                    });
                  });
                }
              } catch (error) {
                scope.selectedAccountings = [];
                window.localStorage.setItem('accounting-list',[]);
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(error).ariaLabel('Cảnh báo').ok('Đóng'))
              }
            });
          }
        }
      })
      .finally(() => {
        $scope.Search(null, 1);
        $scope.selectedAccountings = [];
      });
  }

  $scope.ResetAccounting = function (lstDeleted) {
    let listTemp = window.localStorage.getItem('accounting-list') ? JSON.parse(window.localStorage.getItem('accounting-list')) : [];
    if (lstDeleted && lstDeleted.length !== 0) {
      lstDeleted.forEach(item => {
        let idx = listTemp.findIndex(index => index.invoiceId === item._id);
        listTemp.splice(idx, 1);
      });
    }else{
      listTemp = [];
    }
    window.localStorage.setItem('accounting-list', JSON.stringify(listTemp));
  }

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
          scope.invoiceTypeinvoiceTypes = locals.report.invoiceTypeinvoiceTypes;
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
      // if (Array.isArray(params.invoiceType)) {
      //   params.invoiceType = JSON.stringify(params.invoiceType);
      // }
      let exportURL = url + "?";
      let symbol = "";
      for (let key in params) {
        exportURL += symbol + key + "=" + params[key];
        symbol = "&";
      }
      return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
    })

  }

  $scope.clickAll = function (selectedAccountings) {
    let isCheckAll = ($scope.countCheckAll % 2) === 0 ? true : false;
    
    if (isCheckAll) {
      $scope.toggle(null, selectedAccountings, 'select_all');
    }else{
      $scope.ResetAccounting($scope.list);
    }
    $scope.countCheckAll++;
  }

  $scope.isCheckAll = function (count) {
    return count % 2 === 0 ? false : true;
  }

  function CallPage(total, limit) {
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
  }

});