/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("RateController",function ($scope, $cookies, $mdDialog, ConfigService) {
    $scope.userID =  $cookies.get("user")
    $scope.clickSubmit = false
    $scope.appointment_success = 100
    $scope.appointment_refund = 100
    $scope.draw_money= {
        atm: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
        visa: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
        cash: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
    };

    var origin_draw_money = {
        atm: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
        visa: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
        cash: {
            draw_type: 'amount',
            draw_value: 0,
            update:[]
        },
    };
    
    function assignEvent() {
        $('.subTab li.sub').bind('click', function() {
            if($(this).is('.active'))
                return
            var showTab = $(this).find('span').attr('href')
            var $tab = $(showTab)
            $('.subTab li.sub').removeClass('active')
            $(".tab-content.tab_configs .tab-pane").removeClass('active')
            $(this).addClass('active')
            $tab.addClass('active')
        })
    }
    
    var Init = function() {
        ConfigService.GetConfig(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show(
                    $mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng')
                )
                if(err)
                    console.log(err)
                return
            }

            if(result.data.result.length > 0) {
                $scope.cash_info = result.data.one_health_msg[0].cash_info
                var draw_money = result.data.one_health_msg[0].draw_money;

                if(draw_money){
                    $scope.draw_money = draw_money
                    origin_draw_money = JSON.parse(JSON.stringify(draw_money))
                }

                if($scope.cash_info.appointment) {
                    $scope.appointment_success =$scope.cash_info.appointment.complete*100
                    $scope.appointment_refund = $scope.cash_info.appointment.refund*100
                }
            }
        })
    }

    $scope.Save = function (evt,cash_info) {
        evt.preventDefault();
        console.log("From valid: "+ $scope.mainForm.$valid)
        $scope.clickSubmit = true;
        cash_info.appointment.complete = $scope.appointment_success / 100;
        cash_info.appointment.refund = $scope.appointment_refund / 100;
        if($scope.mainForm.$valid){
            var data = {
                user : {
                    id : $scope.userID,
                },
                update : {
                    cash_info : cash_info
                }
            }

            ConfigService.UpdateConfig(data,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Thay đổi thành công.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            })
        }
    }
    
    $scope.saveCashInfo = function (evt) {
        evt.preventDefault();
        console.log("From valid: "+ $scope.tabCashInfo.$valid)
        $scope.clickSubmit = true;
        var cash_info = $scope.cash_info
        cash_info.appointment.complete = $scope.appointment_success / 100;
        cash_info.appointment.refund = $scope.appointment_refund / 100;

        if($scope.tabCashInfo.$valid) {
            var data = {
                user : {
                    id : $scope.userID,
                },
                update : {
                    cash_info : cash_info
                }
            }

             //----- check Draw money update -----
             console.log("$scope.origin_draw_money ==", origin_draw_money);
             console.log("$scope.draw_money ==", $scope.draw_money);
             if(!checkPercentValue()) return alert("Giá trị % phải lớn hơn 0 và nhỏ hơn 100");
             data = filterDrawMoney(data);
             console.log(data);
            //------End check Draw money --------

            ConfigService.UpdateConfig(data,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu tỉ lệ quy đổi.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Thay đổi thành công.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            })
        }
    }

    function checkPercentValue(){
        let {atm, visa, cash} = $scope.draw_money;
        if(atm.draw_type == 'percent'){
            if(atm.draw_value < 0) return false;
            if(atm.draw_value > 100) return false
        }
        if(visa.draw_type == 'percent'){
            if(visa.draw_value < 0) return false;
            if(visa.draw_value > 100) return false
        }
        if(cash.draw_type == 'percent'){
            if(cash.draw_value < 0) return false;
            if(cash.draw_value > 100) return false
        }
        return true;
    }

    function filterDrawMoney(data){
        data.update.draw_money = origin_draw_money;
        if($scope.draw_money.atm.draw_type != origin_draw_money.atm.draw_type 
            || $scope.draw_money.atm.draw_value != origin_draw_money.atm.draw_value 
            ){
            let atmData = {
                draw_type: $scope.draw_money.atm.draw_type,
                draw_value:$scope.draw_money.atm.draw_value,
            }
            //history 
            update_history = $scope.draw_money.atm.update_history;           
            update_history.push(JSON.parse(JSON.stringify(atmData)));
            atmData.update_history = update_history;

            data.update.draw_money.atm = atmData;
        }

        if($scope.draw_money.visa.draw_type != origin_draw_money.visa.draw_type 
            || $scope.draw_money.visa.draw_value != origin_draw_money.visa.draw_value 
            ){
            let updateData = {
                draw_type: $scope.draw_money.visa.draw_type,
                draw_value:$scope.draw_money.visa.draw_value,
            }
            //history 
            update_history = $scope.draw_money.visa.update_history;           
            update_history.push(JSON.parse(JSON.stringify(updateData)));
            updateData.update_history = update_history;

            data.update.draw_money.visa = updateData;
        }

        if($scope.draw_money.cash.draw_type != origin_draw_money.cash.draw_type 
            || $scope.draw_money.cash.draw_value != origin_draw_money.cash.draw_value 
            ){
            let updateData = {
                draw_type: $scope.draw_money.cash.draw_type,
                draw_value:$scope.draw_money.cash.draw_value,
            }
            //history 
            update_history = $scope.draw_money.cash.update_history;           
            update_history.push(JSON.parse(JSON.stringify(updateData)));
            updateData.update_history = update_history;

            data.update.draw_money.cash = updateData;
        }
        return data;
    }
    Init()
    assignEvent()
    
});
