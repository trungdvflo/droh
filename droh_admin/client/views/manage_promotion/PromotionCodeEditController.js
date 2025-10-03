angular.module("myApp").controller("PromotionCodeEditController", function ($scope,$mdDialog, $routeParams, PromotionCodeService, commonService, $storageService, $timeout) {
    $scope.id = $routeParams.id;
    $scope.item = {
        users: [],
        other_action: {
            free_video_call: {
                start_time: '',
                end_time: '',
            },
            free_chat: {
                start_time: '',
                end_time: ''
            }
        }
    };
    $scope.users = [];
    $scope.listStatus = [
        {
            text: "Đang hoạt động",
            id: 1
        },
        {
            text: "Không hoạt động",
            id: 2
        }
    ]

    var Init = function () {
        var item = $storageService.getSessionStorage('ohapp_promotion_code');

        PromotionCodeService.GetOneByID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result && result.data && result.data.one_health_msg) {
                var item = result.data.one_health_msg[0];
                console.log(item);
                if (item.other_action && item.other_action.free_chat) {
                    item.other_action.free_chat.start_time = toDate(item.other_action.free_chat.start_time);
                    item.other_action.free_chat.end_time = toDate(item.other_action.free_chat.end_time);
                }

                if (item.other_action && item.other_action.free_video_call) {
                    item.other_action.free_video_call.start_time = toDate(item.other_action.free_video_call.start_time);
                    item.other_action.free_video_call.end_time = toDate(item.other_action.free_video_call.end_time);

                }
                $(".free_video_call_start_time").datetimepicker({
                    ignoreReadonly: true, format: 'MM/DD/YYYY'
                }).on('dp.change', function (e) {
                    $scope.item.other_action.free_video_call.start_time = $(this).val();
                })
                $(".free_video_call_end_time").datetimepicker({
                    ignoreReadonly: true, format: 'MM/DD/YYYY'
                }).on('dp.change', function (e) {
                    $scope.item.other_action.free_video_call.end_time = $(this).val();
                });
                $(".free_chat_start_time").datetimepicker({
                    ignoreReadonly: true, format: 'MM/DD/YYYY'
                }).on('dp.change', function (e) {
                    $scope.item.other_action.free_chat.start_time = $(this).val();
                });
                $(".free_chat_end_time").datetimepicker({
                    ignoreReadonly: true, format: 'MM/DD/YYYY'
                }).on('dp.change', function (e) {
                    $scope.item.other_action.free_chat.end_time = $(this).val();
                });

                var curItem = $scope.item;
                $scope.item = $.extend(curItem, item, true);
                $scope.itemuser = $scope.item.users;
                //getUsers();
                $('.list_status').select2({ data: $scope.listStatus }).on('change', function () {
                    $scope.item.status = $(this).val();
                }).val($scope.item.status).trigger('change');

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
        })

    }

    $scope.selectUser = function () {
        var itemusers = $scope.itemuser;
        var items = [];
        for (var i = 0; i < itemusers.length; i++) {
            items.push(itemusers[i]._id);
        }
        $scope.item.users = items;
    }

    function toDate(value) {
        return moment(value).format('MM/DD/YYYY')
    }

    function getUsers() {
        var data = { type: 3 }
        var selectedUsers = [];
        for (var i = 0; i < $scope.item.users.length; i++) {
            selectedUsers.push($scope.item.users[i]._id);
        }
        commonService.sendRequestWithPermission('userlist', data, 'users', 'GET', function (result) {
            var users = result.data.one_health_msg;
            users = users.map(function (obj) {
                return { id: obj._id, text: (obj.first_name + ' ' + obj.last_name) }
            });
            $('.users').select2({ data: users }).on('change', function () {
                $scope.item.users = $(this).val();
            }).val(selectedUsers).trigger('change');
        });
    }

    $scope.save = function () {
        /*commonService.sendRequestWithPermission('manage_promotion.update', $scope.item, 'promotions', 'PUT', function (result) {
            $scope.addedMessage = (result.data.one_health_msg == null) ? false : true;
        });*/

        console.log("Update item",$scope.item);
        PromotionCodeService.UpdateByID($scope.item._id, $scope.item, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            $scope.addedMessage = true;
        })
    }

    // Excute 
    Init();
})
