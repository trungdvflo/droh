const ONEPAY_ATM = 'onepay-atm';
const ONEPAY_VISA = 'onepay-visa';
const ALEPAY = 'alepay';
const EPAY = 'epay';

angular
  .module('myApp')
  .controller('CheckoutPayment', function($filter, $localStorage, $scope, $http, $location, commonService, $mdDialog) {
    $scope.searchPhone = '';
    $scope.beforeRequest = {
      'onepay-atm': {
        searchPhone: '',
        page: 1
      },
      'onepay-visa': {
        searchPhone: '',
        page: 1
      },
      alepay: {
        searchPhone: '',
        page: 1
      },
      epay: {
        searchPhone: '',
        page: 1
      }
    };
    // OnePay ATM
    $scope.onepayATMData;
    $scope.onepayATMTotalPage = 0;
    $scope.onepayATMPages = [];
    $scope.onepayATMCurrentPage = 1;
    // OnePay Visa
    $scope.onepayVisaData;
    $scope.onepayVisaTotalPage = 0;
    $scope.onepayVisaPages = [];
    $scope.onepayVisaCurrentPage = 1;
    // AlePay
    $scope.alepayData;
    $scope.alepayTotalPage = 0;
    $scope.alepayPages = [];
    $scope.alepayCurrentPage = 1;
    // Epay
    $scope.epayData;
    $scope.epayTotalPage = 0;
    $scope.epayPages = [];
    $scope.epayCurrentPage = 1;

    // Transaction Detail
    $scope.transactionDetail = null;

    // showKey
    $scope.onepayATMShowKeys = [
      {
        key: 'username',
        value: 'Số ĐT'
      },
      {
        key: 'amount',
        value: 'Số Tiền(VNĐ)'
      },
      {
        key: 'transNumber',
        value: 'Mã GD'
      },
      {
        key: 'cashInStatus',
        value: 'Cộng Tiền'
      },
      {
        key: 'createdAt',
        value: 'Ngày Tạo'
      },
      {
        key: 'merchTxnRef',
        value: 'Mã Truy Vấn'
      }
    ];

    $scope.alepayShowKey = [
      {
        key: 'username',
        value: 'Số ĐT'
      },
      {
        key: 'amount',
        value: 'Số Tiền'
      },
      {
        key: 'orderID',
        value: 'Mã GD'
      },
      {
        key: 'alepayOrderID',
        value: 'Mã Truy Vấn'
      },
      {
        key: 'cashInStatus',
        value: 'Cộng Tiền'
      },
      {
        key: 'createdAt',
        value: 'Ngày Tạo'
      }
    ];

    $scope.epayShowKey = [
      {
        key: 'username',
        value: 'Số ĐT'
      },
      {
        key: 'amount',
        value: 'Số Tiền'
      },
      {
        key: 'onehealthID',
        value: 'Mã GD'
      },
      {
        key: 'megapayID',
        value: 'Mã Megapay'
      },
      {
        key: 'cashInStatus',
        value: 'Cộng Tiền'
      },
      {
        key: 'createdAt',
        value: 'Ngày Tạo'
      }
    ];

    function getPageList(totalPage, currentPage = 1, maxSizePage = 5) {
      const result = [];
      if (totalPage < maxSizePage) {
        for (let i = 1; i <= totalPage; i++) {
          result.push(i);
        }
      } else {
        const startPage = currentPage > 3 ? currentPage - 2 : 1;
        const endPage = totalPage - currentPage > 2 ? currentPage + 2 : totalPage;
        for (let i = startPage; i <= endPage; i++) {
          result.push(i);
        }
      }
      return result;
    }

    $scope.init = function() {
      // Watcher OnePay ATM
      $scope.$watch('onepayATMData.data', (newVal, oldVal) => {
        const { searchPhone, beforeRequest } = $scope;
        if (newVal instanceof Array && newVal.length) {
          beforeRequest['onepay-atm']['searchPhone'] = searchPhone;
          const totalPage = Math.ceil($scope.onepayATMData.total / 20);
          $scope.onepayATMTotalPage = totalPage;
          $scope.onepayATMPages = getPageList(totalPage, $scope.onepayATMCurrentPage);
        }
      });

      // Watcher OnePay Visa
      $scope.$watch('onepayVisaData.data', (newVal, oldVal) => {
        const { searchPhone, beforeRequest } = $scope;
        if (newVal instanceof Array && newVal.length) {
          beforeRequest['onepay-visa']['searchPhone'] = searchPhone;
          const totalPage = Math.ceil($scope.onepayVisaData.total / 20);
          $scope.onepayVisaTotalPage = totalPage;
          $scope.onepayVisaPages = getPageList(totalPage, $scope.onepayVisaCurrentPage);
          // console.log('$scope.onepayVisaData', $scope, totalPage);
        }
      });
    };

    function RequestPromise(url, method, data = {}) {
      return $http({
        url,
        method,
        data
      })
        .then(rs => Promise.resolve(rs))
        .catch(err => Promise.reject(err));
    }

    async function getDataFromAPI(type, searchPhone, fromDate, toDate) {
      try {
        let result;
        let dateQuery = '';
        if (fromDate && fromDate !== '') {
          dateQuery = `&from_date=${fromDate}`;
        }
        if (toDate && toDate !== '') {
          dateQuery = dateQuery === '' ? `&to_date=${toDate}` : dateQuery + `&to_date=${toDate}`;
        }
        if (searchPhone && searchPhone !== '') {
          dateQuery = dateQuery === '' ? `&phone=${searchPhone}` : dateQuery + `&phone=${searchPhone}`;
        }
        if (type === ONEPAY_ATM) {
          result = await RequestPromise(
            `${commonService.PAYMENT_SERVER_URL}/onepay/atm/get-list-trans?page=${$scope.onepayATMCurrentPage}${dateQuery}`,
            'GET'
          );
        } else if (type === ONEPAY_VISA) {
          result = await RequestPromise(
            `${commonService.PAYMENT_SERVER_URL}/onepay/visa/get-list-trans?page=${$scope.onepayVisaCurrentPage}${dateQuery}`,
            'GET'
          );
        } else if (type === ALEPAY) {
          result = await RequestPromise(
            `${commonService.PAYMENT_SERVER_URL}/alepay/get-trans-by-phone/${searchPhone}?page=${$scope.alepayCurrentPage}${dateQuery}`,
            'GET'
          );
        } else if (type === EPAY) {
          result = await RequestPromise(
            `${commonService.PAYMENT_SERVER_URL}/epay/get-trans-by-phone/${searchPhone}?page=${$scope.epayCurrentPage}${dateQuery}`,
            'GET'
          );
        }
        // console.log({
        //   type,
        //   searchPhone,
        //   result
        // });
        return result;
      } catch (error) {
        console.error(error);
        return null;
      }
    }

    $scope.Search = async function(type) {
      try {
        $scope.searchPhone = $scope.searchPhone.trim();
        const { searchPhone, beforeRequest, dateFrom, dateTo } = $scope;
        // console.log({
        //   dateFrom,
        //   dateTo,
        //   searchPhone,
        //   type,
        //   beforeRequest
        // });
        let dateFromISOString = '';
        let dateToISOString = '';
        let currentDate = new Date();
        if (dateFrom && dateFrom !== '') {
          let tempFromDate = dateFrom.split('/');
          currentDate.setFullYear(tempFromDate[2], tempFromDate[1] - 1, tempFromDate[0]);
          currentDate.setHours(0, 0, 0, 1);
          dateFromISOString = currentDate.toISOString();
        }
        if (dateTo && dateTo !== '') {
          let tempFromDate = dateTo.split('/');
          currentDate = new Date();
          currentDate.setFullYear(tempFromDate[2], tempFromDate[1] - 1, tempFromDate[0]);
          currentDate.setHours(23, 59, 59, 59);
          dateToISOString = currentDate.toISOString();
        }
        // if (searchPhone !== beforeRequest[type]["searchPhone"]) {
        const apiData = await getDataFromAPI(type, searchPhone, dateFromISOString, dateToISOString);
        if (type === ONEPAY_ATM) {
          $scope.onepayATMData = apiData.data.one_health_msg;
        } else if (type === ONEPAY_VISA) {
          $scope.onepayVisaData = apiData.data.one_health_msg;
          // $scope.onepayVisaPages = getPageList($scope.onepayVisaTotalPage, 5, page);
        } else if (type === ALEPAY) {
          $scope.alepayData = apiData.data.one_health_msg;
        } else if (type === EPAY) {
          $scope.epayData = apiData.data.one_health_msg;
        }
        // $scope.beforeRequest[type]['searchPhone'] = searchPhone;
        $scope.safeApply(function() {
          console.log('Refreshing UI !');
        });
        // } else {
        //   console.log("-------", {
        //     type,
        //     beforeRequest: beforeRequest[type]["page"],
        //     scope: $scope
        //   });
        //   if (
        //     type === ONEPAY_ATM &&
        //     beforeRequest[type]["page"] !== $scope.onepayATMCurrentPage
        //   ) {
        //     const apiData = await getDataFromAPI(
        //       type,
        //       searchPhone,
        //       dateFromISOString,
        //       dateToISOString
        //     );
        //     $scope.onepayATMData = apiData.data.one_health_msg;
        //     $scope.beforeRequest[type]["page"] = $scope.onepayATMCurrentPage;
        //   } else if (
        //     type === ONEPAY_VISA &&
        //     beforeRequest[type]["page"] !== $scope.onepayVisaCurrentPage
        //   ) {
        //     const apiData = await getDataFromAPI(
        //       type,
        //       searchPhone,
        //       dateFromISOString,
        //       dateToISOString
        //     );
        //     $scope.onepayVisaData = apiData.data.one_health_msg;
        //     $scope.beforeRequest[type]["page"] = $scope.onepayVisaCurrentPage;
        //   } else if (
        //     type === ALEPAY &&
        //     beforeRequest[type]["page"] !== $scope.alepayCurrentPage
        //   ) {
        //     const apiData = await getDataFromAPI(
        //       type,
        //       searchPhone,
        //       dateFromISOString,
        //       dateToISOString
        //     );
        //     $scope.alepayData = apiData.data.one_health_msg;
        //     $scope.beforeRequest[type]["page"] = $scope.alepayCurrentPage;
        //   } else if (
        //     type === EPAY &&
        //     beforeRequest[type]["page"] !== $scope.epayCurrentPage
        //   ) {
        //     const apiData = await getDataFromAPI(
        //       type,
        //       searchPhone,
        //       dateFromISOString,
        //       dateToISOString
        //     );
        //     $scope.epayData = apiData.data.one_health_msg;
        //     $scope.beforeRequest[type]["page"] = $scope.epayCurrentPage;
        //   }
        //   // $scope.$apply();
        //   $scope.safeApply(function() {
        //     console.log("Refreshing UI !");
        //   });
        // }
        console.log('--->$scope', $scope);
        return;
      } catch (error) {
        console.error(error);
        alert('Có lỗi xảy ra !');
      }
    };

    $scope.goFirstPage = async function(type) {
      if (type === ONEPAY_ATM && $scope.onepayATMCurrentPage > 1) {
        $scope.onepayATMCurrentPage = 1;
        await $scope.Search(type);
      } else if (type === ONEPAY_VISA && $scope.onepayVisaCurrentPage > 1) {
        $scope.onepayVisaCurrentPage = 1;
        await $scope.Search(type);
      } else if (type === ALEPAY && $scope.alepayCurrentPage > 1) {
        $scope.alepayCurrentPage = 1;
        await $scope.Search(type);
      } else if (type === EPAY && $scope.epayCurrentPage > 1) {
        $scope.epayCurrentPage = 1;
        await $scope.Search(type);
      }
      return;
    };

    $scope.goLastPage = async function(type) {
      if (type === ONEPAY_ATM && $scope.onepayATMCurrentPage < $scope.onepayATMTotalPage) {
        $scope.onepayATMCurrentPage = $scope.onepayATMTotalPage;
        await $scope.Search(type);
      } else if (type === ONEPAY_VISA && $scope.onepayVisaCurrentPage < $scope.onepayVisaTotalPage) {
        $scope.onepayVisaCurrentPage = $scope.onepayVisaTotalPage;
        await $scope.Search(type);
      } else if (type === ALEPAY && $scope.alepayCurrentPage < $scope.alepayTotalPage) {
        $scope.alepayCurrentPage = $scope.alepayTotalPage;
        await $scope.Search(type);
      } else if (type === EPAY && $scope.epayCurrentPage < $scope.epayTotalPage) {
        $scope.epayCurrentPage = $scope.epayTotalPage;
        await $scope.Search(type);
      }
      return;
    };

    $scope.SetPage = async function(page, type) {
      if (type === ONEPAY_ATM) {
        $scope.onepayATMCurrentPage = page;
      } else if (type === ONEPAY_VISA) {
        $scope.onepayVisaCurrentPage = page;
      } else if (type === ALEPAY) {
        $scope.alepayCurrentPage = page;
      } else if (type === EPAY) {
        $scope.epayCurrentPage = page;
      }
      await $scope.Search(type);
      return;
    };

    $scope.convertToLocale = number => parseFloat(number).toLocaleString();

    $scope.safeApply = function(fn) {
      var phase = this.$root.$$phase;
      if (phase == '$apply' || phase == '$digest') {
        if (fn && typeof fn === 'function') {
          fn();
        }
      } else {
        this.$apply(fn);
      }
    };

    async function getTransDetail(type, transID) {
      try {
        let url;
        if (type === ONEPAY_ATM) {
          url = `${commonService.PAYMENT_SERVER_URL}/onepay/atm/checkout/${transID}`;
        } else if (type === ONEPAY_VISA) {
          url = `${commonService.PAYMENT_SERVER_URL}/onepay/visa/checkout/${transID}`;
        } else if (type === ALEPAY) {
          url = `${commonService.PAYMENT_SERVER_URL}/alepay/checkout/${transID}`;
        } else if (type === EPAY) {
          url = `${commonService.PAYMENT_SERVER_URL}/epay/checkout/${transID}`;
        }
        return await RequestPromise(url, 'GET');
      } catch (error) {
        throw new Error('[getTransDetail]' + error);
      }
    }

    $scope.ShowDetail = async function(type, transID) {
      try {
        const fetchTransDetail = await getTransDetail(type, transID);
        $scope.transactionDetail = fetchTransDetail.data;
        console.log('----->ShowDetail', {
          type,
          fetchTransDetail
        });
        if (!fetchTransDetail.data.one_health_msg) {
          alert('Không tìm thấy dữ liệu !');
          return;
        }
        $mdDialog
          .show({
            locals: {
              transactionDetail: $scope.transactionDetail,
              type
            },
            templateUrl: 'client/views/manage_system/checkout_payment/trans_detail.html',
            controller: function(scope, locals) {
              console.log('locals', locals);
              if (locals.type === 'onepay-atm' || locals.type === 'onepay-visa' || locals.type === 'epay') {
                scope.transactionDetail = locals.transactionDetail;
                scope.oneHealthData = locals.transactionDetail.one_health_msg.data;
                scope.oneHealthMsg =
                  locals.type === 'epay'
                    ? locals.transactionDetail.one_health_msg.resultMsg
                    : locals.transactionDetail.one_health_msg.message;
                scope.dataKey = Object.keys(scope.oneHealthData);
              } else if (locals.type === 'alepay') {
                scope.transactionDetail = locals.transactionDetail;
                scope.oneHealthData = locals.transactionDetail.one_health_msg;
                scope.dataKey = Object.keys(scope.oneHealthData);
              }
              console.log('scope', scope);

              scope.formatJSON = function(objData) {
                return JSON.stringify(objData, null, 4);
              };

              scope.close = function(drugID) {
                $mdDialog.hide();
              };
            }
          })
          .then(
            () => {
              $scope.transactionDetail = null;
            },
            deny => {
              console.log('deny', deny);
            }
          );
      } catch (error) {
        console.error(error);
        alert('Có lỗi xảy ra !');
      }
    };

    $scope.init();
  });
