angular.module("myApp").controller("listController",function ($scope, $location, $timeout, $window, CallHistoryService, $mdDialog, commonService) {
    $scope.search_speciality = ''
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages  = []
    $scope.printlist = []
    $scope.from = ''
    $scope.to = ''
    $scope.sort = null
    
    var options = {
        page : 1
    }
    
    $scope.listStatus = [
        {
            value : 1,
            key : "Thực hiện cuộc gọi"
        },
        {
            value : 2,
            key : "Thành công"
        },
        {
            value : 3,
            key : "Người gọi bận"
        }
    ]
    
    var Init = function () {
        CallHistoryService.GetAll(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err)
                    return console.log(err)
            }
            $scope.call_histories = result.data.one_health_msg
        }, options)

        CallHistoryService.GetPageCount({},function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err)
                    return console.log(err)
            }

            $scope.total_page = 0
            $scope.pages = []
            if (result.data.one_health_msg.pages) {
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = []
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ) {
                    pages.push(i)
                }
                $scope.pages = pages
            }
            $scope.paging = commonService.pagination(90, 9, 3, 7)
        })
        total()
    }
    
    $scope.printElement = function(obj) {
        if($scope.from=='' || $scope.to=='')
            return $mdDialog.show(
                $mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Vui lòng chọn khoản thời gian.')
                    .ok('Đóng')
            )
        var options = getSearchOption()
        CallHistoryService.Print(options, function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false")
                return
            $scope.printlist = result.data.one_health_msg
            $timeout(function(){
                commonService.printElement(obj)
            }, 300)
        })
    }
    
    $scope.Export = function(obj) {
        if($scope.from=='' || $scope.to=='')
            return $mdDialog.show(
                $mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Vui lòng chọn khoản thời gian.')
                    .ok('Đóng')
            )
        var options = getSearchOption()
        CallHistoryService.Export(options, function (err, result) {
            // Download file
            $window.open('/file/call_history.xlsx', '_blank', ''); 
        })
    }

    $scope.ShowDetail = function (call_history) {
        $location.path("/call-history-detail/"+ call_history._id);
    }
    
    $scope.Find = function (evt, page) {
        if(evt)
            evt.preventDefault()
        var searchOption = getSearchOption()
        CallHistoryService.Search(searchOption,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Tìm kiếm call history xuất hiện lỗi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err)
                    return console.log(err)
            }
            $scope.call_histories = result.data.one_health_msg
        })

        CallHistoryService.GetPageCount(searchOption, function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err)
                    return console.log(err)
            }

            $scope.total_page = 0;
            $scope.pages = [];
            if (result.data.one_health_msg.pages) {
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
            }
        })
    }

    $scope.ChangeSearch = function () {
        if (!$scope.search_value || $scope.search_value.trim() == "")
            Init()
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page
        $scope.Find(null, page)
    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1){
            $scope.current_page --;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++;
            $scope.SetPage($scope.current_page)
        }
    }
    
    $scope.doSort = function(elem) {
        $scope.current_page = 1
        commonService.doSort(elem, function(data) {
            data.direction = (data.direction == 'up') ? 1 : -1
            $scope.sort = data
            $scope.Find()
        })
    }
    
    $scope.List = function() {
        $('.callhistory_date_start').val(null)
        $scope.sort = null
        $scope.name = null
        $scope.from = null
        $scope.to = null
        $scope.status = null
        $scope.current_page = 1
        Init()
    }
    
    $scope.TodayList = function() {
        var today = moment(new Date())
        today = today.format("MM/DD/YYYY")
        $('.callhistory_date_start').val(today)
        $scope.sort = null
        $scope.name = null
        $scope.from = today
        $scope.to = null
        $scope.status = null
        $scope.current_page = 1
        $scope.Find(null, 1)
    }
    
    $scope.TodayOpeningList = function() {
        var today = moment(new Date())
        today = today.format("MM/DD/YYYY")
        $('.callhistory_date_start').val(today)
        $('#status').select2().val(1).trigger('change.select2')
        $scope.sort = null
        $scope.name = null
        $scope.from = today
        $scope.to = null
        $scope.status = 1
        $scope.current_page = 1
        $scope.Find(null, 1)
    }
    
    function getSearchOption () {
        return commonService.getSearchOption($scope)
    }
    
    function assignEvent() {
        // tabs chat | call_history
        $('ul[role="tablist"] li[href]').bind('click', function(){
            if($(this).is('.active'))
                return
            var showTab = $(this).attr('href')
            var $tab = $(showTab)
            $('ul[role="tablist"] li').removeClass('active')
            $(".tab-content .tab-callchat").removeClass('active')
            $(this).addClass('active')
            $tab.addClass('active')
        })
        
        $('.callhistory_date_start').datetimepicker({
            format: 'MM/DD/YYYY',
            ignoreReadonly: true
        }).on("dp.change", function (e) {
            $('.callhistory_date_end').data("DateTimePicker").minDate(e.date)
            $scope.from = $(this).val()
        })
        
        $('.callhistory_date_end').datetimepicker({
            format: 'MM/DD/YYYY',
            ignoreReadonly: true,
            useCurrent: false
        }).on("dp.change", function (e) {
            $('.callhistory_date_start').data("DateTimePicker").maxDate(e.date)
            $scope.to = $(this).val()
        })
    }
    
    function total() {
        CallHistoryService.Total(function (err, result) {
            var data = result.data.one_health_msg
            $scope.total = {
                today: data.today,
                opening: data.todayOpening,
                all: data.all
            }
        })
    }
    
    Init()
    assignEvent()
})