angular.module("myApp").controller("CashierTopupReportController", function ($scope, $localStorage, $http, $mdDialog, $window,commonService, Helper) {
    var format = "DD/MM/YYYY";
    var CASHIER_TOP_UP_REPORT = "/report/cashier-topup-report";
    let GET_USER = '/users';
    let SEARCH_GROUP = '/groups';
    /* --------------------------------- PAGING --------------------------------- */
    // $scope.current_page = 1;
    // $scope.limits = 200;
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_user = commonService.getCurrentUserId() || {};
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    $scope.searchText = "Thu Ngân Hồng Đức";
    $scope.total_cash_basic = 0;
    $scope.total_credit = 0;
    $scope.total_debit_top_up = 0;
    $scope.total_debit_withdraw = 0;
    $scope.cashier = "all";
    $scope.cashierName = "Tất cả thu ngân";
    
    $scope.Search = function (evt, page, exportType = "") {
        var params = {
            // showall: true,
            stat: 'recharge'
        }
        $scope.resetData();
        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();

        if (!dateFrom) {
            dateFrom = moment().format('DD/MM/YYYY'); 
        }
        if(!dateTo){
            dateTo = moment().format('DD/MM/YYYY');
        }

        let fromDate = dateFrom;
        params.from = new Date(moment(fromDate,"DD/MM/YYYY"));
        $scope.dateFrom = moment(fromDate,"DD/MM/YYYY").format('DD/MM/YYYY');
        
        let toDate = dateTo;
        params.to = new Date(moment(toDate,"DD/MM/YYYY").add(1439, "minutes"));
        $scope.dateTo = moment(toDate,"DD/MM/YYYY").format('DD/MM/YYYY');

        if ($scope.cashier !== 'all') {
            params["creator"] = $scope.cashier;
        }

        if ($scope.groupSearch) {
            params["cashier_group"] = $scope.groupSearch;
        }
        
        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limits;
        params['report_type'] = 'all';

        if (exportType) {
            params.export = exportType;
            params.template_name = 'CAHSIER_HONG_DUC';
            params.title = "Báo cáo thu tiền thu ngân thu hộ";
            var exportURL = CASHIER_TOP_UP_REPORT + '?'
            var symbol = ""
            for (var key in params) {
                exportURL += symbol + key + '=' + params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            return window.open(exportURL);
        }
        
        $http({
            url: CASHIER_TOP_UP_REPORT,
            method: "GET",
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            CallPage(data.count, $scope.limits);
            $scope.list = data.list || [];
            let total_credit = 0;
            let total_debit_top_up = 0;
            let total_debit_withdraw = 0;

            let total_cash_basic_top_up = 0;
            let total_cash_basic_withdraw = 0;
            let total_cash_basic_general = 0;
            let total_cash_basic = 0;
            if (data.list && data.list.length !== 0) {
                for (let i = 0; i < data.list.length; i++) {
                    let item = data.list[i];
                    total_credit += item.total_credit;
                    total_debit_top_up += item.total_debit_top_up;
                    total_debit_withdraw += item.total_debit_withdraw;

                    item.total_cash_basic_top_up = item.total_credit - item.total_debit_top_up;
                    item.total_cash_basic_debit_withdraw = item.total_credit - item.total_debit_withdraw;
                    item.total_cash_basic_general = (item.total_credit - item.total_debit_top_up) - item.total_debit_withdraw;

                    total_cash_basic_top_up += (item.total_credit - item.total_debit_top_up);
                    total_cash_basic_withdraw += (item.total_credit - item.total_debit_withdraw);
                    total_cash_basic_general += ((item.total_credit - item.total_debit_top_up) - item.total_debit_withdraw);
                }
                total_cash_basic = total_cash_basic_top_up + total_cash_basic_general;
            }
            $scope.total_credit = total_credit;
            $scope.total_debit_top_up = total_debit_top_up;
            $scope.total_debit_withdraw = total_debit_withdraw;
            $scope.total_cash_basic_top_up = total_cash_basic_top_up;
            $scope.total_cash_basic_withdraw = total_cash_basic_withdraw;
            $scope.total_cash_basic_general = total_cash_basic_general;
            $scope.total_cash_basic = total_cash_basic;
        })
    }

    $scope.init = function () {
        $scope.SearchGroup("Thu Ngân Hồng Đức");
        $scope.resetData(); 
    }

    $scope.resetData = function () {
        $scope.total_credit = 0;
        $scope.total_debit_top_up = 0;
        $scope.total_debit_withdraw = 0;
        $scope.total_cash_basic_top_up = 0;
        $scope.total_cash_basic_withdraw = 0;
    }

    // $scope.ExportUitl = function (type) {
    //     var dateFrom = angular.element("#dateFrom").val();
    //     var dateTo = angular.element("#dateTo").val();
    //     if (!dateFrom || dateFrom == "" || !dateTo || dateTo == "") {
    //         return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.').ariaLabel('Cảnh báo').ok('Đóng'));
    //     }

    //     if (type == 'excel')
    //         $scope.Search(null, 1, 'excel');
    //     else if (type == 'pdf')
    //         $scope.Search(null, 1, 'pdf');
    // }

    $scope.Export = function (url, params, exportType) {
        return new Promise((resolve) => {
            params.export = exportType;
            if (Array.isArray(params.invoiceType)) {
                params.invoiceType = JSON.stringify(params.invoiceType);
            }
            let exportURL = url + "?";
            let symbol = "";
            for (let key in params) {
                exportURL += symbol + key + "=" + params[key];
                symbol = "&";
            }
            return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
        })

    }

    $scope.Clear = function () {
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
        $scope.cash_in_source = "";
    }

    $scope.Submit = function (evt) {
        evt.preventDefault();
        $scope.Search(null, 1);
    }

    function GetUser(group) {
        var params = { group : group, show_all : true };
        return $http({
            url: GET_USER,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            $scope.cashiers = data;
        })
    }

    $scope.SearchGroup = function (text) {
        var params = { name : text, showAll : true }
        return $http({
            url: SEARCH_GROUP,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            if (data && data.length !== 0) {
                GetUser(data[0]._id);
                $scope.groupSearch = data[0]._id;
                $scope.Search(null,1);
                
            }
            console.log("data ", data)
            return data;
        })
    }

    $scope.$watch('cashier',function (data) {
        if (data === "all") { 
            $scope.cashierName = "Tất cả thu ngân"; 
            return false;
        }
        if ($scope.cashiers && $scope.cashiers.length !== 0) {
            for (let i = 0; i < $scope.cashiers.length; i++) {
                let item = $scope.cashiers[i];
                if (data === item._id) {
                    $scope.cashierName = item.username;
                    return false;
                }
            }    
        }
        $scope.cashierName = "";
    })

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }

    $scope.printHtmlFile = async function (idName) {
        let printContents = document.getElementById(idName).innerHTML;
        let body = document.getElementsByTagName("BODY")[0];
        let htmlFile = await Helper.PrintHtmlPage(printContents);
        var frame1 = document.createElement("IFRAME");
        frame1.name = "frame1";
        frame1.setAttribute("style", "position:absolute;top:-1000000px");
        body.appendChild(frame1);
        
        let frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
        frameDoc.document.open();

        frameDoc.document.write('<html><head><title>DIV Contents</title>');
        frameDoc.document.write('</head><body>');

        //Append the external CSS file.
        frameDoc.document.write(htmlFile);
        frameDoc.document.close();

        $window.setTimeout(function () {
            $window.frames["frame1"].focus();
            $window.frames["frame1"].print();
            body.removeChild(frame1);
        }, 500);
        
    }

})