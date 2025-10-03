
angular.module("myApp").controller("HisSearchInfoPatientController", 
	function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService,$localStorage,$storageService) {
	let GET_PATIENT_INFO_HONG_DUC = '/his/patient_info/:patient_code';
	let GET_BY_PHONE = '/users/phones/:phone'
	$scope.root = $localStorage.isRoot;
	$scope.patient_code = "";
	$scope.ungbuou_info = false;
	$scope.profile = false;
	$scope.profiles = [];
	$scope.init  = function () {
	}

	$scope.Search = function(){
		if ($scope.patient_code && $scope.patient_code.trim()) {
			let url = GET_PATIENT_INFO_HONG_DUC.replace(':patient_code', $scope.patient_code); 
			$http({
				url: url,
				method : 'GET'
			}).then(res => {
				if (res) {
					if (res) {
						let data = commonService.Success(res, true);
						if (data.profiles && data.profiles.length !== 0) {
							$scope.profiles = data.profiles;
							$scope.patient_info = data.profiles[0];
						}else{
							$scope.patient_info = data.patient_info;
						}
						$scope.out_patient = data.out_patient;
						$scope.in_patient = data.in_patient;
					}
				}
			}).catch(msg => {
				$mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(msg).ariaLabel('Cảnh báo').ok('Đóng'))
            });
		}
	}
	
	function GetPatientInfo(code) {
		
	}
});