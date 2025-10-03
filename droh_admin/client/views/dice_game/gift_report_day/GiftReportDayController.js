
let REPORT_GIFT  = "/dice-game/gift/day-report"
angular.module("myApp").controller("GiftReportDayController", function ($scope, $timeout, $document, $http, $window, $mdDialog, DrugstoreService, commonService, ProvinceService, DistrictService, $storageService) {
    $scope.data = [
    ]

    $scope.init = function(){
        $http({
            url : REPORT_GIFT,
            method : 'GET'
        }).then(suc =>{
            if (!suc)
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Tải dữ liệu không thành công.'
                }

            if (suc.data.result == "false")
                return $scope.errorHandle = {
                    type: 'error',
                    message: suc.data.error.message
                }

            
               $scope.data = suc.data.one_health_msg;
        })
    }

    $scope.showSeach = function(item){
        var searchDate = $scope.seach_date || '';

        var show = false;

        if (searchDate == '')
            show = true;

        if (searchDate != '') {
            show = false
            if (item.date.toUpperCase().indexOf(searchDate.toUpperCase()) > -1)
                show = true
        }

        return show;
    }
})