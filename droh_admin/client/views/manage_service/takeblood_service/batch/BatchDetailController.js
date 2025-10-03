angular.module("myApp").controller("BatchDetailController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
	$scope.selectedTab  = 0;
	$scope.plan_id      = $routeParams.id;
	$scope.current_page = 1;
	$scope.limit        = commonService.perpage;
	$scope.format_date  = "DD/MM/YYYY";
	$scope.by_order     = {list:[], count: 0, detail: {}};
	$scope.by_vist      = [];

    var GET_LIST_ORDER_BY_PLAN = "/takeblood/plan/list-order";

    $scope.TabHandle = function(type){
    	console.log("TabHandle =============", type)
        $scope.selectedTab = type;
        switch(type){
        	case 0://case list order
        		$scope.byOrder(1);
        		break;
        	case 1://case list visit
        		break;
        }
    }

    $scope.init = function () {
    }

    $scope.byOrder = function(page){
    	var params = {
            limit: $scope.limit,
            page: page || 1,
            plan_id: $scope.plan_id
        }

        $http({
            url : GET_LIST_ORDER_BY_PLAN,
            method : 'GET',
            params : params
        }).then(suc =>{
            let data = commonService.Success(suc,true);
            console.log("data ================");
            console.log(data);

            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.count){
                $scope.by_order = data;
                CallPage(data.count, $scope.limit)
            }
          
        })
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})
