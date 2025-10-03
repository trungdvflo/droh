angular.module("myApp").controller("TakeBloodSettingController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var GET_SETTING = "/takeblood/setting";
    $scope.setting = {
        client_id: "",
        list_homebase:[],
        list_team:[],
        list_vehicle:[],
        default_homebase: "",
        default_team: "",
        default_vehicle: ""
    };
    
    $scope.init = function(){
        $scope.GetSetting();
    }

    $scope.GetSetting = function(params){
        $http({
            url : GET_SETTING,
            method : 'GET',
            params : {}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)
            //Result
            $scope.setting = data;
        })
    }
})
