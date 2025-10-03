var GET_EVENT = "/oh_foundation/events";
var EVENT_DETAIL = "/oh_foundation/events/:id";
var GET_ACCOUNT = "/oh_foundation/accounts";
angular.module("myApp").controller('EventController', function ($rootScope, $scope, $cookies, aclService, $storageService, commonService, $mdDialog,$http) {
    $scope.limit = commonService.perpage;
    $scope.current_page = 1;
    $scope.format_date_time = commonService.format_date_time || 'DD/MM/YYY hh:mm';
    $scope.listStatus = [
        {
            key : "Hoạt động",
            value : "true",
        },
        {
            key : "Không hoạt động",
            value : "false"
        }
    ]
    $scope.list = [
        {
            _id: 1,
            name: 'Su kien 1',
            acive: true,
            account: {
                name: "Account 1"
            },
            created_time: new Date()
        },
        {
            _id: 2,
            name: 'Su kien 2',
            acive: false,
            account: {
                name: "Account 1"
            },
            created_time: new Date()
        }
    ]
    $scope.btnAdd = {
        text: "Tạo mới",
        click: function () {
            $mdDialog.show({
                templateUrl: 'client/views/foundation/event/popup_event.html',
                locals : {},
                controller: function (scope, locals) {
                    scope.listAcct = []
                    scope.event = {}
                    scope.init = function(){
                        //Load Acct
                        $http({
                            url : GET_ACCOUNT,
                            method : 'GET',
                            params : {
                                limit : 100
                            }
                        }).then(success=>{
                            var data = commonService.Success(success,true);
                            if(data){
                                scope.listAcct = data.list;
                                scope.account = scope.listAcct.length > 0 ? scope.listAcct[0]._id : null;
                            }
                        })
                    }

                    scope.save = function(){
                        if (!scope.eventForm.$valid || !scope.account){
                            return scope.errorHandle = {
                                type : 'error',
                                message : 'Thông tin chưa đủ vui lòng kiểm tra lại'
                            }
                        } 

                        var data ={
                            one_health_msg : {
                                name : scope.event.name,
                                active : scope.event.active ?  scope.event.active : false,
                                account : scope.account
                            }
                        }


                        $http({
                            url : GET_EVENT,
                            method : 'POST',
                            data : data,
                            json : true
                        }).then(suc =>{
                            var data = commonService.Success(suc,true);
                            if(data.data.result != 'true'){
                                return scope.errorHandle={
                                    type : 'error',
                                    message : 'Có lỗi xảy ra vui lòng kiểm tra lại'
                                }
                            }

                            if(data){
                                scope.close();
                            }
                        })
                    }

                    
                    scope.close = function () {
                        $mdDialog.hide();
                    }
                }

            }).finally(function () {
                $scope.init();
            })
        }
    }

    $scope.init = function () {
        $scope.data = {
            list: $scope.list,
            count: 50
        }

        $scope.Search(null, 1)
    }

    $scope.Search = function (evt, page) {
        var params = {
            limit: $scope.limit,
            page: page || 1,
            show_account : true
        }

        if ($scope.status) {
            params.active = $scope.status;
            //alert($scope.status);
        }

        
        if ($scope.from){
            params.from = new Date($scope.from).toISOString();
        }
           
        if ($scope.to)
            params.to = new Date($scope.to).toISOString();

        $http({
            url: GET_EVENT,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success,true)
            if (data) {
                $scope.list = data.list;
                CallPage(data.count, $scope.limit)
            }

        })

        $scope.list = $scope.data.list;
        CallPage($scope.data.count, $scope.limit)
    }

    $scope.edit = function (item) {
        $mdDialog.show({
            templateUrl: 'client/views/foundation/event/popup_event.html',
            locals: {
                item : item
            },
            controller: function (scope, locals) {
                scope.id = locals.item._id;
                scope.item = locals.item;
                scope.prevenEditAcct = true;
                scope.listAcct = [
                    scope.item.account
                ]
                scope.account = scope.item.account._id

                scope.init = function(){
                    scope.event = {
                        name : scope.item.name,
                        active : scope.item.active
                    }
                }

                scope.save = function(){
                    if (!scope.eventForm.$valid){
                        return scope.errorHandle = {
                            type : 'error',
                            message : 'Vui lòng kiểm tra lại dữ liệu.'
                        }
                    }

                    var data = {
                        one_health_msg : {
                            name : scope.event.name,
                            active : scope.event.active
                        }
                    }


                    $http({
                        url : EVENT_DETAIL.replace(':id',scope.item._id),
                        method : 'PUT',
                        data : data
                    }).then(suc=>{
                        var data = commonService(suc,true);
                        if(suc.data.result == "false"){
                            return scope.errorHandle = {
                                type : 'error',
                                message : 'Đã có lỗi xảy ra.'
                            }
                        }

                        if(data){
                            return scope.errorHandle = {
                                type : 'success',
                                message : 'Cập nhật thành công'
                            }
                        }
                    })
                }

                scope.close = function () {
                    $mdDialog.hide();
                }

            }
        }).finally(function () {
            $scope.init();
        })
    }

    $scope.delete = function (item) {
        var confirm = $mdDialog.confirm()
            .title(`Xác nhận`)
            .textContent(`Bạn có chắc mún xóa sự kiện ' ${item.name}' ?`)
            .targetEvent(event)
            .ok('Yes')
            .cancel('No');

        $mdDialog.show(confirm).then(function () {
            $http({
                url: EVENT_DETAIL.replace(":id", item._id),
                method: 'DELETE'
            }).then(function (success) {
                data = commonService.Success(success);
                if (data) {
                    // Success here
                    $scope.Search(null,1);
                }
            })
        }, function () {
            // No thing
        });
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})