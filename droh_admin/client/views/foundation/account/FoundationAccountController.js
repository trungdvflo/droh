var LIST_ACCT = "/oh_foundation/accounts"
angular.module("myApp").controller('FoundationAccountController', function ($rootScope, $scope, $cookies, aclService, $storageService, commonService, $mdDialog,$http) {
    $scope.limit = commonService.perpage;
    $scope.current_page = 1;
    $scope.currency = {
        symbol : '',
        fractionSize : 0
    }
    $scope.format_date_time = commonService.format_date_time;
  
    $scope.list = [
        {
            _id : 1 , 
            name : "Quỹ DROH",
            balance : 0,
            droh_credit : 10000,
            droh_point : 10,
            active : true,
            created_time : new Date()
        }
    ]
    $scope.init = function(){
        $scope.Search(1,null)
    }

    $scope.Search = function(evt,page){
        var params = {
            limit: $scope.limit,
            page: page || 1,
            report: true,
        }

        if ($scope.status) {
            params.status = $scope.status;
            //alert($scope.status);
        }

        if ($scope.from) {
            params.from = new Date($scope.from).toISOString();
        }

        if ($scope.to)
            params.to = new Date($scope.to).toISOString();

        $http({
            url: LIST_ACCT,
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
                        balance: 0,
                    }
                $scope = commonService.callPage(data.count, $scope.limit, $scope)
            }

        })
    }
})