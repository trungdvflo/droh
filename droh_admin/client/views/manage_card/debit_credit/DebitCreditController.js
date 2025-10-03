
var FIND_BALANCE = "/accounts/phone/:phone";
var POST_INVOICE = "/invoices/debit";
var CHECK_SERIAL = "/oh-card/serial/:serial";
var FIND_INVOICE_DETAIL = "/invoices/code/:code";
angular.module("myApp").controller("DebitCreditController", function ($scope, $http, $filter, $location, $cookies, TopupService, ConfigService, $routeParams, $mdDialog) {
    $scope.listTypesRef = [
        {
            name: 'Hoàn tiền cho hình thức',
            value: ""
        },
        {
            value: "oh_card",
            name: "OH Card"
        },
        {
            value: "topup",
            name: "Top up web"
        },
        {
            value: "withdraw",
            name: "Yêu cầu rút tiền"
        },
        {
            name : 'ATM/VISA',
            value : 'atm_visa'
        }
    ]

    $scope.listPayment = [
        {
            name : 'Credit',
            value : "prepay"
        },
        {
            name : 'Tiền mặt',
            value : "postpaid"
        }
    ]


    $scope.acctMes = "";

    $scope.init = function () {
        $scope.selectedTypeRef = ''
        $scope.selectedPayment = 'prepay'
    }

    $scope.LeaveChange = function (type) {
        $scope.cardInfo = null;
        if (type == 'phone') {
            if ($scope.phone && $scope.phone.trim() != "") {
                // Check balance
                $http({
                    url: FIND_BALANCE.replace(":phone", $scope.phone.trim()),
                    method: 'GET',
                }).then(suc => {
                    //  console.error(suc )
                    if (suc.data && suc.data.result && suc.data.result == "true") {
                        $scope.balance = suc.data.one_health_msg.balance;
                        $scope.acctMes = `Số dư: ${$filter('currency')($scope.balance, '', '')} `;

                    }
                })
            }
        } else if (type == 'oh_card') {
            if ($scope.selectedTypeRef == 'oh_card') {
                if ($scope.serial && $scope.serial.trim() != "") {
                    $http({
                        url: CHECK_SERIAL.replace(":serial", $scope.serial),
                        method: 'GET'
                    }).then(suc => {
                        if (suc.data && suc.data.result && suc.data.result == "true") {
                            $scope.cardInfo = suc.data.one_health_msg;
                            $scope.cardMes = "";
                            if ($scope.cardInfo && ($scope.cardInfo.revoke || $scope.cardInfo.status != 2)) {
                                $scope.cardMes = "Thẻ đã bị thu hồi hoặc chưa sủ dụng.";
                            } else {
                                $scope.cardMes = `Mệnh giá thẻ : ${$scope.cardInfo.credit} Thẻ đã kiểm tra có thể thu hồi.`;
                            }
                        } else {
                            $scope.cardMes = "Có lỗi xãy ra vui lòng thử lại ";
                        }
                    })
                }
            }
        }
    }

    $scope.LeaveInvChange = function(code){
        try{
            $http({
                url: FIND_INVOICE_DETAIL.replace(":code", code),
                method: 'GET',
            }).then(suc => {
                //  console.error(suc )
                if (suc.data && suc.data.result && suc.data.result == "true") {
                    // $scope.balance = suc.data.one_health_msg.balance;
                    // $scope.acctMes = `Số dư: ${$filter('currency')($scope.balance, '', '')} `;
                    if (suc.data.one_health_msg && suc.data.one_health_msg.user.username){
                        $scope.phone = suc.data.one_health_msg.user.username
                        if ( $scope.phone > "" )
                            $scope.LeaveChange('phone')
                    }
         
                }
            })
        }catch(ex){

        }
    }

    $scope.Submit = function () {
        var amount = $scope.amount || 0;
        var phone = $scope.phone || '';
        if (amount <= 0 || $scope.inv_code.trim() == '' ||  $scope.phone.trim() == '' || !$scope.selectedTypeRef || $scope.selectedTypeRef == '' || !$scope.reason || $scope.reason.trim() == '')
            return $scope.errorHandle = {
                type: 'error',
                message: 'Thông tin không đủ hoặc không đúng vui lòng kiểm tra lại'
            }

        if ($scope.selectedTypeRef && $scope.selectedTypeRef == 'oh_card') {
            if (amount > $scope.cardInfo.credit)
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Số tiền không được lớn hơn mệnh giá card.'
                }
            if ($scope.cardInfo.status != 2 || $scope.cardInfo.revoke)
                return 

            if ( $scope.cardInfo.status == 2 && $scope.cardInfo.user && $scope.cardInfo.user.username != $scope.phone){
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Số điện thoại không khớp người nạp.'
                }
            }
        }

        var mes = `Bạn có chắc muốn trừ ${amount} điểm của tài khoản ${phone} ?`
        var isConfirm = confirm(mes)
        if (isConfirm) {
            var data = {
                amount: amount,
                username: phone,
                type: $scope.selectedTypeRef,
                reason: $scope.reason || '',
                serial: $scope.serial,
                inv_code : $scope.inv_code,
                payment : $scope.selectedPayment
            }

            $http({
                url: POST_INVOICE,
                method: 'POST',
                data: {
                    one_health_msg: data
                }
            }).then(suc => {
                if (suc.data && suc.data.result && suc.data.result == "true") {
                    $scope.errorHandle = {
                        type: 'success',
                        message: `Mã HĐ: ${suc.data.one_health_msg.code}`
                    }

                    ClearData()
                } else {
                    $scope.errorHandle = {
                        type: 'error',
                        message: suc.data.error.description || 'Có lỗi xãy ra vui lòng thử lại.'
                    }
                }
            })
        }
    }

    function ClearData() {
        $scope.phone = "";
        $scope.reason = "";
        $scope.serial = "";
        $scope.selectedTypeRef = "";
        $scope.amount = ""
        $scope.cardMes = "";
        $scope.cardInfo = null;
        $scope.acctMes = "";
        $scope.selectedPayment = 'prepay'
    }

})