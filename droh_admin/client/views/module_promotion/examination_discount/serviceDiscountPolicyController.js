var LIST_EXAMINATION_DISCOUNT = "/api/examination_discount";
var DELETE_DISCOUNT_POLICY = "/api/examination_discount/:id";
angular.module("myApp").controller("ServiceDiscountPolicyController", function (commonService, $scope, $http, $location, $routeParams, $mdDialog,$ocLazyLoad, $rootScope) {
    var serverAPI = commonService.PREFIX_SERVER_URL;
    $scope.data = [];
    $scope.current_page = 1;
    $scope.limit = 25;
    $scope.pages  = []
    $scope.listStatus = [
        {
            value : false,
            key : "Không hoạt động"
        },
        {
            value : true,
            key : "Đang hoạt động"
        }
    ]
    
    
    $scope.init = function(){
        $scope.limit = commonService.perpage;
        Init();
    }

    $scope.btnAdd = {
        text : "Tạo mới",
        click : AddServicePolicy
    }

    $scope.delete = function(item,index){
        var confirmDelete = confirm("Bạn có chắc rằng muốn xóa ?");
        if (confirmDelete){
            $http({
                url : serverAPI +  DELETE_DISCOUNT_POLICY.replace(":id",item._id),
                method : 'DELETE',
            }).then(success=>{
                Init();
            })
        }
    }

    $scope.Search = Init

    $scope.openPopup = function (serviceDiscount,edit) {
        if(serviceDiscount)
            $rootScope.id = serviceDiscount._id;
        $rootScope.edit = edit;
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/module_promotion/examination_discount/serviceDiscountForm.html',
            //bindToController : true,
            fullscreen : true,
            controller: 'serviceDiscountFormController'
        })
        mdModal.finally(function () {
            Init();
        })
        
    }

    function CallPage(total,limit){
        $scope.total_page = Math.ceil(total/limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

    function Init(evt,page){
        if(page)
            $scope.current_page = page;
        commonService.checkSearchURL($scope);
      
        // TEST 
        //serverAPI = "http://localhost:3000"
        var params = {
            limit : $scope.limit,
            page : $scope.current_page 
        }
        if($scope.status){
            params.active = $scope.status;
            //alert($scope.status);
        }
        if($scope.search_value)
            params.search = $scope.search_value
        if($scope.from)
            params.from = new Date($scope.from).toISOString();
        if($scope.to)
            params.to = new Date($scope.to).toISOString();

        $http({
            url : serverAPI + LIST_EXAMINATION_DISCOUNT,
            method : "GET",
            params: params
        }).then(function success(result){
            var resObj = commonService.Success(result);
            if(resObj){
                $scope.data = resObj.list;
                CallPage(resObj.count,$scope.limit)
            }

        
        })
    }

    function CallPage(total,limit){
        $scope.total_page = Math.ceil(total/limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }
    

    function AddServicePolicy(){
        $scope.openPopup(null,true);
    }

})