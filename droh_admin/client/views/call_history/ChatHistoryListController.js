angular.module("myApp").controller("ChatHistoryListController", function ($scope, $location, $timeout, $window, ChatHistoryService, $mdDialog, commonService) {


    $scope.search_speciality = ''
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages = []
    $scope.printlist = []
    $scope.from = ''
    $scope.to = ''
    $scope.sort = null
    $scope.isNotReply = true
    $scope.total = {
        today: 0,
        all: 0
    }
    $scope.listStatus = [{
            key: "Chưa đóng",
            value: 1
        },
        {
            key: "Chưa được phản hồi",
            value: 3
        },
        {
            key: "Đã đóng",
            value: 2
        }
    ];


    $scope.printElement = function (obj) {
        if ($scope.from == '' || $scope.to == '')
            return $mdDialog.show(
                $mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Vui lòng chọn khoản thời gian.')
                .ok('Đóng')
            )
        var options = getSearchOption()
        ChatHistoryService.Print(function (err, result) {
            var data = result.data.one_health_msg
            $scope.printlist = data.list
            $timeout(function () {
                commonService.printElement(obj)
            }, 150)
        }, options)
    }

    $scope.Export = function (obj) {
        if ($scope.from == '' || $scope.to == '')
            return $mdDialog.show(
                $mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Vui lòng chọn khoản thời gian.')
                .ok('Đóng')
            )
        var options = getSearchOption()
        ChatHistoryService.Export(function (err, result) {
            $window.open('/file/danhsach_chat.xlsx', '_blank', '')
        }, options)
    }

    $scope.ShowDetail = function (call_history) {
        $location.path("/call-history-detail/" + call_history._id)
    }

    $scope.Find = function (evt, page) {
        if (evt)
            evt.preventDefault()
        $scope.current_page = page || 1
        Init()
    }

    $scope.ChangeSearch = function () {
        if (!$scope.search_value || $scope.search_value.trim() == "")
            Init()
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page
        return Init()
    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.doSort = function (elem) {
        $scope.current_page = 1
        commonService.doSort(elem, function (data) {
            data.direction = (data.direction == 'up') ? 1 : -1
            $scope.sort = data
            $scope.Find()
        })
    }

    $scope.List = function () {
        $('.callhistory_date_start').val(null)
        $scope.sort = null
        $scope.name = null
        $scope.from = null
        $scope.to = null
        $scope.status = null
        $scope.current_page = 1
        $scope.isNotReply = true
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
        $scope.isNotReply = true
        Init()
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
        $scope.isNotReply = true
        Init()
    }

    $scope.NotReplyList = function () {
        var today = moment(new Date())
        today = today.format("MM/DD/YYYY")
        $('.callhistory_date_start').val(today)
        $('#status').select2().val(2).trigger('change.select2')
        $scope.sort = null
        $scope.name = null
        $scope.from = today
        $scope.to = null
        $scope.status = 2
        $scope.current_page = 1
        $scope.isNotReply = false
        Init()
    }

    function get(options) {



        ChatHistoryService.GetAll(function (err, result) {
            var data = result.data.one_health_msg
            $scope.chats = data.list
            if (result.data.one_health_msg.pages) {
                $scope.total_page = data.pages
                var pages = []
                for (var i = 1; i <= data.pages; i++) {
                    pages.push(i)
                }
                $scope.pages = pages
            } else {
                $scope.total_page = 0
                $scope.pages = []
            }
        }, options)
    }

    function Init() {
        var options = getSearchOption()
        get(options)
    }

    /*
    function getNotReply() {
        var options = getSearchOption(true)
        get(options)
    }*/

    function getSearchOption(isNotReply) {
        var obj = $scope;
        var _obj = {
            page: obj.current_page || 1,
            sort: obj.sort || null,
            name: obj.search_value || null,
            from: obj.from || null,
            to: obj.to || null,
            status: obj.status || null,
            isNotReply: $scope.isNotReply
        };
        if ($window.location.hash.indexOf('report-user-chat-list') > -1)
            _obj.fake = true;
        return _obj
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
        var opts = {}
        if ($window.location.hash.indexOf('report-user-chat-list') > -1)
            opts.fake = true;
        ChatHistoryService.Total(function (err, result) {
            var data = result.data.one_health_msg
            $scope.total = {
                today: data.today,
                opening: data.todayOpening,
                all: data.all,
                notreply: data.totalNotReply
            }
        }, opts)
    }

    Init()
    assignEvent()
    total()
})