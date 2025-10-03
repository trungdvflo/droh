/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("ListHealthServiceController", function ($scope, $http, $location, $cookies, ConfigService, commonService, HealthService, $routeParams, $mdDialog) {
    $scope.limit = commonService.perpage;
    $scope.user = $cookies.get("user");
    $scope.listStatus = [
        {
            key : "Hoạt Động",
            value : 1
        },
        {
            key : "Không hoạt Động",
            value : -1
        }
    ]

    $scope.warningOpts = [
        {
            key : 'warning',
            name : 'Dịch vụ cảnh báo'
        },
        {
            key : 'not_warning',
            name : 'Không cảnh báo'
        },
        {
            key : '',
            name : 'Chọn cảnh báo'
        }
    ]

    $scope.listSources = [
        {
            key : 'hong_duc',
            name : 'Hồng đức'
        },
        {
            key : 'drkhoa',
            name : 'Dr Khoa'
        },
    ]
    $scope.source = "hong_duc";
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    var options = {
        page : 1
    }

    $scope.init = function(){
        $scope.selectedWarning = '';
        $scope.source = "hong_duc";
    }

    var Init = function (evt, page) {
        if ($scope.selectedWarning && $scope.selectedWarning != ''){
            options.warning = $scope.selectedWarning
        }

        if ($scope.source && $scope.source != ''){
            options.source = $scope.source
        }

        $scope.current_page = page;
        options.page = page || 1;
        options.limit = $scope.limit;
        
        HealthService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.').ariaLabel('Cảnh báo').ok('Đóng'));
                if(err){ console.log(err); }
                return;
            }

            $scope.listHealthServices = result.data.one_health_msg.list;
            $scope.report = result.data.one_health_msg.report
        },options)

        HealthService.GetPageCount(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.').ariaLabel('Cảnh báo').ok('Đóng'));
                
                if(err){ console.log(err); }
                return;
            }
            
            if (result.data.one_health_msg.pages){
                CallPage(result.data.one_health_msg.total, result.data.one_health_msg.page_size);
                // $scope.total_page =  result.data.one_health_msg.pages
                // $scope.limit = result.data.one_health_msg.page_size;
                // var pages  = [];
                // for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                //     pages.push(i);
                // }

                // $scope.pages = pages
            }
        },options)
    }

    Init(null,1);

    $scope.Edit = function (healthService) {
        $location.path("/health-service-edit/"+ healthService._id)
    }

    $scope.ShowDetail = function (healthService) {
        $location.path("/health-service-detail/"+ healthService._id)
    }

    $scope.StatusChange = function () {
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages  = []
        options.page = 1;
        options.status = $scope.statusSelected;
        Init(null,1);
    }

    $scope.Search = function (evt, page) {
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages  = []
        options['page'] = 1;

        if ($scope.date_start &&  $scope.date_start != ""){
            //search_option.date_start = $scope.date_start;
            var date_start = new Date($scope.date_start).setHours(0,0,0);
            options.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end &&  $scope.date_end != ""){
            // search_option.date_end = $scope.date_end;
            var date_end = new Date($scope.date_end).setHours(23,59,59);
            options.to = new Date(date_end).toISOString();
        }

        options.status = $scope.statusSelected;
        options.source = $scope.source;

        if($scope.search_value && $scope.search_value.toString().trim() != ""){
            options.search = $scope.search_value;
        }else{
            delete options['search']
        }
        return Init(null,page || 1)
    }

    // $scope.SetPage = function (page) {
    //     $scope.current_page = page;
    //     options.page = page;
    //     // Init(options.page);
    // }

    // $scope.PreviousPage = function () {
    //     if (  $scope.current_page > 1){
    //         $scope.current_page --;
    //         $scope.SetPage($scope.current_page)
    //     }
    // }

    // $scope.NextPage = function () {
    //     if ( $scope.current_page < $scope.total_page){
    //         $scope.current_page ++;
    //         $scope.SetPage($scope.current_page)
    //     }
    // }

    function CallPage(total, limit) {
    
    $scope.total_page = Math.ceil(total / limit);
    $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
});
