angular.module("myApp").controller("VehicleAddController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var VEHICLE_ADD = "/takeblood/vehicle";

    $scope.init = function(){
        $scope.vehicle = {vehicle_type: 'BIKE'};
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

    $scope.AddVehicle = function(evt){
        evt.preventDefault();
        console.log($scope.vehicle);
        $http({
            url : VEHICLE_ADD,
            method : 'POST',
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
