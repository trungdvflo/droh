var LIST_OPT = "/verify"
angular.module("myApp").controller("OTPController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService) {
    $scope.title = "hello";
    $scope.list = [];
    $scope.limit = 100;
    // $scope.list = [
    //     {
    //         phone : "0904531347",
    //         pin_code : "13771"
    //     },
    //     {
    //         phone :"0903531348",
    //         pin_code : "12357"
    //     },
    //     {
    //         phone :"0902531349",
    //         pin_code : "12357"
    //     }
    // ]

    $scope.init = function(){
        var params = {
            limit : $scope.limit
        }
        if($scope.phoneSearch && $scope.phoneSearch.trim() != "")
            params.search = $scope.phoneSearch;
        $http({
            url : LIST_OPT,
            method : 'GET',
            params : params
        }).then(success=>{
            var data = commonService.Success(success);
            if(data){
                $scope.list = data;
            }
        })
    }

    $scope.phoneChange = function(){
        //alert($scope.phoneSearch)
        if($scope.phoneSearch.trim() != "")
            $scope.init()
    }
})  