/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("SymptomListController",function ($scope, $location, SymptomService, $mdDialog, commonService) {
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages  = []
    var options = {
        page : 1
    }

    $scope.ShowDetail = function (prescription) {
        $location.path("/paraclinical-detail/"+ prescription._id);
    }
    
    function GetListAndCount() {
        commonService.sendRequestWithPermission('symptoms.list', options, 'symptoms/search', 'POST', function (result) {
            var data = result.data.one_health_msg
            $scope.total_page =  data.pages
            var pages  = []
            for (var i = 1; i <= data.pages;i++ ){
                pages.push(i)
            }
            $scope.pages = pages
            $scope.symptoms = data.list
        })
    }
    
    function getOptions() {
        return {
            search_value : $scope.search_value
        }
    }
    
    $scope.Find = function () {
        options = getOptions()
        GetListAndCount()
    }
    
    $scope.SetPage = function (page) {
        $scope.current_page = page
        options.page = page
        GetListAndCount()
    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1) {
            $scope.current_page --
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++
            $scope.SetPage($scope.current_page)
        }
    }
    
    GetListAndCount()
    
})