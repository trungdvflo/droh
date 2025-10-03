angular.module("myApp").controller("PromotionCodeAddnewController",function ($scope,$mdDialog,$routeParams,PromotionCodeService, commonService) {

    $scope.item = {
        users : [],
        other_action : {
            free_video_call : {
                start_time : '',
                end_time : '',
            },
            free_chat : {
                start_time : '',
                end_time : ''
            }
        }
    };
    $scope.users = [];
    $scope.listStatus = [
        {
            text : "Hoạt động",
            id : 1
        },
        {
            text : "Không hoạt động",
            id : 2
        }
    ]

    var Init = function () {
        
        $(".free_video_call_start_time").datetimepicker({
            ignoreReadonly: true, format: 'MM/DD/YYYY'
        }).on('dp.change', function(e){
            $scope.item.other_action.free_video_call.start_time = $(this).val();
        });
        $(".free_video_call_end_time").datetimepicker({
            ignoreReadonly: true, format: 'MM/DD/YYYY'
        }).on('dp.change', function(e){
            $scope.item.other_action.free_video_call.end_time = $(this).val();
        });
        $(".free_chat_start_time").datetimepicker({
            ignoreReadonly: true, format: 'MM/DD/YYYY'
        }).on('dp.change', function(e){
            $scope.item.other_action.free_chat.start_time = $(this).val();
        });
        $(".free_chat_end_time").datetimepicker({
            ignoreReadonly: true, format: 'MM/DD/YYYY'
        }).on('dp.change', function(e){
            $scope.item.other_action.free_chat.end_time = $(this).val();
        });
        //getUsers(3);
        $('.list_status').select2({data:$scope.listStatus}).on('change', function(){
            $scope.item.status = $(this).val();
        });
       
        $('.start_time').datetimepicker({
            ignoreReadonly: true,
            format: 'MM/DD/YYYY'
        })
        .on("dp.change", function (e) {
            $('.expired_time').data("DateTimePicker").minDate(e.date);
            $scope.item.start_time = $(this).val();
        });

        $(".expired_time").datetimepicker({
            ignoreReadonly: true, format: 'MM/DD/YYYY'
        }).on("dp.change", function (e) {
            $('.start_time').data("DateTimePicker").maxDate(e.date);
            $scope.item.expired_time = $(this).val();
        });
    }

    $scope.selectUser = function() {
        var itemusers = $scope.itemuser;
        var items = [];
        for(var i=0; i<itemusers.length; i++) {
            items.push(itemusers[i]._id);
        }
        $scope.item.users = items;
    }
    
    function getUsers() {
        var data = { type : 3 }
        commonService.sendRequestWithPermission('userlist', data, 'users', 'GET', function(result){
            var users = result.data.one_health_msg;
            users = users.map(function(obj) {
                return { id : obj._id, text: (obj.first_name + ' ' + obj.last_name) }
            });
            $('.users').select2({data:users}).on('change', function(){
                $scope.item.users = $(this).val();
            })
        });
    }
    
    $scope.save = function () {
        /*commonService.sendRequestWithPermission('manage_promotion.add', $scope.item, 'promotions', 'POST', function (result) {
          

        });*/

        PromotionCodeService.Create($scope.item,function(result){
            if(!result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                return;
            }

            $scope.addedMessage = (result.data.one_health_msg == null) ? false : true;
            if($scope.addedMessage) {
                resetItem();
            }
        })
    }
    
    function resetItem() {
        $scope.item = {
            users : [],
            start_time : new Date(),
            expired_time : new Date(),
            other_action : {
                free_video_call : {
                    start_time : '',
                    end_time : '',
                },
                free_chat : {
                    start_time : '',
                    end_time : ''
                }
            }
        };
    }
    
    // Excute 
    Init();
})
