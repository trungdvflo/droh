var FIND_BY_PHONE = "/accounts/phone/:phone";
var WITHDRAW = "/invoices/debit";
var FIND_HIS_CODE = '/profiles/get-patient-info';
var FIND_INVOICE_DETAIL = "/invoices/code/:code";
angular.module("myApp").controller("RefundTopUpController", function ($scope, $http, $location, $cookies, AccountService, TopupService, ConfigService, UserService, $routeParams, $localStorage, $mdDialog, commonService) {
    $scope.balance = 0;
    $scope.name = "";
    $scope.birthday = "";
    $scope.sex = "";
    $scope.addres = "";
    $scope.withdraw_account = {
        cash: 0,
        atm:0,
        visa_master:0
    }

    $scope.SearchPhone = function () {
        var search = $scope.textSearch
        $scope.address = "";
        $http({
            url: FIND_BY_PHONE.replace(':phone', search),
            method: 'GET',
            params : { get_inv_topup : true }
        }).then(suc => {
            if (suc.data.one_health_msg && suc.data.result == "true") {
                $scope.user = suc.data.one_health_msg.user;
                $scope.balance = suc.data.one_health_msg.balance
                $scope.withdraw_account = suc.data.one_health_msg.withdraw_account
                $scope.name = suc.data.one_health_msg.user.last_name + ' ' + suc.data.one_health_msg.user.first_name;
                $scope.sex = (suc.data.one_health_msg.user.sex && suc.data.one_health_msg.user.sex == 1) ? 'Nam' : 'Nữ';
                $scope.birthday = suc.data.one_health_msg.user.birthday;
                $scope.username = suc.data.one_health_msg.user.username;
                if (suc.data.one_health_msg.user.location.district && suc.data.one_health_msg.user.location.ward && suc.data.one_health_msg.user.location.province)
                    $scope.address = `${suc.data.one_health_msg.user.location.address},${suc.data.one_health_msg.user.location.ward.vi_name},${suc.data.one_health_msg.user.location.district.vi_name},${suc.data.one_health_msg.user.location.province.vi_name}`
                    $scope.invoices = suc.data.one_health_msg.invs_topup
            } else {
                alert("Không tìm thấy thông tin tài khoản.")
            }
        })
    }

    $scope.FocusAmount = function(){
      
        if ($scope.amount == 0)
            $scope.amount = ""
    }
    $scope.MoneyChange = function (money) {
        if (money != ""){
            $scope.errorminMax = false;
            money = CheckLimitAmount(money);
            if (money) { $scope.amount = formatMoney(money); }
            let currentMoney = Number(formatStringNumber($scope.amount));
            if (currentMoney < 1000 || currentMoney > 100000001) { $scope.errorminMax = true; }
        }
       
    }

    $scope.QrCodeScanner = async function () {
        if (!$scope.patient_code) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Vui lòng nhập mã bệnh nhân.').ariaLabel('Cảnh báo').ok('Đóng'));
            return false;
        }
        
        let patient_code = $scope.patient_code;
        $scope.phone = "";
        if (patient_code && patient_code.length > 9) {
            let dataQrCode = JSON.parse(JSON.stringify(patient_code)).split("|");
            if (dataQrCode && dataQrCode.length === 0) {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Invalid QR Code').ariaLabel('Cảnh báo').ok('Đóng'));
            }
            patient_code = dataQrCode[1];
            $scope.patient_code = patient_code;
        }
        let params = { source: 'hong_duc', patient_code: patient_code, oh_token: $localStorage.token };
        $scope.profiles = [];

        $http({ url: FIND_HIS_CODE, params: params, method: 'GET', timeout: 10000 }).then(res => {
            if (res.data.result === "false") {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(res.one_health_msg.message).ariaLabel('Cảnh báo').ok('Đóng'));
                return false;
            }
            let data = commonService.Success(res).one_health_msg || {};
            if (!data) {
                $scope.user_his.patient_code = null;
                return false;
            }
            // $scope.customer = data;

           
            $scope.existed = data.existed;
            if (data.existed === true) {
                $scope.textSearch = "";
                if (data.username && typeof(data.username) === "string") {
                    $scope.textSearch = data.username.replace(/\D+/gi,''); 
                }
                $scope.SearchPhone();
            } 
        }, function () {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi kết nối. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
        })
    }

    $scope.Submit = function () {
        try { 
            $scope.invMes = "";
            var amount = formatStringNumber($scope.amount);
            if (amount <= 0 ) {
                return $scope.amountMes = "Số tiền phải lớn hơn 0.";
            }else if (amount > $scope.balance ){
                return $scope.amountMes = "Số tiền không được vượt quá số dư";
            }else if ($scope.amount == ""){
                return $scope.amountMes = "Bạn phải nhập số tiền trả cho khách";
            }else if (!$scope.topInv || !$scope.inv_topup){
                return $scope.invMes = "Bạn chưa nhập mã hoá đơn nạp tiền."
            }
            var phone = $scope.username;
            var mes = `Bạn có chắc muốn trả ${amount} của tài khoản ${phone} ?`
            $mdDialog.show({
                templateUrl: "client/views/refund_withdraw/refund_topup/refund_topup_popup.html",
                locals: {
                    user: $scope.user,
                    currentMoney: $scope.balance,
                    withdrawAccount: $scope.withdraw_account,
                    credit: formatStringNumber($scope.amount),
                    note: $scope.reason,
                    address: $scope.address
                },

                controller: function (scope, locals) {
                    scope.withdrawAccount = locals.withdrawAccount;
                    scope.accountBalance = locals.currentMoney;
                    scope.userInformation = locals.user;
                    scope.credit = locals.credit;
                    scope.note = locals.note;
                    scope.address = locals.address;

                    scope.close = function () {
                        $mdDialog.hide();
                    };

                    scope.confirm = function () {
                        CreateWithdrawInv();
                        scope.close();
                    }

                }
            })

        } catch (ex) {
            console.error(ex);
            $scope.errorHandle = {
                type: 'error',
                message: 'Có lỗi xãy ra vui lòng thử lại.'
            }
        }
    }

    $scope.ClearData = function(){
        $scope.amount = 0;
        $scope.reason = ""
    }

    $scope.checkedRefund = function(inv){
        if (inv.debit)
            return true;
        
        return false;
    }

    $scope.SearchInv = function(){
        var code = $scope.inv_topup;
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
                    $scope.topInv = suc.data.one_health_msg;
                    if ( $scope.phone > "" ){
                        $scope.textSearch = $scope.phone;
                        $scope.SearchPhone() 
                    }
                        
                }
     
            }
        })
    }

    $scope.ChooseInv = function(inv){
        if (inv)
            $scope.inv_topup = inv.code;
            $scope.topInv  = inv;
    }

    function formatMoney(money) {
        if (typeof money == 'number')
            money = money.toString();
        return money.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    }

    function formatStringNumber(money) {
        if (!money) { return '0' };
        return money.replace(/,/g, "");
    }

    function CheckLimitAmount(money) {
        $scope.amountMes = "";
        money = formatStringNumber(money)
        if (money > $scope.balance) {
            $scope.amountMes = "Số tiền không được vượt quá số dư";
            money = Math.floor($scope.balance)
        } else if (money < 0) {
            $scope.amountMes = "Số tiền không được nhỏ hơn 0.";
        }


        return money
    }

    function CreateWithdrawInv() {
        var amount = formatStringNumber($scope.amount);
        if (amount > $scope.balance || amount < 0) {
            return;
        }
        var phone = $scope.username;
        var data = {
            amount: amount,
            username: phone,
            type: 'topup',
            reason: $scope.reason || '',
            serial: '',
            inv_code: $scope.inv_topup,
            payment: 'prepay'
        }

        $http({
            url: WITHDRAW,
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

                $scope.ClearData();
            } else {
                $scope.errorHandle = {
                    type: 'error',
                    message: suc.data.error.description || 'Có lỗi xãy ra vui lòng thử lại.'
                }
            }
        })
    }

   
});

