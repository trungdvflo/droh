var GET_PATIENT_INFO_UNG_BUOU = '/profiles/get-patient-info';
angular.module("myApp").controller("SearchPatientUngBuouController", 
	function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService,$localStorage,$storageService) {
	$scope.root = $localStorage.isRoot;
	$scope.patient_code = "";
	$scope.ungbuou_info = false;
	$scope.profile = false;

	$scope.relation = [
	    {
	        key: 'Chọn mối quan hệ',
	        value: ''
	    },
	    {
	        key: "Chủ tài khoản",
	        value: 'owner'
	    },
	    {
	        key: "Chồng",
	        value: 'husband'
	    },
	    {
	        key: "Vợ",
	        value: 'wife',
	    },
	    {
	        key: "Mẹ",
	        value: "mother"
	    },
	    {
	        key: "Ba",
	        value: "father"
	    },
	    {
	        key: "Con trai",
	        value: "son"
	    },
	    {
	        key: "Con gái",
	        value: "daughter"
	    },
	    {
	        key: "Chị gái",
	        value: "sister"
	    },
	    {
	        key: "Em gái",
	        value: "younger_sister"
	    },
	    {
	        key: "Anh trai",
	        value: "brother"
	    },
	    {
	        key: "Em trai",
	        value: "younger_brother"
	    },
	    {
	        key: "Ông bà ngoại",
	        value: 'grandmother'
	    },
	    {
	        key: "Ông bà nội",
	        value: "grandfather"
	    },
	    {
	        key: "Chú",
	        value: "uncle"
	    },
	    {
	        key: "Cô",
	        value: "aunt"
	    }
    ];

	$scope.init  = function () {
	}

	$scope.Search = function(){
		$scope.ungbuou_info = false;
		$scope.profile = false;

		if (!$scope.patient_code || $scope.patient_code == "")
            return $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Bạn phải nhập mã bệnh nhân!')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));

        var req = {
        	patient_code: $scope.patient_code,
        	source: "ung_buou"
        }

        return $http({
            url: GET_PATIENT_INFO_UNG_BUOU,
            params: req,
            method: "GET"
        }).then(success => {
            //var data = commonService.Success(success);
            var data = success.data
            if(data.result == "false" || data.result == false){
            	alert(data.error.message);
            	return false;
            }else{
            	$scope.ungbuou_info = data.one_health_msg.ungbuou_profile;
            	$scope.profile = data.one_health_msg.profile;
            }
        })

	}

});