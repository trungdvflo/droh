angular.module("myApp").controller("HomebaseListController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var LIST_HOMEBASE = "/takeblood/homebase";
    $scope.list = [];
    
    $scope.init = function(){
        $scope.GetList();
    }

    $scope.GetList = function(params){
        $http({
            url : LIST_HOMEBASE,
            method : 'GET',
            params : {}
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
        $location.path("/homebase-edit/"+ item._id);
    }
})
