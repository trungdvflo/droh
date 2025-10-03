let INVOICE_TOTAL = 'report/cashier-report';
let INVOICE_DETAIL = 'report/cashier-detail';
let INVOICE_EXPORT_EXCEL = 'report/cashier-export-excel';
let SEARCH_GROUP = '/groups';
let GET_USER = '/users';
angular.module("myApp").controller("CashierReportController", function ($scope, $localStorage, $http, $mdDialog, $window, commonService, Helper) {
    $scope.data = [
        {
            cashier: 'cashier01',
            topup: {
                cash: 10000,
                atm: 10000,
                visa: 10000
            },
            withdraw: {
                cash: 10000,
                atm: 10000,
                visa: 10000
            },
            total: {
                cash: 10000,
                atm: 10000,
                visa: 10000
            }
        }
    ]


    $scope.dataDetail = {
        cashier: 'cashier01',
        topup: [
            {
                code: 'INV0012301',
                total: 10000,
                user: {
                    username: '0904531347'
                },
                type: 'atm'
            }
        ],
        withdraw: [
            {
                code: 'INV0012301',
                total: 10000,
                user: {
                    username: '0904531347'
                },
                type: 'atm'
            }
        ]
    }

    $scope.cashiers = [
        {
            _id : 'all',
            username : 'Tất cả'
        }
    ]


    $scope.init = function () {
        $scope.dateFrom = $scope.dateTo = moment().format('DD/MM/YYYY');
        $scope.cashier = 'all';
        if ($localStorage.userInfo){
            $scope.cashiers.push({
                _id : $localStorage.userInfo._id,
                username :  $localStorage.userInfo.username
            })

            $scope.cashier = $localStorage.userInfo._id;
            $scope.groupSearch = $localStorage.userInfo.group;
            GetUser($scope.groupSearch._id);
        }

        if ($scope.cashier == 'all') $scope.cashier_username = 'Tất cả'
        SearchReport();
    }

    $scope.Submit = function () {
        SearchReport();
    }


    $scope.SearchGroup = function (text) {
     
        var params = { name: text, showAll: true }
        return $http({
            url: SEARCH_GROUP,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            if (data && data.length > 0) {
                $scope.groupSearch = data[0];
                GetUser(data[0]._id);
            }
            console.log("data ", data)
            return data;
        })
    }

    $scope.SelectedCashChange = function () {
        GetUser($scope.groupSearch._id);
    }

    $scope.Detail = function (cashier, isExpand) {
        $scope.isExpand = isExpand;
        if ($scope.isExpand)
            SearchByCashier(cashier);
    }

    $scope.GetTopUpType = function (type) {
        return GetTopUpType(type)
    }

    $scope.GetWithdrawType = function (type) {
        return GetWithdrawType(type)
    }

    $scope.ExportExcel = function () {
        SearchReport('excel')
    }


    function GetUser(group) {
        $scope.cashier = 'all'
        $scope.cashiers = [
            {
                _id : 'all',
                username : 'Tất cả'
            }
        ]
        var params = { group: group, show_all: true };
        return $http({
            url: GET_USER,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            $scope.cashiers = $scope.cashiers.concat(data);
        })
    }

    function SearchReport(exportType) {
        $scope.currentDate = new Date();
        let exportFile = exportType || 'none';
        $scope.currentDate = new Date();
        $scope.isExpand = false;
        let params = {};
        if ($scope.groupSearch) {
            params.group = $scope.groupSearch._id
        }


        if ($scope.cashier && $scope.cashier != 'all') {
            params.creator = $scope.cashier
        }
        $scope.total = {
            topup: {
                cash: 0,
                atm: 0,
                visa: 0
            },
            withdraw: {
                cash: 0,
                atm: 0,
                visa: 0,
            },
            total: {
                cash: 0,
                atm: 0,
                visa: 0,
            }
        }
        if ($scope.dateFrom) {
            params.from = $scope.dateFrom
        }

        if ($scope.dateTo) {
            params.to = $scope.dateTo
        }

        if (exportFile == 'excel') {
            params.excel = true;
            var exportURL = INVOICE_EXPORT_EXCEL + '?'
            var symbol = ""
            for (var key in params) {
                exportURL += symbol + key + '=' + params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token=' + $localStorage.token;
            window.open(exportURL)
            return
        }

        if (exportFile != 'excel')
            $http({
                url: INVOICE_TOTAL,
                params: params
            }).then(suc => {
                console.log(suc)

                if (!suc.data || !suc.data.result || suc.data.result == 'false') {
                    if (suc.data.error) {
                        return alert(`suc.data.error.message`)
                    }

                    return alert(`Không tìm thấy thông tin.`)
                }

                if (suc.data && suc.data.one_health_msg) {
                    $scope.data = suc.data.one_health_msg

                    $scope.data.forEach(e => {
                        if (e.topup) {
                            if (e.topup.cash) {
                                $scope.total.topup.cash += e.topup.cash
                            }

                            if (e.topup.atm) {
                                $scope.total.topup.atm += e.topup.atm
                            }

                            if (e.topup.visa) {
                                $scope.total.topup.visa += e.topup.visa
                            }
                        }

                        if (e.withdraw) {
                            if (e.withdraw.cash) {
                                $scope.total.withdraw.cash += e.withdraw.cash
                            }

                            if (e.withdraw.atm) {
                                $scope.total.withdraw.atm += e.withdraw.atm
                            }

                            if (e.withdraw.visa) {
                                $scope.total.withdraw.visa += e.withdraw.visa
                            }
                        }

                        if (e.total) {
                            if (e.total.cash) {
                                $scope.total.total.cash += e.total.cash
                            }

                            if (e.total.atm) {
                                $scope.total.total.atm += e.total.atm
                            }

                            if (e.total.visa) {
                                $scope.total.total.visa += e.total.visa
                            }
                        }
                    })
                }
            })



        if ($scope.cashier != 'all') {
            let cashier = $scope.cashiers.find(i => i._id.toString() == $scope.cashier)
            $scope.cashier_username = cashier.username;
        }
    }

    $scope.printHtmlFile = async function (idName) {
        let printContents = document.getElementById(idName).innerHTML;
        let body = document.getElementsByTagName("BODY")[0];
        Helper.PrintHtmlPage(printContents).then(htmlFile => {
            // var printContents = document.getElementById(divName).innerHTML;
            //   var popupWin = window.open('', '_blank', 'width=300,height=300');
            //   popupWin.document.open();
            //   popupWin.document.write('<html><head><link rel="stylesheet" type="text/css" href="style.css" /></head><body onload="window.print()">' + printContents + '</body></html>');
            //   popupWin.document.close();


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

            // $window.setTimeout(function () {
            //     $window.frames["frame1"].focus();
            //     $window.frames["frame1"].print();
            //     body.removeChild(frame1);
            // }, 500);
        });


    }

    function SearchByCashier(cashier) {
        let params = { creator_username: cashier.cashier };
        if ($scope.dateFrom) {
            params.from = $scope.dateFrom
        }

        if ($scope.dateTo) {
            params.to = $scope.dateTo
        }

        $http({
            url: INVOICE_DETAIL,
            params: params
        }).then(suc => {
            if (suc.data && suc.data.one_health_msg) {
                $scope.dataDetail = suc.data.one_health_msg
                $scope.dataDetail.cashier = cashier.cashier;
            }
        })
    }

    function GetTopUpType(type) {
        switch (type.toUpperCase()) {
            case 'CASH':
                return 'Tiền mặt';
            case 'ATM':
                return 'ATM';
            case 'VISA\\MASTER':
                return 'VISA/MASTER';
        }

    }

    function GetWithdrawType(type) {
        switch (type.toUpperCase()) {
            case 'CASH':
                return 'Tiền mặt';
            case 'ATM':
                return 'ATM';
            case 'VISA\\MASTER':
                return 'VISA/MASTER';
        }
    }
})