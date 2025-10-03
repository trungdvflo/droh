angular.module("myApp").controller("VehicleEditController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var VEHICLE_DETAIL = "/takeblood/vehicle/:id";
    $scope.item = {};
    $scope.id = $routeParams.id;
    
    $scope.init = function(){
        $scope.GetDetail($scope.id);
    }

    $scope.listStatus = [{
            value: "Xe máy",
            key: 'BIKE'
        },
        {
            value: "Xe hơi",
            key: 'CAR'
        },
        {
            value: "Xe tải",
            key: 'TRUCK'
        }
    ]

    $scope.GetDetail = function(id){
        $http({
            url : VEHICLE_DETAIL.replace(":id", id),
            method : 'GET',
            params : {}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message);
            //Result
            $scope.vehicle = data;
        })
    }


    $scope.UpdateInfo = function (evt) {
        evt.preventDefault();
        $http({
            url : VEHICLE_DETAIL.replace(":id", $scope.vehicle._id),
            method : 'PUT',
            data : $scope.vehicle
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message);
            $location.path("/vehicle");
        })
    }

})
