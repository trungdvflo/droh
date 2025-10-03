angular
  .module('myApp')
  .controller('ReportDebitWithdrawController', function(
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
    var format = 'DD/MM/YYYY';
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    $scope.rowLimit = 10;
    var INVOICE_LIST = '/invoices/list';
    const INVOICE_LIST_EXCEL = '/report/report-debit';
    const GROUP_USER_API = '/groups';
    $scope.expanded = false;
    $scope.pageNumberSetttings = [
      {
        value: 10,
        name: '10'
      },
      {
        value: 50,
        name: '50'
      },
      {
        value: 100,
        name: '100'
      },
      {
        value: 150,
        name: '150'
      },
      {
        value: 200,
        name: '200'
      }
    ];
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_page = 1;
    $scope.limits = 10;
    $scope.debit_types = [
      {
        name: 'Tất cả',
        key: ''
      },
      {
        name: 'Top up',
        key: 'top_up'
      },
      {
        name: 'oh_card',
        key: 'oh_card'
      },
      {
        name: 'Yêu cầu rút tiền',
        key: 'withdraw'
      },
      {
        name: 'Nội 4',
        key: 'noi_4'
      }
    ];
    $scope.invoicePayment = [
      'prescription',
      'paraclinical',
      'service',
      'promotion',
      'call_his',
      'chat',
      'appointment',
      'napas',
      'oh_foundation',
      'schedule_appointment',
      'debit'
    ];

    $scope.invoiceRefund = [
      'refund_prescription',
      'refund_appointment',
      'refund_paraclinical',
      'refund_service',
      'refund_other',
      'refund_schedule_appointment'
    ];

    $scope.invoiceCashIn = ['napas', 'one_pay', 'top-up', 'oh_card', 'epay_bank', 'nganluong'];

    $scope.Search = function(evt, page, exportType = '') {
      Search(evt, page, exportType);
    };

    function Search(evt, page = 1, exportType = '') {
      var params = {
        // showall: true,
        invoiceType: 'debit'
      };

      var dateFrom = angular.element('#dateFrom').val();
      var dateTo = angular.element('#dateTo').val();
      if (dateFrom && dateFrom != '') params.from = new Date(moment(dateFrom, format)).toISOString();
      if (dateTo && dateTo != '') params.to = new Date(moment(dateTo, format).add(1439, 'minutes')).toISOString();

      if (!params.from) {
        params.from = new Date(moment().format('MM/DD/YYYY'));
      }

      if (!params.to) {
        var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes');
        params.to = new Date(toDate);
      }

      if ($scope.selectedDebitType && $scope.selectedDebitType != '') {
        params.debit_type = $scope.selectedDebitType;
      }

      if ($scope.debitSerial && $scope.debitSerial != '') {
        params.debit_serial = $scope.debitSerial;
      }

      $scope.current_page = page;
      params.page = page || 1;
      params.limit = $scope.limits;

      var option = $scope.selectedCate;
      params['report_type'] = 'all';
      params['debit_type'] = 'withdraw';
      params['withdraw_gr_by_creator'] = true;

      if ($scope.inputInvoiceCode) {
        params['code'] = $scope.inputInvoiceCode;
      }

      if ($scope.inputPhoneCreator) {
        params['username_creator'] = $scope.inputPhoneCreator;
      }

      if ($scope.inputPhone) {
        params['username_user'] = $scope.inputPhone;
      }
      //console.error('param ==',params)
      if (exportType) {
        params.export = exportType;
        params.title = 'Báo cáo trừ tiền';
        var exportURL = INVOICE_LIST_EXCEL + '?';
        var symbol = '';
        for (var key in params) {
          exportURL += symbol + key + '=' + params[key];
          symbol = '&';
        }

        exportURL += symbol + 'oh_token=' + $localStorage.token;
        return window.open(exportURL);
      }

      if ($scope.userGroup && $scope.userGroup.name) {
        params['group'] = $scope.userGroup.name;
      }
      // console.log('params =', params);
      $http({
        url: INVOICE_LIST,
        method: 'GET',
        params: params
      }).then(success => {
        var data = commonService.Success(success);
        // console.log('data == ', data);
        $scope.innerData = {};
        $scope.list = data.list;
        $scope.report = data.report;
        $scope.report_recharge = data.report_recharge;
        CallPage(data.count, $scope.limits);
        $scope.list.forEach((item,index) => {
          item.idHtml = `pagination_${index}`;
          if ($scope.invoicePayment.indexOf(item.invoiceType) > -1) item.moneyType = 'payment';
          if ($scope.invoiceRefund.indexOf(item.invoiceType) > -1) item.moneyType = 'refund';
          if ($scope.invoiceCashIn.indexOf(item.invoiceType) > -1) item.moneyType = 'cash-in';
        });
        // $scope.expanded = false;
      });
    }

    // $scope.exportData = function(tableId) {
    //   var blob = new Blob([document.getElementById(tableId).innerHTML], {
    //     type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8'
    //   });
    //   saveAs(blob, 'Report.xls');
    // };

    function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }

    $scope.init = function() {
      $scope.selectedDebitType = '';
      Search(null, 1);
    };

    $scope.Export = function(tableid) {
      var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
      //XLSX.writeFile(wb, "export.xlsx");
      Search('excel');
      //Search('pdf');
    };

    $scope.ExportUitl = function(type) {
      if (type == 'excel') Search(null, 1, 'excel');
      else if (type == 'pdf') Search(null, 1, 'pdf');
    };

    $scope.Clear = function() {
      $scope.importData = [];
      $scope.diffRecords = [];
      $scope.importCount = 0;
    };

    $scope.Submit = function(evt) {
      evt.preventDefault();
      Search(null, 1);
    };

    $scope.Detail = function(id) {
      var mdModal = $mdDialog
        .show({
          templateUrl: 'client/views/manage_report/popup_detail_invoice.html',
          locals: {
            id: id,
            format_datetime: $scope.format_datetime,
            invoicePayment: $scope.invoicePayment,
            invoiceRefund: $scope.invoiceRefund,
            invoiceCashIn: $scope.invoiceCashIn
          },
          controller: function(scope, locals) {
            scope.format_datetime = locals.format_datetime;
            scope.invoicePayment = locals.invoicePayment;
            scope.invoiceRefund = locals.invoiceRefund;
            scope.invoiceCashIn = locals.invoiceCashIn;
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
            ];
            scope.units = [
              {
                name: 'Credit',
                value: 'credit'
              },
              {
                name: 'Tiền mặt',
                value: 'vnd'
              }
            ];

            scope.refundOpts = [
              {
                key: 'all_bill',
                value: 'Hoàn tiền toàn bill'
              },
              // {
              //     key : 'service_in_bill',
              //     value : 'Hoàn tiền dịch vụ con'
              // },
              // {
              //     key : 'part_of_service',
              //     value : 'Một phần dịch vụ'
              // },
              {
                key: 'multi_time',
                value: 'Hoàn tiền một phần'
              }
            ];

            var id = locals.id;

            function Init() {
              scope.selectedDateOpt = 'current_date';
              scope.selectedTypeRefund = 'all_bill';
              scope.selectedUnit = 'credit';
              Detail(id);
            }

            function Detail(id) {
              $http({
                url: DETAIL_INVOICE.replace(':id', id)
              })
                .then(success => {
                  scope.invoice = commonService.Success(success);
                  if (scope.invoicePayment.indexOf(scope.invoice.invoiceType) > -1) scope.allowRefund = true;
                  if (scope.selectedTypeRefund == 'all_bill') scope.refund_amount = scope.invoice.totalCredit;
                })
                .catch(msg => {
                  const errorData = commonService.ErrorHandel(msg);
                });
            }

            scope.typeRefundChange = function() {
              if (scope.selectedTypeRefund == 'all_bill') scope.refund_amount = scope.invoice.totalCredit;
              else scope.refund_amount = 0;
            };

            scope.refundClick = function() {
              scope.errorHandle = null;
              if (scope.amount < 0 || scope.amount > scope.invoice.totalCredit) {
                return (scope.errorHandle = {
                  type: 'error',
                  message: 'Số tiền không âm và không đươc lớn hơn tổng giá trị của hóa đơn thanh toán.'
                });
              }

              var data = {
                one_health_msg: {
                  type: $scope.selectedTypeRefund,
                  amount: scope.refund_amount,
                  note: scope.refund_note,
                  date_otp: 'current_date', // Default,
                  amount_type: scope.selectedUnit
                }
              };

              if ($scope.selectedDateOpt) {
                data.date_otp = scope.selectedDateOpt;
                if (scope.selectedDateOpt == 'custom_date') {
                  var dateRefund = angular.element('#dateRefund').val();
                  if (dateRefund) {
                    data.date = moment(dateRefund, 'DD/MM/YYYY');
                  }
                }
              }
              $http({
                url: REFUND_INVOICE.replace(':id', id),
                method: 'POST',
                data: data
              }).then(suc => {
                console.error(suc);
                if (!suc || !suc.data || !suc.data.result || suc.data.result == 'false') {
                  if (suc.data.error) {
                    return (scope.errorHandle = {
                      type: 'error',
                      message: suc.data.error.message
                    });
                  }

                  return (scope.errorHandle = {
                    type: 'error',
                    message: 'Không thể tạo hóa đơn hoàn vui lòng kiểm tra lại thông tin và  thử lại.'
                  });
                }

                var data = commonService.Success(suc, true);
                return (scope.errorHandle = {
                  type: 'success',
                  message: `Mã hoàn tiền ${data.code}.`
                });
              });
            };

            scope.close = function() {
              $mdDialog.hide();
            };

            scope.init = () => Init();
          }
        })
        .finally(() => {
          Search();
        });
    };

    // Search user group
    $scope.searchGroup = function(searchText) {
      const queryUrl = GROUP_USER_API + `?name=${searchText}&showAll=true`;
      return $http({
        url: queryUrl,
        method: 'GET'
      }).then(success => {
        const data = commonService.Success(success);
        return data;
      });
    };

    $scope.selectGroupInfo = function(groupInfo) {
      Search();
    };

    $scope.pageNumberChange = function(limits) {
      Search();
    };

    function SearchInnerData(invoice, index = 0) {
      const { limit , page , creator } = invoice;
      const { username, _id } = creator;
      var params = { invoiceType: 'debit' };
      $scope.itemsPerPageChild = limit;
      $scope.totalPageChild = 0;
      
      var dateFrom = angular.element('#dateFrom').val();
      var dateTo = angular.element('#dateTo').val();
      if (dateFrom && dateFrom != '') params.from = new Date(moment(dateFrom, format)).toISOString();
      if (dateTo && dateTo != '') params.to = new Date(moment(dateTo, format).add(1439, 'minutes')).toISOString();

      if (!params.from) {
        params.from = new Date(moment().format('MM/DD/YYYY'));
      }

      if (!params.to) {
        var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes');
        params.to = new Date(toDate);
      }

      params.page = page;
      params.limit = limit;
      params['report_type'] = 'all';
      params['debit_type'] = 'withdraw';
      params['username_creator'] = username;

      if ($scope.inputInvoiceCode) {
        params['code'] = $scope.inputInvoiceCode;
      }

      // if ($scope.inputPhoneCreator) {
      //   params['username_creator'] = $scope.inputPhoneCreator;
      // }

      if ($scope.inputPhone) {
        params['username_user'] = $scope.inputPhone;
      }
      //console.error('param ==',params)

      // console.log('params =', params);
      $http({
        url: INVOICE_LIST,
        method: 'GET',
        params: params
      }).then(success => {
        const data = commonService.Success(success);
        const { list, count } = data;
        $scope.list[index].details = list || [];
        $scope.list[index].totalPageChild = count || 0;
      });
    }

    $scope.numOfPages = function () {
      return Math.ceil(totalPageRowChild / $scope.itemsPerPageChild);
    };

    $scope.rowClicked = function(invoice, rowLimit, index) {
      invoice.limit = rowLimit;
      SearchInnerData(invoice, index);
    };

    $scope.changPage = function (newPageNumber, invoice, index) {
      let data = invoice;
      data.page = newPageNumber;
      SearchInnerData(data,index);
    }

    $scope.innerPageNumChange = function(invoice, rowLimit, index) {
      invoice.limit = rowLimit;
      SearchInnerData(invoice, index);
    };

    // $scope.$watch('curPage + numPerPage', function() {
    //   var begin = (($scope.curPage - 1) * $scope.itemsPerPageChild),
    //   end = begin + $scope.itemsPerPageChild;
      
    //   $scope.filteredItems = totalPageRowChild.slice(begin, end);
    // });

    // $scope.innerPageChange = function(pageNumber, creatorInfo) {
    //   const { _id } = creatorInfo;
    //   const isNewPage = $scope['innerData'][_id]['currentPage'] !== pageNumber;
    //   if (isNewPage) {
    //     $scope['innerData'][_id]['currentPage'] = pageNumber;
    //     SearchInnerData(creatorInfo);
    //   }
    // };

    // $scope.goFirstPage = function(creatorInfo) {
    //   const { _id } = creatorInfo;
    //   const isFirstPage = $scope['innerData'][_id]['currentPage'] === 1;
    //   if (!isFirstPage) {
    //     $scope['innerData'][_id]['currentPage'] = 1;
    //     SearchInnerData(creatorInfo);
    //   }
    // };

    // $scope.goLastPage = function(creatorInfo) {
    //   const { _id } = creatorInfo;
    //   const isLastPage = $scope['innerData'][_id]['currentPage'] === $scope['innerData'][_id]['totalPage'].length;
    //   if (!isLastPage) {
    //     $scope['innerData'][_id]['currentPage'] = $scope['innerData'][_id]['totalPage'].length;
    //     SearchInnerData(creatorInfo);
    //   }
    // };


  });
