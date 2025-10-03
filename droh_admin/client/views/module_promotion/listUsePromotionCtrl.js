


angular.module("myApp").controller("ListUsePromotionCtrl", function ($filter, commonService, $localStorage, $scope, $http, $location, $routeParams, PromotionCodeService, $cookies, $mdDialog) {



    var PREFIX = commonService.PREFIX_SERVER_URL;
    var LIST_EXCHANGE = PREFIX + '/api/exchange/promotion/user_list/';
    var API_DETAIL = PREFIX + '/api/promotion/'
    $scope.format_date = commonService.format_date_time
    var format = 'DD/MM/YYYY';
    $scope.listStatus = [
        {
            key : '',
            name : 'Trạng thái'
        },
        {
            key : 'new',
            name : 'Chưa sủ dụng'
        },
        {
            key : 'used',
            name : 'Đã sử dụng'
        },
        {
            key : 'expire',
            name : 'Đã hết hạn'
        }
    ]
    //init
    $scope.init = function () {
        $scope.searchStatus = '';
        $scope.promotionId = $routeParams.id;
        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20, skip: 0, sort: { created_time: -1 }
        };
        $scope.pages = [];
        getList($scope.headers, $scope.promotionId)

    };

    $scope.SelectStatusChange =function(){
        $scope.Search(null,1);
    }

    $scope.Search=function(evt,page){
        $scope.promotionId = $routeParams.id;
        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20, skip: 0, sort: { created_time: -1 }
        };
        $scope.pages = [];
        getList($scope.headers, $scope.promotionId)
    }

    $scope.Export = function(export_type){
        var useFrom = angular.element("#use_start").val();
        var useTo = angular.element("#use_end").val()
        if (!useFrom || useFrom.trim() == "" || !useTo || useTo.trim() ==""){
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn phải chọn ngày nạp để xuất báo cáo.').ariaLabel('Cảnh báo').ok('Đóng'));
        }

        $scope.promotionId = $routeParams.id;
        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20, skip: 0, sort: { created_time: -1 }
        };
        $scope.pages = [];
        getList($scope.headers, $scope.promotionId,1,export_type)
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        getList($scope.headers, $scope.promotionId, page);
    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else{
            $scope.selectedIndex = index;
        }
    }

    function getList(headers, promotionId, page,export_type) {
        var params = {}
         // user use card time 
         var useFrom = angular.element("#use_start").val();
         var useTo = angular.element("#use_end").val();
        if (useFrom && useFrom != "") { 
            params.use_from = new Date(moment(useFrom, format)).toISOString()
        }
 
        if (useTo && useTo != "") {
            params.use_to = new Date(moment(useTo, format).add(1439, 'minutes')).toISOString()
        }

        if ($scope.searchPhone && $scope.searchPhone.trim() != ""){
            params.phone = $scope.searchPhone;
        }

        if($scope.searchCode && $scope.searchCode.trim() != ""){
            params.code = $scope.searchCode;
        }

        if ($scope.searchStatus && $scope.searchStatus.trim() != ""){
            params.status = $scope.searchStatus;
        } 

        $http({
            method: 'GET',
            url: API_DETAIL + promotionId,
            headers: headers,
        }).then(function (success) {
            console.log('suc', success)
            if (success.data) {
                console.log(success.data);
                $scope.promotion = success.data.one_health_msg;
            }

        }, function (err) {
            console.log('err', err);
        });
        
        if (page){ headers['page'] = page }

        if (export_type && export_type == 'pdf'){
            params.export = export_type;
            var exportURL = LIST_EXCHANGE + promotionId + '?'
            var symbol = ""
            for (var key in params) {
                if (params[key]) {
                    exportURL += symbol + key + '=' + params[key]
                    symbol = "&"
                }
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            exportURL = exportURL;
            return window.open(exportURL);
        }else{
            $http({
                method: 'GET',
                url: LIST_EXCHANGE + promotionId,
                headers: headers,
                params : params
            }).then(function (success) {
                if (success.data) {
                    
                    $scope.data = [];
                    $scope.pages = [];
                    $scope.data = success.data.one_health_msg.data;
                    $scope.count = success.data.one_health_msg.totals;
                    var page = Math.ceil(success.data.one_health_msg.totals / 20);
                    var i = 1;
                    while (i <= page) {
                        $scope.pages.push(i);
                        i++
                    };
                    $scope.services = success.data.one_health_msg.data
                    $scope.total_page = $scope.pages.length;
                }
    
            }, function (err) {
                console.log('err', err);
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi lấy danh sách người dùng. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
            });
        }
       
    }
})