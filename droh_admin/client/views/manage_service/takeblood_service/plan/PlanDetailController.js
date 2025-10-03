angular.module("myApp").controller("PlanDetailController", function (
        $scope,
        $timeout, 
        $sessionStorage,
        $localStorage, 
        $http, 
        $location, 
        $cookies, 
        $routeParams, 
        $mdDialog, 
        $storageService, 
        commonService,
        TakebloodService
    ) {
    $scope.selectedTab     = 0;
    $scope.plan_id         = $routeParams.id;
    $scope.current_page    = 1;
    $scope.limit           = commonService.perpage;
    $scope.format_date     = "DD/MM/YYYY";
    $scope.by_order        = {list:[], count: 0, detail: {}};
    $scope.by_unplan_order = [];
    $scope.by_vist         = [];
    $scope.re_plans        = [];
    $scope.unassignedTasks = [];
    $scope.check_all       = false;

    var GET_LIST_ORDER_BY_PLAN = "/takeblood/plan/list-order";
    var GET_LIST_ORDER_UN_PLAN = "/takeblood/batch/list-order-unplan/:plan_id";

    $scope.TabHandle = function(type){
        $scope.selectedTab = type;
        switch(type){
        	case 0://case list order
        		$scope.byOrderPlaned(1);
        		break;
            case 1://case list order
                $scope.byOrdersUnPlan();
                break;
        	case 2://case list visit
        		break;
        }
    }

    $scope.init = function () {
        $scope.byOrderPlaned(1);
    }

    $scope.Search = function(evt ,page){
        $scope.byOrderPlaned(page);
    }

    $scope.byOrderPlaned = function(page){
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
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.count){
                $scope.by_order = data;
                $scope.plan_meta = $scope.by_order.plan.locus_meta;
                $scope.unassignedTasks = $scope.plan_meta.unassignedTasks;
                CallPage(data.count, $scope.limit)
            }
          
        })
    }

    $scope.byOrdersUnPlan = function(){
        $http({
            url :  GET_LIST_ORDER_UN_PLAN.replace(":plan_id", $scope.plan_id),
            method : 'GET'
        }).then(suc =>{
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data){
                $scope.by_unplan_order = data;
            }
          
        })
    }

    $scope.onUnPlanCheckAll = function(){
        $scope.check_all = !$scope.check_all;
        $scope.re_plans = [];
        if($scope.check_all){
            for (var i = 0; i < $scope.by_unplan_order.length; i++) {
                if($scope.by_unplan_order[i].order_status !='registed') continue;
                $scope.re_plans.push($scope.by_unplan_order[i]);
            }
        }
        console.log($scope.re_plans);
    }

    $scope.onUnPlanCheck = function(check, task){
        $scope.re_plans = $scope.re_plans.filter(item => item._id != task._id);
        if(check){
            $scope.re_plans.push(task);
        }
        console.log("new length", $scope.re_plans);
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

    $scope.ShowDetaiPopup = function (code) {
        //code = "SV62004783";
        TakebloodService.ShowOrderDetail(code);
    }

    $scope.ShowConfirmPopup = function () {
        var mdModal = $mdDialog.show({
        templateUrl: 'client/views/manage_service/takeblood_service/plan/popup_new_batch.html',
        locals: {
            tasks: $scope.re_plans
        },
        controller: function (scope, locals) {
            scope.tasks = locals.tasks;
            scope.list_shipper = [];
            scope.list_shipper_selected = [];
            scope.format_date = "DD/MM/YYYY";
            scope.date = moment().format($scope.format_date);

            var CHANGE_NEW_BATCH_NORMAL = '/takeblood/batch/change-list-normal';
            var CHANGE_NEW_BATCH_UNASSIGN = '/takeblood/batch/change-list-unassign';
            var GET_LIST_SHIPPER_AVAILABLE = "/takeblood/shipper/list-available"; 

            function Init() {
               // Detail(scope.batch);
            }

            function Detail(batch) {
                //GET LIST SHIPPER
                return $http({
                    url: GET_LIST_SHIPPER_AVAILABLE,
                    params: {},
                    method: "GET"
                }).then(success => {
                    var data = commonService.Success(success);
                    console.log("data ", data)
                    if (success.data.result == false || success.data.result == 'false') {
                        scope.errMessage = success.data.error.message || success.data.error.description;
                    }else{
                        if (data) {
                           scope.list_shipper = data; 
                        }
                    }
                })
            }

            scope.close = function () {
                $mdDialog.hide();
            }
            scope.init = function () {
                Init();
            }

             scope.ChangeNewBatch = function (){
                var list_ids = [];
                for (var i = 0; i < scope.task.length; i++) {
                    list_ids.push(scope.task[i]._id);
                }

                $http({
                    url: CHANGE_NEW_BATCH_UNASSIGN,
                    method: "POST",
                    data: {list_id: list_ids, date: scope.date}
                }).then(success => {
                    var data = commonService.Success(success,true);
                        scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                    if (success.data.result == false || success.data.result == 'false') {
                        scope.errMessage = success.data.error.message || success.data.error.description;
                    }else{
                        if (data) {
                            scope.close();
                        }
                    }
                })
            }

            scope.ChangeNewBatchForUnAssigned = function (){
                if(scope.tasks.length == 0){
                    scope.errMessage = 'Danh sách rỗng';
                    return false;
                }

                var list_ids = [];
                for (var i = 0; i < scope.tasks.length; i++) {
                    list_ids.push(scope.tasks[i]._id);
                }

                $http({
                    url: CHANGE_NEW_BATCH_NORMAL,
                    method: "POST",
                    data: {tasks: list_ids, date: scope.date}
                }).then(success => {
                    var data = commonService.Success(success,true);
                        scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                    if (success.data.result == false || success.data.result == 'false') {
                        scope.errMessage = success.data.error.message || success.data.error.description;
                    }else{
                        if (data) {
                            scope.close();
                        }
                    }
                })
            }

            scope.CreatePlan = function(batchId){
                $http({
                    url: CREATE_PLAN,
                    method: "POST",
                    data: {batch_id: batchId, total_vehicle: 10}
                }).then(success => {
                    var data = commonService.Success(success,true);
                        scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                    if (success.data.result == false || success.data.result == 'false') {
                        scope.errMessage = success.data.error.message || success.data.error.description;
                    }else{
                        if (data) {
                            scope.close();
                        }
                    }
                })
            }

            //Check all
            scope.checkAllShipper = function (evt) {
                scope.list_shipper_selected = [];
                if (evt.target.checked) {
                    scope.list_shipper.forEach(item => {
                        angular.element('#chk_' + item._id).prop('checked', true);
                        scope.list_shipper_selected.push(item._id);
                    })
                } else {
                    scope.list_shipper.forEach(item => {
                        angular.element('#chk_' + item._id).prop('checked', false);
                    })
                }
                console.log(scope.list_shipper_selected);
            } 

            //Check One 
            scope.checkOneShipper = function (evt, index) {
                scope.list_shipper_selected = [];

                var item = scope.list_shipper[index];
                scope.list_shipper[index].checked = !item.checked;

                scope.list_shipper.forEach(item => {
                    if (angular.element('#chk_' + item._id).prop('checked')) {
                        scope.list_shipper_selected.push(item._id);
                    }
                });
                console.log(scope.list_shipper_selected);
            }
        }
        }).finally(() => {
            $scope.Search(null,1, false);
        })
    }

    $scope.ShowConfirmUnassigned = function () {
        var mdModal = $mdDialog.show({
        templateUrl: 'client/views/manage_service/takeblood_service/plan/popup_new_batch_ussigned.html',
        locals: {
            unassignedTasks: $scope.unassignedTasks
        },
        controller: function (scope, locals) {
            scope.unassignedTasks = locals.unassignedTasks;
            scope.format_date = "DD/MM/YYYY";
            scope.date = moment().format(scope.format_date);

            var CHANGE_NEW_BATCH_UNASSIGN = '/takeblood/order/new-batch-unassigned';

            scope.close = function () {
                $mdDialog.hide();
            }
            scope.init = function () {
            }

            scope.ChangeNewBatchForUnAssigned = function (){
                alert("Tính năng này đã khoá"); return;
                if(scope.unassignedTasks.length == 0){
                    scope.errMessage = 'Danh sách rỗng';
                    return false;
                }

                var codes = [];
                for (var i = 0; i < scope.unassignedTasks.length; i++) {
                    codes.push(scope.unassignedTasks[i]);
                }

                var batch_date = new Date(moment(scope.date, $scope.format_date )).toISOString();

                $http({
                    url: CHANGE_NEW_BATCH_UNASSIGN,
                    method: "POST",
                    data: {list_code: codes, date: batch_date, plan_id: $scope.plan_id}
                }).then(success => {
                    var data = commonService.Success(success,true);
                        scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                    if (success.data.result == false || success.data.result == 'false') {
                        scope.errMessage = success.data.error.message || success.data.error.description;
                    }else{
                        if (data) {
                            scope.close();
                        }
                    }
                })
            }
        }
        }).finally(() => {
            $scope.Search(null,1, false);
        })
    }
})
