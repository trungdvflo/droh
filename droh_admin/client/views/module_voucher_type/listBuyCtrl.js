


angular.module("myApp").controller("ListBuyVoucherCtrl", function ($filter, $localStorage, $scope, $http, $location, commonService, $routeParams, PromotionCodeService, $cookies, $mdDialog) {



    var PREFIX = commonService.PREFIX_SERVER_URL;
    var LIST_EXCHANGE = PREFIX + '/api/exchange/voucher/user_list/';
    var API_DETAIL = PREFIX + '/api/voucher/'

    //init
    $scope.init = function () {

        $scope.voucherId = $routeParams.id;
        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20, skip: 0, sort: { created_time: -1 }
        };
        $scope.current_page = 1
        getList($scope.headers, $scope.voucherId)

    };

    $scope.showDateUse = function (dates) {
        var time = null;

        console.log('typeof', typeof dates)

        for (var element in dates) {
            if (dates[element] && dates[element].type == 'use code')
                time = dates[element].time
        };

        if (time)
            return moment(time).format('DD-MM-YYYY HH:mm')
        else return ''
    }


    $scope.SetPage = function (page) {
        $scope.current_page = page;
        getList($scope.headers, $scope.voucherId, page);
    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {

        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    }


    function getList(headers, voucherId, page) {

        $http({
            method: 'GET',
            url: API_DETAIL + voucherId,
            headers: headers
        }).then(function (success) {
            console.log('suc', success)
            if (success.data) {
                console.log(success.data);
                $scope.promotion = success.data.one_health_msg;

            }

        }, function (err) {
            console.log('err', err)

        });
        
        if (page)
            headers['page'] = page

        $http({
            method: 'GET',
            url: LIST_EXCHANGE + voucherId,
            headers: headers
        }).then(function (success) {
            console.log('???', success)
            if (success.data) {
                $scope.data = [];
                $scope.pages = [];
                $scope.data = success.data.one_health_msg.data;
                var page = Math.ceil(success.data.one_health_msg.totals / 20);
                var i = 1
                while (i <= page) {
                    $scope.pages.push(i);
                    i++
                };
                $scope.total_page = $scope.pages.length


            }

        }, function (err) {
            console.log('err', err)

        });
    }
})