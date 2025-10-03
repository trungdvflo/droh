var LIST_HIS = "/oh_foundation/histories";
var LIST_EVENT = "/oh_foundation/events";
angular.module("myApp").controller('FoundationHisController', function ($rootScope, $scope, $cookies, aclService, $storageService, commonService, $mdDialog, $http) {
    $scope.limit = commonService.perpage;
    $scope.report = {
        droh_point: 0,
        droh_credit: 0,
        vnd: 0,
        count: 0
    }
    $scope.listCurrency = [
        {
            key: "Tất cả",
            value: 0
        },
        {
            key: "DrOH point",
            value: "droh_point",
        },
        {
            key: "DrOH credit",
            value: "droh_credit"
        },
        {
            key: "Tiền",
            value: "vnd"
        }
    ]
    $scope.searchCurrency = 0;
    $scope.currencyType = "";
    $scope.current_page = 1;
    $scope.format_date_time = commonService.format_date_time;
    $scope.listStatus = [
        {
            key: "Thành công",
            value: 'success'
        },
        {
            key: 'Thất bại',
            value: 'fail'
        },
        {
            key: 'Chờ xử lý',
            value: 'draft'
        }
    ]
    $scope.list = [
        {
            _id: 1,
            info: {
                name: 'Minh Phú'
            },
            status: 'success',
            created_time: new Date(),
            currency: 'droh_credit',
            amount: 100
        },
        {
            _id: 1,
            info: {
                name: 'Minh Phú'
            },
            status: 'fail',
            created_time: new Date(),
            currency: 'droh_point',
            amount: 101
        },
        {
            _id: 1,
            info: {
                name: 'Minh Phú'
            },
            status: 'draft',
            created_time: new Date(),
            currency: 'vnd',
            amount: 101
        }
    ]

    $scope.init = function () {
        $scope.Search(null, 1)
    }

    $scope.Search = function (evt, page) {
        var params = {
            limit: $scope.limit,
            detail_event: true,
            page: page || 1,
            show_account: true,
            report: true,
            report: true
        }

        if ($scope.status) {
            params.status = $scope.status;
            //alert($scope.status);
        }

        if ($scope.selectedEvent)
            params.event = $scope.selectedEvent._id;

        if ($scope.searchPhone && $scope.searchPhone.trim() !="")
            params.phone = $scope.searchPhone;
        
        if ($scope.searchCurrency && $scope.searchCurrency != "") {
            params.currency = $scope.searchCurrency;
        }


        if ($scope.from) {
            params.from = new Date($scope.from).toISOString();
        }

        if ($scope.to)
            params.to = new Date($scope.to).toISOString();

        $http({
            url: LIST_HIS,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success, true)
            if (data) {
                $scope.list = data.list;
                if (data.report)
                    $scope.report = data.report;
                else
                    $scope.report = {
                        droh_point: 0,
                        droh_credit: 0,
                        vnd: 0,
                        count: 0
                    }
                $scope = commonService.callPage(data.count, $scope.limit, $scope)
            }

        })
    }

    $scope.currencyTypes = function (type) {
        $scope.currencyType = type
        $scope.Search(null, 1)
    }

    $scope.searchEvents = function (text) {
        return $http({
            url: LIST_EVENT,
            method: "GET",
            params: {
                search: text,
                limit: 40
            }
        }).then(suc => {
            var data = commonService.Success(suc, true);
            return data.list;
        })
    }

    $scope.tableFilter = function (bindData, type) {
        //console.error(value,type)
        if (type)
            switch (type) {
                case 'phone':
                    $scope.searchPhone = bindData;
                    break;
                case 'currency':
                    $scope.searchCurrency = bindData;
                    break;
                case 'event':
                    $scope.selectedEvent = bindData;
                    break;
            }

        $scope.time = new Date().getTime();
        setTimeout(function () {
            var currentTime = (new Date).getTime();
            //console.error( currentTime - $scope.time)
            if ($scope.time && currentTime - $scope.time > 500)
                $scope.Search(null, 1)
        }, 800)
    }


})