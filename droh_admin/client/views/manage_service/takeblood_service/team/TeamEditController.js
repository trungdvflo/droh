angular.module("myApp").controller("TeamEditController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var TEAM_DETAIL = "/takeblood/team/:id";
    $scope.item = {};
    $scope.id = $routeParams.id;
    
    $scope.init = function(){
        $scope.GetDetail($scope.id);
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

    $scope.GetDetail = function(id){
        $http({
            url : TEAM_DETAIL.replace(":id", id),
            method : 'GET',
            params : {}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message);
            //Result
            $scope.team = data;
        })
    }
    
    $scope.UpdateInfo = function (evt) {
        evt.preventDefault();
        $http({
            url : TEAM_DETAIL.replace(":id", $scope.team._id),
            method : 'PUT',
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
