angular.module("myApp").controller("SearchHisProfilesController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "YYYY/MM/DD";

    $scope.listSex = [
        {key: "female", value: "Nữ"},
        {key: "male", value: "Nam"}
    ]

    $scope.init = function(){
    }
    
    $scope.Search = function(){
        var data = {
            "name":"",
            "date_of_birth":"",
            "gender":"",
            "phone_number":"",
            "bhyt_number":"",
            "cmnd":"",
            "patient_code":""
        }

        var dateOfBirth = angular.element("#dateOfBirth").val() ? angular.element("#dateOfBirth").val() : "";
        if (dateOfBirth && dateOfBirth != "")
            data.date_of_birth = new Date(moment(dateOfBirth)).toISOString();

        if ($scope.gender && $scope.gender != "")
            data.gender = $scope.gender;

        if ($scope.name && $scope.name != "")
            data.name = $scope.name;

        if ($scope.phone_number && $scope.phone_number != "")
            data.phone_number = $scope.phone_number;

        if ($scope.cmnd && $scope.cmnd != "")
            data.cmnd = $scope.cmnd;
        
        if ($scope.patient_code && $scope.patient_code != "")
            data.patient_code = $scope.patient_code;

        $http({
            url : '/profiles/search-his',
            method : 'POST',
            data : data
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data){
                $scope.list = data || [];
            }
          
        });

    }

     $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else
            $scope.selectedIndex = index;
    }

})
