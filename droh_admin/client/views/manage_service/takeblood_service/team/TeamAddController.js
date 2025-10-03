angular.module("myApp").controller("TeamAddController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var TEAM_ADD = "/takeblood/team";
    
    $scope.init = function(){
        $scope.team = {
            status: "ACTIVE"
        }
    }

    $scope.listStatus = [{
            value: "Hoạt động",
            key: 'ACTIVE'
        },
        {
            value: "Ẩn",
            key: 'DEACTIVE'
        },
        {
            value: "Xoá",
            key: 'DELETE'
        }
    ]

    $scope.AddTeam = function(evt){
        evt.preventDefault();
        console.log($scope.team);
        $http({
            url : TEAM_ADD,
            method : 'POST',
            data : $scope.team
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message);

            $location.path("/team");
        })
    }

    $scope.Edit = function (item) {
        
    }
})
