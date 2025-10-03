var GET = "/oh-card"
angular.module("myApp").controller("OHCardController", function ($scope, $cookies, $timeout, $window, commonService, TopupService, $mdDialog, $localStorage, $http) {
    var format = "DD/MM/YYYY";
    $scope.user = $cookies.get("user")
    $scope.listOHCards = []
    $scope.quantity = 1
    $scope.money = 30000
    $scope.sort = null
    $scope.current_page = 1
    $scope.listStatus = [
        {
            key : "",
            name : "Trạng thái"
        },
        {
            key : "1",
            name : "Chưa kích hoạt"
        },
        {
            key : "2",
            name : "Đã kích hoạt"
        }
    ]
    $scope.init = function () {
        $scope.from_date = new Date();
        $scope.to_date = new Date();
        $scope.searchStatus = "";
    }

    $scope.Submit = function (evt, printPreviewID) {
        evt.preventDefault()
        TopupService.CreateOHCardByLot($scope.quantity, $scope.money, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return
            }

            var lotNumber = result.data.one_health_msg.lotNumber;
            TopupService.FindByLotNumber(lotNumber, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                $scope.listOHCards = result.data.one_health_msg;
                setTimeout(function (printPreviewID) {
                    var innerContents = document.getElementById(printPreviewID).innerHTML;
                    var popupWinindow = window.open('', '_blank', 'scrollbars=no,menubar=no,toolbar=no,location=no,status=no,titlebar=no');
                    popupWinindow.document.open();
                    popupWinindow.document.write('<html><head>' +
                        '<link rel="stylesheet" type="text/css" href="style.css" />' +
                        '<link rel="stylesheet" href="bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />' +
                        '</head><body onload="window.print()">' + innerContents + '</html>');
                    popupWinindow.document.close();
                }, 1000, printPreviewID)
            })
        })
    }

    var options = {
        page: $scope.current_page
    }

    var status = [
        { id: 1, text: "Chưa kích hoạt" },
        { id: 2, text: "Đã kích hoạt" }
    ]

    $scope.mystatus = ["", "Chưa kích hoạt", "Đã kích hoạt"]

    $scope.search = function () {
        options = getOptions()
        $scope.current_page = 1
        GetListAndCount()
    }

    $scope.Search = function (evt, page) {
        // evt.preventDefault()
        //alert(page);
        options = getOptions()
        $scope.current_page = page || 1;
        options.page = $scope.current_page;
        GetListAndCount()
    }


    $scope.Export = function (exportType) {
        var useFrom = angular.element("#use_start").val();
        var useTo = angular.element("#use_end").val()
        if (!useFrom || useFrom.trim() == "" || !useTo || useTo.trim() =="")
            return  $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Bạn phải chọn ngày nạp để xuất báo cáo.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        options = getOptions()
        GetListAndCount(exportType)
    }

    $scope.ExportExcel = function () {
        commonService.sendRequestWithPermission('oh_card.export', options, 'oh-card/export-excel', 'POST', function (result) {
            if (!result.data || !result.data.one_health_msg || result.data.result == "false")
                return console.log('error')
            $window.open('/file/danhsach_card_oh.xlsx', '_blank', '')
        })
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page
        options.page = page
        GetListAndCount()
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
            $scope.search()
        })
    }

    $scope.SelectStatusChange = function(){
        if ($scope.searchStatus && $scope.searchStatus.trim() !=""){
            $scope.Search(null,$scope.current_page)   
        }
    }

    function GetListAndCount(exportType) {
        // commonService.sendRequestWithPermission('oh_card.list', options, 'oh-card/search', 'POST', function (result) {
        //     if(!result.data || !result.data.one_health_msg || result.data.result == "false")
        //         return console.log('error')
        //     var data = result.data.one_health_msg
        //     // $scope.total_page =  data.pages
        //     // var pages  = []
        //     // for (var i = 1; i <= data.pages;i++ ){
        //     //     pages.push(i)
        //     // }
        //     // $scope.pages = pages
        //     $scope.listcards = data.list
        //     CallPage(data.total, $scope.limit)
        // })

        if (exportType) {
            options.export = exportType;
            var exportURL = GET + '?'
            var symbol = ""
            for (var key in options) {
                if (options[key]) {
                    exportURL += symbol + key + '=' + options[key]
                    symbol = "&"
                }

            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            exportURL = exportURL;
            window.open(exportURL)
            return
        } else {
            $http({
                url: GET,
                params: options
            }).then(result => {
                if (!result.data || !result.data.one_health_msg || result.data.result == "false")
                    return console.log('error')
                var data = result.data.one_health_msg
                // $scope.total_page =  data.pages
                // var pages  = []
                // for (var i = 1; i <= data.pages;i++ ){
                //     pages.push(i)
                // }
                // $scope.pages = pages
                $scope.listcards = data.list
                CallPage(data.total, $scope.limit)
            })
        }


    }


    function CallPage(total, limit) {
        $scope.total_page = 0;
        $scope.paging = [];
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

    function getOptions() {
        var param = {
            sort: $scope.sort,
            searchvalue: $scope.search_value,
        }

        var dateFrom = angular.element("#date_start").val();
        var dateTo = angular.element("#date_end").val();
        // user use card time 
        var useFrom = angular.element("#use_start").val();
        var useTo = angular.element("#use_end").val();

        if (useFrom && useFrom != "") {
            // if (dateFrom == "")
            //     dateFrom = useFrom
            param.use_from = new Date(moment(useFrom, format)).toISOString()
        }

        if (useTo && useTo != "") {
            // if (dateTo == "")
            //     dateTo == useTo;
            param.use_to = new Date(moment(useTo, format).add(1439, 'minutes')).toISOString()
        }
       
        if ($scope.lotNumber){
            param.lot_num = $scope.lotNumber;
        }
        
        if($scope.searchStatus && $scope.searchStatus.trim() !=""){
            param.status = $scope.searchStatus
        }
       
        if ($scope.searchReferal && $scope.searchReferal.trim() !="" ){
            param.referal = $scope.searchReferal;
        }

        // Default created time set curren date;
        // if (dateFrom && dateFrom != "")
        //     param.from = new Date(moment(dateFrom, format)).toISOString()
        // if (dateTo && dateTo != "")
        //     param.to = new Date(moment(dateTo, format).add(1439, 'minutes')).toISOString()

        // if (!param.from) {
        //     param.from = new Date(moment().format('MM/DD/YYYY'))
        // }

        // if (!param.to) {
        //     var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes')
        //     param.to = new Date(toDate)
        // }

        if ($scope.searchPhone && $scope.searchPhone.trim() != "")
            param.username = $scope.searchPhone
        return param;
    }

    function assignEvent() {
        // $('#status').select2({ data: status }).on('change', function () {
        //     $scope.status = $(this).select2('data')[0].id
        // })
        // $('#date_start').datetimepicker({
        //     format:'MM/DD/YYYY',
        //     ignoreReadonly:true
        // }).on("dp.change", function (e) {
        //     $('#date_end').data("DateTimePicker").minDate(e.date)
        //     $scope.from_date = $(this).val()
        // })
        // $('#date_end').datetimepicker({
        //     format:'MM/DD/YYYY',
        //     ignoreReadonly:true,
        //     useCurrent: false
        // }).on("dp.change", function (e) {
        //     $('#date_start').data("DateTimePicker").maxDate(e.date)
        //     $scope.to_date = $(this).val()
        // })
    }



    assignEvent()
    GetListAndCount()
})
