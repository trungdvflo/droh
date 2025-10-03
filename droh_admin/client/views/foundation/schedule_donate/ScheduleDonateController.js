var LIST = "/oh_foundation/schedules_donate"
var DETAIL = "/oh_foundation/schedules_donate/:id";
var LIST_EVENT = "/oh_foundation/events";
angular.module("myApp").controller('ScheduleDonateController', function ($rootScope, $scope, $cookies, aclService, $storageService, commonService, $mdDialog, $http) {
    $scope.limit = commonService.perpage;
    $scope.searchPhone = "";
    $scope.format_date_time = commonService.format_date_time;
    $scope.current_page = 1;
    $scope.listStatus = [
        {
            key : "Hoạt động",
            value : "active"
        },
        {
            key : "Không hoạt động",
            value : "inactive"
        }
    ]
    $scope.list = [
        {
            user : { name : "Minh Phu" },
            amount : 100,
            currency : 'droh_credit',
            type : 'day',
            created_time : new Date
        },
        {
            user : { name : "Minh Phu" },
            amount : 100,
            currency : 'droh_point',
            type : 'day',
            created_time : new Date
        },
        {
            user : { name : "Minh Phu" },
            amount : 100,
            currency : 'droh_point',
            type : 'day',
            created_time : new Date
        }
    ]

    $scope.listType = [
        {
            key : "Không",
            value : 0
        },
        {
            key : "Tháng",
            value : "month"
        },
        {   
            key : "Quý",
            value : "quater"
        },
        {
            key : "Năm",
            value : "year"
        }
    ]

    $scope.searchType = 0;
    $scope.listCurrency = [
        {
            key : "Không",
            value : 0
        },
        {
            key : "DrOH Point",
            value : "droh_point"
        },
        {
            key : 'DrOH credit',
            value : 'droh_credit'
        },
        {
            kye : 'Tiền',
            value : 'vnd'
        }
    ]
    $scope.searchCurrency = 0;
    $scope.init = function(){
        $scope.Search(null,1);
    }

    $scope.btnAdd = {
        text : "Tạo mới",
        click : function(){
            $mdDialog.show({
                templateUrl : 'client/views/foundation/schedule_donate/popup_schedule_donate.html',
                locals : {},
                controller : function(scope,locals){

                    scope.listCurrency = [
                        { 
                            value : "droh_point",
                            key : "DrOH point"
                        },
                        {
                            value : "droh_credit",
                            key : "DrOH credit"
                        }
                    ]
    
                    scope.listTypes = [
                        {
                            key : "Tháng",
                            value : "month"
                        },
                        {
                            key : "Quý",
                            value : "quater"
                        },
                        {
                            key : "Năm",
                            value : "year"
                        }
                    ]
    
                    scope.init = function(){
                        scope.schedule = {
                            type : 'month',
                            active : true,
                            currency : 'droh_credit'
                        }

                        $http({
                            url : LIST_EVENT,
                            params : {
                                limit : 100
                            },
                            method : 'GET'
                        }).then(suc => {
                            var data = commonService.Success(suc);
                            if(data){
                                scope.listEvent = data.list;
                            }
                        })
                    }

                    scope.save = function(){
                        if (!scope.scheduleForm.$valid)
                            return scope.errorHandle = {
                                type : 'error',
                                message : 'Vui lòng kiểm tra lại thông tin.'
                            }

                        var createData = {
                            username : scope.schedule.user.username,
                            amount : scope.schedule.amount,
                            type : scope.schedule.type,
                            currency : scope.schedule.currency,
                            nickname : scope.schedule.nickname,
                            active : scope.schedule.active ?  scope.schedule.active : false,
                            donate_all : scope.schedule.donate_all,
                            event : scope.schedule.event
                        }

                        $http({
                            url : LIST,
                            method : 'POST',
                            data :{
                                one_health_msg : createData
                            }
                        }).then(suc => {
                            var data = commonService.Success(suc,true);
                            if (!suc.data || !suc.data.result || suc.data.result == "false")
                                return scope.errorHandle = {
                                    type : 'error',
                                    message : 'Đã có lổi xảy ra.'
                                }

                            if (data)
                                return scope.close()
                        })
                    }
                    
                    scope.close = function(){
                        $mdDialog.hide()
                    }
                }
            })
        }
    }

    $scope.Search = function(evt,page){
        var params = {
            limit: $scope.limit,
            show_user : true,
            page: page || 1,
            show_account: true,
            report: true,
            report: true
        }

        if ($scope.status) {
            params.status = $scope.status;
            //alert($scope.status);
        }

       
        if($scope.searchPhone && $scope.searchPhone.trim() !="")
            params.phone = $scope.searchPhone;

        if ($scope.searchType)
            params.type = $scope.searchType
        
        if ($scope.searchCurrency)
            params.currency = $scope.searchCurrency

        if ($scope.currencyType && $scope.currencyType != "") {
            params.currency = $scope.currencyType;
        }


        if ($scope.from) {
            params.from = new Date($scope.from).toISOString();
        }

        if ($scope.to)
            params.to = new Date($scope.to).toISOString();

        $http({
            url: LIST,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success, true)
            if (data) {
                $scope.list = data.list;
                if (data.report)
                    $scope.report = data.report;
                else
                    $scope.report = {
                        droh_point: 0,
                        droh_credit: 0,
                        vnd: 0,
                        count: 0
                    }
                $scope = commonService.callPage(data.count, $scope.limit, $scope)
            }
        })
    }   

    $scope.edit = function(item){
        $mdDialog.show({
            templateUrl : 'client/views/foundation/schedule_donate/popup_schedule_donate.html',
            locals : {
                item : item
            },
            controller : function(scope,locals){
                scope.schedule = locals.item;
                scope.preventEditUsername = true
                // scope.schedule = {
                //     user : {
                //         username : 0904531347
                //     },
                //     nickname : 'Minh Phu',
                //     type : 'month',
                //     amount : 100,
                //     currency : "droh_point",
                //     donate_all : true
                // }

                scope.listCurrency = [
                    { 
                        value : "droh_point",
                        key : "DrOH point"
                    },
                    {
                        value : "droh_credit",
                        key : "DrOH credit"
                    }
                ]

                scope.listTypes = [
                    {
                        key : "Tháng",
                        value : "month"
                    },
                    {
                        key : "Quý",
                        value : "quater"
                    },
                    {
                        key : "Năm",
                        value : "year"
                    }
                ]

                scope.init = function(){
                    $http({
                        url : LIST_EVENT,
                        params : {
                            limit : 100
                        },
                        method : 'GET'
                    }).then(suc => {
                        var data = commonService.Success(suc);
                        if(data){
                            scope.listEvent = data.list;
                        }
                    })
                }

                scope.save = function(){
                    if (!scope.scheduleForm.$valid)
                        return scope.errorHandle = {
                            type : 'error',
                            message : 'Vui lòng kiểm tra lại dữ liệu'
                        }

                    var updateData = {
                        amount : scope.schedule.amount,
                        type : scope.schedule.type,
                        currency : scope.schedule.currency,
                        nickname : scope.schedule.nickname,
                        active : scope.schedule.active ?  scope.schedule.active : false,
                        donate_all : scope.schedule.donate_all,
                        event : scope.schedule.event
                    }

                    $http({
                        url : DETAIL.replace(":id",scope.schedule._id),
                        method : 'PUT',
                        data : {
                            one_health_msg : updateData
                        }
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (!success.data || !success.data.result || success.data.result == "false")
                            return scope.errorHandle = {
                                type : 'error',
                                message : "Đã có lỗi xảy ra."
                            }

                        if (data){
                            return scope.errorHandle = {
                                type : 'success',
                                message : "Cập nhật thành công."
                            }
                        }
                    })
                    
                }

                scope.close = function (){
                    $mdDialog.hide();
                }


            }
        }).finally(function(){
            $scope.init();
        })
    }

    $scope.delete = function(item){
        var confirm = $mdDialog.confirm()
            .title(`Xác nhận`)
            .textContent(`Bạn có chắc mún xóa định kì của  ' ${item.user.last_name}  ${item.user.first_name }' ?`)
            .targetEvent(event)
            .ok('Yes')
            .cancel('No');

        $mdDialog.show(confirm).then(function () {
            $http({
                url: DETAIL.replace(":id", item._id),
                method: 'DELETE'
            }).then(function (success) {
                data = commonService.Success(success);
                if (data) {
                    // Success here
                    $scope.Search(null,1);
                }
            })
        })
    }

    $scope.tableFilter = function(value,type){
        //console.error(value,type)
        if (type )
        switch(type){
            case 'phone': 
                $scope.searchPhone = value;
                break;
            case 'type': 
                $scope.searchType = value;
                break;
            case 'currency': 
                $scope.searchCurrency = value;
                break;
        }
       
        $scope.time = new Date().getTime();
        setTimeout(function(){
            var currentTime = (new Date).getTime();
            //console.error( currentTime - $scope.time)
            if ( $scope.time &&  currentTime - $scope.time > 500)
                $scope.Search(null,1)
        },800)
    }
})