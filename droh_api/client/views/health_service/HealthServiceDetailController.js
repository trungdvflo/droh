/**
 * Created by Admin on 9/24/2017.
 */
angular.module("HealthServiceApp").controller("HealthServiceDetailController",function ($scope,$http,$location,$routeParams,HealthService) {
    $scope.id = $routeParams.id;

    $scope.Init = function () {

         HealthService.GetService($scope.id,function (err,result) {
             if(err || !result.data || !result.data.result || result.data.result == "false"){
                 return;
             }

             $scope.service  = result.data.one_health_msg[0];
         })
    }
});
