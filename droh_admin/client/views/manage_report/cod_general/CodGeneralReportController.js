angular.module("myApp").controller("CodGeneralReportController", function ($scope, $localStorage, $http, $window, commonService, Helper, $element, $timeout) {
    var format = "DD/MM/YYYY";
    var COD_GENERAL_REPORT = "/report/cod-general-report";
    let GET_USER = '/users';
    let SEARCH_GROUP = '/groups';
    let timeOutPromise;
    /* --------------------------------- PAGING --------------------------------- */
    // $scope.current_page = 1;
    // $scope.limits = 200;
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_user = commonService.getCurrentUserId() || {};
    $scope.isRoot = $localStorage.isRoot;
    $scope.user = {};
    $scope.format_datetime = 'dd/MM/yyyy hh:mm';
    $scope.searchText = "";
    $scope.total_cash_basic = 0;
    $scope.total_credit = 0;
    $scope.total_debit_top_up = 0;
    $scope.total_debit_withdraw = 0;
    $scope.cashier = "all";
    $scope.cashierName = "Tất cả thu ngân";
    $scope.typeWidthdraw = 'all';
    $scope.selectedGroups = [];
    $scope.typeWidthdraws = [
        // {
        //     name : "Tất cả",
        //     value : "all"
        // },
        {
            name : "Tiền mặt",
            value : "cash"
        },
        {
            name : "Visa/Master",
            value : "visa/master"
        },
        {
            name : "ATM",
            value : "atm"
        },
    ]
    $scope.source = "hong_duc";
    $scope.sources = [
        {
            name : "Tất cả",
            value : "all"
        },
        {
            name : "Dr.Khoa",
            value : "dr_khoa"
        },
        {
            name : "Hồng Đức",
            value : "hong_duc"
        }
    ]

    $scope.groups = [];
    $scope.searchTerm;
    $scope.clearSearchTerm = function() {
      $scope.searchTerm = '';
    };
    $scope.total_cash_basic_overall = 0;
    // The md-select directive eats keydown events for some quick select
    // logic. Since we have a search input here, we don't need that logic.
    $element.find('input').on('keydown', function(ev) {
        ev.stopPropagation();
    });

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
            params["cashier"] = $scope.cashier;
        }

        if (this.selectedGroups && this.selectedGroups.length > 0) {
            let searchGroups = convertGroupId(this.selectedGroups);
            params["cashier_group"] = searchGroups;
        }
        
        if ($scope.typeWidthdraw !== 'all') {
            params["type_widthdraw"] = $scope.typeWidthdraw;
        }

        if ($scope.source !== "all") {
            params["thuho_source_cod"] = $scope.source;
        }

        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limits;

        if (exportType) {
            params.export = exportType;
            params.template_name = 'CAHSIER_HONG_DUC';
            params.title = "Báo Cáo Tổng Hợp Thu Chi";
            var exportURL = COD_GENERAL_REPORT + '?'
            var symbol = ""
            for (var key in params) {
                exportURL += symbol + key + '=' + params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            return window.open(exportURL);
        }
        
        $http({ url: COD_GENERAL_REPORT, method: "GET", params: params }).then(success => {
            var data = commonService.Success(success);
            // CallPage(data.count, $scope.limits);
            // $scope.cods = data.cods || [];
            $scope.total_topup_cash = 0;
            $scope.total_withdraw_cash = 0;
            $scope.cash_basic = 0;
            $scope.total_cod_payment = 0;
            $scope.total_cod_refund = 0;
            $scope.total_cod_cash_basic = 0;
            if (data.topup_widthdraw_cashes && data.topup_widthdraw_cashes.length !== 0) {
                data.topup_widthdraw_cashes.forEach(item => {
                    item.cash_basic = item.topup_cash - item.withdraw_cash;
                    $scope.total_topup_cash += item.topup_cash;
                    $scope.total_withdraw_cash += item.withdraw_cash;
                    $scope.cash_basic += item.cash_basic;
                });
            }
            if (data.cods && data.cods.length !== 0) {
                data.cods.forEach(item => {
                    item.cod_cash_basic = item.total_credit - item.total_refund;
                    $scope.total_cod_payment += item.total_credit;
                    $scope.total_cod_refund += item.total_refund;
                    $scope.total_cod_cash_basic += item.cod_cash_basic;
                });
            }
            $scope.total_cash_basic_overall = $scope.cash_basic - $scope.total_cod_cash_basic;
            $scope.topup_widthdraw_cashes = data.topup_widthdraw_cashes || [];
            $scope.cods = data.cods || [];
            
            // let total_credit = 0;
            // let total_debit_top_up = 0;
            // let total_debit_withdraw = 0;

            // let total_cash_basic_top_up = 0;
            // let total_cash_basic_withdraw = 0;
            // let total_cash_basic_general = 0;
            // let total_cash_basic = 0;
            // if (data.list && data.list.length !== 0) {
            //     for (let i = 0; i < data.list.length; i++) {
            //         let item = data.list[i];
            //         total_credit += item.total_credit;
            //         total_debit_top_up += item.total_debit_top_up;
            //         total_debit_withdraw += item.total_debit_withdraw;

            //         item.total_cash_basic_top_up = item.total_credit - item.total_debit_top_up;
            //         item.total_cash_basic_debit_withdraw = item.total_credit - item.total_debit_withdraw;
            //         item.total_cash_basic_general = (item.total_credit - item.total_debit_top_up) - item.total_debit_withdraw;

            //         total_cash_basic_top_up += (item.total_credit - item.total_debit_top_up);
            //         total_cash_basic_withdraw += (item.total_credit - item.total_debit_withdraw);
            //         total_cash_basic_general += ((item.total_credit - item.total_debit_top_up) - item.total_debit_withdraw);
            //     }
            //     total_cash_basic = total_cash_basic_top_up + total_cash_basic_general;
            // }
            // $scope.total_credit = total_credit;
            // $scope.total_debit_top_up = total_debit_top_up;
            // $scope.total_debit_withdraw = total_debit_withdraw;
            // $scope.total_cash_basic_top_up = total_cash_basic_top_up;
            // $scope.total_cash_basic_withdraw = total_cash_basic_withdraw;
            // $scope.total_cash_basic_general = total_cash_basic_general;
            // $scope.total_cash_basic = total_cash_basic;
        })
    }

    $scope.init = function () {
        $http({
            url: `${GET_USER}/${this.current_user}`,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            if (data && data.length !== 0) {
                this.user = data[0];
            }
        })

        $scope.SearchGroup();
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

    function GetUser(groups) {
        if (!groups || (groups && groups.length === 0)) {
            $scope.cashiers = [];
            return false;
        }
        let searchGroups = convertGroupId(groups);
        
        var params = { groups : searchGroups, show_all : true };
        return $http({
            url: GET_USER,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            if (data && data.length !== 0) {
                $scope.cashiers = data;    
            }
        })
    }

    $scope.SearchGroup = function () {
        var params = { showAll : true }
        $scope.groups = [];
        return $http({ url: SEARCH_GROUP, params: params, method: "GET" }).then(success => {
            var data = commonService.Success(success);
            if (data && data.length !== 0) {
                $scope.groups = data;
                data.forEach(item => {
                    if (this.user && this.user.group) {
                        if (item._id === this.user.group._id) {
                            this.selectedGroups.push(item);
                        }
                    }
                });
                // this.searchText = this.searchText.substr(0, this.searchText.length - 2);
                $scope.Search(null,1);
            }
            return data;
        })
    }
    
    $scope.$watch('selectedGroups',function (value) {
        $scope.searchText = "";
        if(value && value.length !== 0) {
            value.forEach(item => {
                $scope.searchText += item.name + ", ";
            });
        }
        $scope.searchText = $scope.searchText.substr(0, $scope.searchText.length - 2);
        $timeout.cancel(timeOutPromise);
        timeoutPromise = $timeout(function(){
            GetUser(value);
        },2500);
    });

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

        frameDoc.document.write('<html><head>');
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

    function convertGroupId(groups) {
        let groupSearch = [];
        if (groups && groups.length !== 0) {
            groups.forEach(item => {
                if (item._id) {
                    groupSearch.push(item._id);    
                }
            });
        }
        return groupSearch;
    }

})