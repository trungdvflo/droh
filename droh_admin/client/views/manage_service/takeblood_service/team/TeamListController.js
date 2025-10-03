angular.module("myApp").controller("TeamListController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var LIST_TEAM = "/takeblood/team";
    $scope.list = [];
    
    $scope.init = function(){
        $scope.GetList();
    }

    $scope.GetList = function(params){
        $http({
            url : LIST_TEAM,
            method : 'GET',
            params : {permission: 'manager_service.takeblood_service.team.list'}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)
            //Result
            $scope.list = data;
        })
    }

    $scope.Edit = function (item) {
        $location.path("/team-edit/"+ item._id);
    }
})
