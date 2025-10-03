angular.module("myApp").controller("ReportOutHospitalController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var SEARCH_EXAM       = "/report/out-hospital/list";
    var SEARCH_EXAM_TOTAL = "/report/out-hospital/total";
    $scope.report = { count : 0, origin : 0, discount : 0, total : 0, cash_basic : 0 }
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
        $scope.dateFrom = moment().format($scope.format_date);
        $scope.dateTo = moment().format($scope.format_date);
        $scope.paymentType = "" 
        $scope.Search(null,1, true);
    }

    $scope.GetReport = function(params){
        $http({
            url : SEARCH_EXAM_TOTAL,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            //if (data && data.count && data.count > 0){
                $scope.report = data;
                CallPage(data.count, $scope.limit)
            //}
          
        })
    }
    
    $scope.Search = function(evt ,page , getReport = false){
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }

        var dateFrom = angular.element("#dateFrom").val() ? angular.element("#dateFrom").val() : $scope.dateFrom;
        var dateTo = angular.element("#dateTo").val() ? angular.element("#dateTo").val() : $scope.dateTo;
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom,   $scope.format_date )).toISOString();
        if (dateTo && dateTo != "")
            params.to = new Date(moment(dateTo,$scope.format_date ).add(1439, 'minutes')).toISOString()

        if (!params.from) {
            params.from = new Date(moment().format($scope.format_date ))
        }

        if (!params.to) {
            var toDate = moment(moment().format($scope.format_date ),$scope.format_date ).add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.username_confirm && $scope.username_confirm.trim != "")
          params.username_confirm = $scope.username_confirm;
        if ($scope.username && $scope.username.trim() != "")
          params.username = $scope.username;
        if ($scope.paymentType && $scope.paymentType != "")
          params.payment = $scope.paymentType;
        if ($scope.code && $scope.code !="")
          params.code = $scope.code 
        if($scope.inv_code)
          params.inv_code =$scope.inv_code;
        if ($scope.service_code)
          params.service_code = $scope.service_code;

        $scope.list = [];
        $http({
            url : SEARCH_EXAM,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.list.length > 0){
                $scope.list = data.list || [];
                $scope.list.forEach(item =>{
                    let symbol = "";
                    let strInvCode = "";
                    if (item.invoice && item.invoice.refund_code && item.invoice.refund_code.length > 0 ){
                        for(let i=0;i < item.invoice.refund_code.length;i++){
                            strInvCode += symbol + item.invoice.refund_code;
                            symbol = ","
                        }
                    }
                    item.invoice.str_refund_code =  strInvCode;
        
                })
                CallPage($scope.report.count, $scope.limit)
            }
          
        });

        //Get Report
        if(getReport) $scope.GetReport(params);
    }

    $scope.Export = function(exportType){
        var params = {}

        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom,   $scope.format_date )).toISOString()
        if (dateTo && dateTo != "")
            params.to = new Date(moment(dateTo,$scope.format_date ).add(1439, 'minutes')).toISOString()

        if (!params.from) {
            params.from = new Date(moment().format($scope.format_date ))
        }

        if (!params.to) {
            var toDate = moment(moment().format($scope.format_date ),$scope.format_date ).add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.username_confirm && $scope.username_confirm.trim != "")
          params.username_confirm = $scope.username_confirm;
        if ($scope.username && $scope.username.trim() != "")
          params.username = $scope.username;
        if ($scope.paymentType && $scope.paymentType != "")
          params.payment = $scope.paymentType;
        if ($scope.code && $scope.code !="")
          params.code = $scope.code 
        if($scope.inv_code)
          params.inv_code =$scope.inv_code;
        if ($scope.service_code)
          params.service_code = $scope.service_code;

        //if(getReport) params.get_report = true;

        //Export ---------
        if (exportType){
            params.export = exportType;
            var exportURL =  SEARCH_EXAM + '?'
            var symbol = ""
            for (var key in params){
                exportURL += symbol + key + '='+ params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token='+ $localStorage.token;
            window.open(exportURL)
            return
        }
        //----------------
    }

    $scope.ExportUitl = function(type){
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();

        if (!dateFrom  || dateFrom .trim() == "" || !dateTo || dateTo.trim() == '' )
            return $mdDialog.show($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
            
        if(type == 'excel'){
            $scope.Export('excel');
        }
        else if (type == 'pdf')
            $scope.Export('pdf');
    }

    $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else
            $scope.selectedIndex = index;
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})
