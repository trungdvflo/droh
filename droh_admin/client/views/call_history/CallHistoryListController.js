angular.module("myApp").controller("CallHistoryListController", function ($scope, $location,
    $timeout, $window, CallHistoryService, $mdDialog, commonService, listService) {
    $scope.search_speciality = ''
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages = []
    $scope.printlist = []
    $scope.from = ''
    $scope.to = ''
    $scope.sort = null

    var options = {
        page: 1
    };



    $scope.listStatus = [{
            value: 1,
            key: "Thực hiện cuộc gọi"
        },
        {
            value: 2,
            key: "Thành công"
        },
        {
            value: 3,
            key: "Người gọi bận"
        }
    ]

    var Init = function () {
        CallHistoryService.GetAll(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err)
                    return console.log(err)
            }
            $scope.list = result.data.one_health_msg
        }, options)

        CallHistoryService.GetPageCount({}, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err)
                    return console.log(err)
            }

            $scope.total_page = 0
            $scope.pages = []
            if (result.data.one_health_msg.pages) {
                $scope.total_page = result.data.one_health_msg.pages
                var pages = []
                for (var i = 1; i <= result.data.one_health_msg.pages; i++) {
                    pages.push(i)
                }
                $scope.pages = pages
            }
            $scope.paging = commonService.pagination($scope.total_page, 25, 3, 1)
        })
        total()
    }

    //printElement: function(obj, url) {
    $scope.printElement = function (obj) {
        listService.printElement($scope, obj, "/call-history/print")
    }

    $scope.Export = function () {
        listService.Export($scope, 'call_history', "/call-history/export")
    }

    $scope.ChangeSearch = function () {
        listService.ChangeSearch($scope)
    }

    $scope.ShowDetail = function (call_history) {
        $location.path("/call-history-detail/" + call_history._id);
    }

    $scope.List = function () {
        $('.callhistory_date_start').val(null)
        $scope.sort = null
        $scope.name = null
        $scope.from = null
        $scope.to = null
        $scope.status = null
        $scope.current_page = 1
        Init()
    }

    $scope.TodayList = function () {
        var today = moment(new Date())
        today = today.format("MM/DD/YYYY")
        $('.callhistory_date_start').val(today)
        $scope.sort = null
        $scope.name = null
        $scope.from = today
        $scope.to = null
        $scope.status = null
        $scope.current_page = 1
        $scope.Search(null, 1)
    }

    $scope.TodayOpeningList = function () {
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
        $scope.Search(null, 1)
    }

    $scope.Search = function (evt, page) {
        if (evt)
            evt.preventDefault()
        $scope.current_page = page
        listService.Search($scope, "/call-history/find?")
    }

    $scope.doSort = function ($event) {
        listService.doSort($scope, $event)
    }

    function assignEvent() {
        // tabs chat | call_history
        $('ul[role="tablist"] li[href]').bind('click', function () {
            if ($(this).is('.active'))
                return
            var showTab = $(this).attr('href')
            var $tab = $(showTab)
            $('ul[role="tablist"] li').removeClass('active')
            $(".tab-content .tab-callchat").removeClass('active')
            $(this).addClass('active')
            $tab.addClass('active')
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