angular.module("myApp").controller("ViewBADTController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService, constant) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var GET_LIST_REQUEST = "/users/list-request-badt";
    var UPDATE_VIEW_BENH_AN = "/users/benh-an-dt/:id";
    $scope.report = {
      count : 0,
      origin : 0,
      discount : 0,
      total : 0,
      cash_basic : 0
    }

    $scope.list_status = [
        {
            value: "Gửi yêu cầu",
            key: 'REQUEST'
        },
        {
            value: "Đã duyệt",
            key: 'APPROVE'
        },
        {
            value: "Đã từ chối",
            key: 'REJECT'
        },
        {
            value : "Tất cả",
            key : ""
        }
    ];

    $scope.init = function(){
        $scope.status = "REQUEST";
        $scope.Search(null,1, true);
    }
    
    $scope.Search = function(evt ,page , getReport = false){
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }
        
        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();
        if(dateFrom && dateFrom != ""){
            params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }
        if(dateTo && dateTo != ""){
            params.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }

        if($scope.status) params.status = $scope.status;

        $http({
            url : GET_LIST_REQUEST,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.list){
                $scope.list = data.list || [];
                $scope.count = data.count || 0;
                CallPage($scope.count, $scope.limit)
            }
          
        });
    }

    $scope.SearchPhone = function(){
        if(!$scope.username) return alert('Vui lòng nhập vào số điện thoại.');
        var params = {
            limit: $scope.limit,
            page: 1,
            username: $scope.username
        }

        $http({
            url : GET_LIST_REQUEST,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.list){
                $scope.list = data.list || [];
                $scope.count = data.count || 0;
                CallPage($scope.count, $scope.limit)
            }
          
        });
    }

    $scope.ChangeBenhAnView = function (item) {
        console.log("Item ", item);
        $http({
            url : UPDATE_VIEW_BENH_AN.replace(":id", item._id),
            method : 'PUT',
            data : {one_health_msg: item}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Cập nhật không thành công')

            if (!suc.data.result =='false' )
              return alert("Lỗi: " + suc.data.error.message);
            //Result
        })
    }

    $scope.confirmOption = function(item, type = "APPROVE"){
        if(!confirm("Bạn có chắc chắn muốn thay đổi!")){
            return false;
        }
        
        if(type == "APPROVE"){
            item.is_view = true;
            item.is_approved.status = "APPROVE";
        }

        if(type =="REJECT"){
            item.is_view = false;
            item.is_approved.status = "REJECT";
        }

        $scope.ChangeBenhAnView(item);
    }

    function CallPage(total, limit) {
        console.log("total ===", total);
        console.log("limit ===", limit);
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})
