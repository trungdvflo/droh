angular.module("myApp").controller("PrescriptionListController",function ($scope, $location, $window, $mdDialog, PrescriptionService, commonService) {
    $scope.limit = commonService.perpage;
    $scope.search_speciality =  ""
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages  = []
    var options = {
        page : 1
    }
    $scope.isSearch = false
    $scope.pages  = []
    $scope.sortFeild = null
    $scope.stateSort = 1
    $scope.from = ''
    $scope.to = ''
    $scope.sort = null
    
    $scope.statuses = [
        {
            key : "Chờ xác nhận",
            value : 1
        },
        {
            key : "Mới tạo",
            value : 2
        },
        {
            key : "Xác nhận thanh toán(Trả trước)",
            value : 3
        },
        {
            key : "Xác nhận thanh toán(Trả sau)",
            value : 4
        },
        {
            key : "Chờ giao hàng",
            value : 5
        },
        {
            key : "Hoàn thành",
            value : 6
        },
        {
            key : "Hủy",
            value : 7
        },
        {
            key : "Đã hoàn tiền",
            value : 8
        }
    ]
    
    var options = {
        page : 1
    }
    var Init = function () {
        $scope.isSearch = false;
        PrescriptionService.GetAll(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.prescriptions = result.data.one_health_msg;
        },options)

        PrescriptionService.GetPageCount(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log(pages);
            }
        },options)
    }

    Init()

    $scope.ShowDetail = function (prescription) {
        $location.path("/prescription-detail/"+ prescription._id);
    }

    $scope.Edit = function (prescription) {
        $location.path("/prescription-edit/"+ prescription._id);
    }
    /*$scope.Find = function (evt) {
        evt.preventDefault();
        $scope.isSearch = true;
        var search = {
            name :$scope.search_value
        }

        PrescriptionService.Search(search,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Tìm kiếm call history xuất hiện lỗi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.call_histories = result.data.one_health_msg;

        })


        PrescriptionService.GetPageCount(search,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.total_page = 0;
            $scope.pages = [];
            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log(pages);
            }

        })
    }/*
    /* 
     *  Find By Date 
     */
    $scope.Search = function () {
        var options = getSearchOption()
        if(options)
            Init()
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
        Init();
    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1){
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

    /*
     * Find By Status
     */

    $scope.StatusChange = function () {
        if ($scope.statusSelected && $scope.statusSelected != ""){
            options.status = $scope.statusSelected;
        }

        $scope.prescriptions = [];
        $scope.SetPage(1);
        //Init()
    }
    
    /*
     * Sort function 
     */
    
    $scope.SortFeild = function (sortFeild) {
        if(sortFeild != $scope.sortFeild){
            $scope.sortFeild = sortFeild
            $scope.stateSort = 1
        }else{
            $scope.stateSort = -1
        }

        options.sortFeild = $scope.sortFeild
        options.sortType = $scope.stateSort
        $scope.SetPage(1)
        Init()
    }
    
    $scope.Export = function() {
        var options = getSearchOption()
        if(!options)
            return
        options.page = 1
        commonService.sendRequestWithPermission('prescription.export', options, 'prescriptions/export', 'GET', function (result) {
            $window.open('/file/danhsach_toathuoc.xlsx', '_blank', '')
        })
    }
    
    function assignEvent() {
        $('#prescription_date_start').datetimepicker({
            format: 'MM/DD/YYYY', ignoreReadonly: true
        }).on("dp.change", function (e) {
            $('#prescription_date_end').data("DateTimePicker").minDate(e.date)
            $scope.from = $(this).val()
        })
        
        $('#prescription_date_end').datetimepicker({
            format: 'MM/DD/YYYY', ignoreReadonly: true, useCurrent: false
        }).on("dp.change", function (e) {
            $('#prescription_date_start').data("DateTimePicker").maxDate(e.date)
            $scope.to = $(this).val()
        })
    }
    
    function getSearchOption () {
        var search = $scope.search_value
        options = { page : 1 }
        if (search > "")
            options.search =search
        //Reset value
        $scope.pages = []
        $scope.total_page = 0
        $scope.current_page = 1
        if ($scope.statusSelected && $scope.statusSelected != "")
            options.status = $scope.statusSelected
        var dateFrom = "2017-07-01T00:00:00.000Z"
        var dateTo =  "2017-07-02T00:00:00.000Z"
        var date_start = $("#prescription_date_start")
        var date_end = $("#prescription_date_end")
        if (date_start.val() > "") {
            var strDateStart = date_start.val()
            dateFrom = new Date(strDateStart)
        }

        if (date_end.val() > "") {
            var strDateEnd= date_end.val()
            dateTo = new Date(strDateEnd)
        }

        if (!dateFrom || !dateTo){
            $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'))
            return false
        }

        if ((typeof dateFrom) != "string")
            options.from = dateFrom
        if ((typeof dateTo) != "string")
            options.to = dateTo 
        return options
    }
    
    assignEvent()

})