var LIST = '/api/prescription/list-for-admin';

angular
  .module('myApp')
  .controller('SalePrescriptionController', function($scope, $http, $location, commonService, $localStorage) {
    $scope.list = [];
    $scope.root = $localStorage.isRoot;
    $scope.limit = commonService.perpage;
    $scope.current_page = 1;
    $scope.format_date = 'DD/MM/YYYY';
    $scope.format_date_time = 'dd/MM/yyyy HH:mm';
    $scope.permission = commonService.getPermission() || [];
    $scope.status = [
      {
        name: 'Tất cả',
        value: ''
      },
      {
        name: 'Chờ liên hệ',
        value: 'new'
      },
      {
        name: 'Chờ nhập thuốc',
        value: 'draft'
      },
      {
        name: 'Chờ xác nhận',
        value: 'wait_confirm'
      },
      {
        name: 'Đã xác nhận',
        value: 'confirmed'
      },
      {
        name: 'Chờ giao hàng',
        value: 'delivery'
      },
      {
        name: 'Hoàn thành',
        value: 'done'
      },
      {
        name: 'Đã Huỷ',
        value: 'cancel'
      },
      {
        name: 'Hoàn tiền',
        value: 'refund'
      }
    ];

    $scope.init = function() {
      $scope.selectedStatus = '';
      $scope.Search(null, 1);
    };

    function getQueryParams(page = 1) {
      var params = {
        limit: $scope.limit,
        page: page
      };

      if ($scope.selectedStatus && $scope.selectedStatus != '') {
        params.pres_status_new = $scope.selectedStatus;
        //alert($scope.status);
      }

      if ($scope.selectedPresCode && $scope.selectedPresCode.trim() != '') {
        params.pres_code = $scope.selectedPresCode;
      }

      if ($scope.selectedUsername && $scope.selectedUsername.trim() != '') {
        params.username = $scope.selectedUsername;
      }

      if ($scope.search_code && $scope.search_code.trim() != '') params.code = $scope.code;

      if ($scope.dateFrom) {
        console.log('====>dateFrom', $scope.dateFrom);
        var dateFrom = new Date(moment($scope.dateFrom, $scope.format_date)).setHours(0, 0, 0, 1);
        params.from = new Date(dateFrom).toISOString();
      }

      if ($scope.dateTo) {
        console.log('====>dateTo', $scope.dateTo);
        var dateTo = new Date(moment($scope.dateTo, $scope.format_date)).setHours(23, 59, 59, 59);
        params.to = new Date(dateTo).toISOString();
      }

      return params;
    }

    $scope.ExportExcel = function() {
      const params = getQueryParams();
      let requestUrl = `${commonService.PREFIX_SERVER_URL}${LIST}?export=excel&oh_token=${$localStorage.token}`;
      if (Object.keys(params).length) {
        Object.keys(params).map(key => {
          requestUrl += `&${key}=${params[key]}`;
        });
      }
      return window.open(requestUrl);
    };

    $scope.Search = function(evt, page) {
      // $scope.list = [
      //   {
      //     code: "PC0012312",
      //     patient: {
      //       username: "0904531347",
      //       name: "Phạm Phú"
      //     },
      //     pres_status_new: "draft",
      //     status: 1,
      //     created_time: new Date()
      //   }
      // ];

      const params = getQueryParams(page);

      $http({
        url: `${commonService.PREFIX_SERVER_URL}${LIST}`,
        params: params,
        method: 'GET'
      }).then(suc => {
        if (suc && suc.data && suc.data.result == 'true') {
          $scope.list = suc.data.one_health_msg.list;
          CallPage(suc.data.one_health_msg.count, $scope.limit);
        }
      });

      //alert(JSON.stringify(params))
      // $http({
      //     url: LIST_SCHE,
      //     method: 'GET',
      //     params: params
      // }).then(success => {
      //     var data = commonService.Success(success)
      //     if (data) {
      //         $scope.list = data.list;
      //         $scope.stat = data.stat;
      //         $scope.stat.count = data.count;
      //         CallPage(data.count, $scope.limit)
      //     }

      // })

      // FaKe data
      // var data = {
      //     count: 5,
      //     list: [
      //         {
      //             code : "SA00011",
      //             user : {
      //                 username : "0904531347",
      //             },
      //             name : "Minh Phú",
      //             source : {
      //                 name : "Hồng đức",
      //             },
      //             status : "draft",
      //             created_time : new Date(),
      //             appoint_date : new Date(),
      //         },
      //         {
      //             code : "SA00012",
      //             user : {
      //                 username : "0904531347",
      //             },
      //             name : "Hoàng Minh",
      //             source : {
      //                 name : "Ung Bướu",
      //             },
      //             status : "registed",
      //             created_time : new Date(),
      //             appoint_date : new Date(),
      //         }
      //     ]

      // }

      //$scope.list = data.list;
      // $scope.series_exam = data.data;
      // CallPage(data.count, $scope.limit)
    };

    $scope.Access = function(id) {
      // Call detail
      $location.path('/input-prescription/' + id);
    };

    $scope.statusChange = function(item) {
      $scope.Search(null, 1);
    };

    function CallPage(total, limit) {
      $scope.total_page = Math.ceil(total / limit);
      $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
      console.log($scope.paging);
    }
  });
