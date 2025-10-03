var FIND_BY_PHONE = "/accounts/phone/:phone";
var WITHDRAW = "/invoices/debit";
var CURRENT_WITHDRAW_URL = "/accounts/withdraw/get-balance/:phone";
var FIND_HIS_CODE = '/profiles/get-patient-info';
angular.module("myApp").controller("WithdrawController", function ($scope, $http, $localStorage, $mdDialog, commonService, constants, Helper) {
    $scope.balance = 0;
    let source = 'hong_duc'
    $scope.name = "";
    $scope.birthday = "";
    $scope.sex = "";
    $scope.addres = "";
    const ACCOUNTING_EXPORT = "/accounting/pdf/top-up";
    $scope.paymentMethod ="";
    $scope.profiles = [
        {
            _id : '',
            name_code : 'Không'
        }
    ]

    $scope.paymentMethods = [
        {
            name: 'Chọn',
            key: ''
        },
        {
            name: 'Tiền mặt',
            key: 'cash'
        },
        {
            name: 'ATM',
            key: 'atm'
        },
        {   
            name: 'Visa/Master',
            key: 'visa/master' 
        },
    ];
    $scope.bank_info = {
        bankName: ""
    }

    $scope.banks = [
        { name: 'Chọn', key: ''},
        { name: 'Techcombank',key: 'Techcombank'},
        { name: 'Tienphongbank', key: 'Tienphongbank'},
        { name: 'Vietinbank', key: 'Vietinbank' },
        { name: 'VIB', key: 'VIB' },
        { name: 'VietA', key: 'VietA' },
        { name: 'MSB', key: 'MSB' },
        { name: 'EXIM', key: 'EXIM' },
        { name: 'SHB', key: 'SHB' },
        { name: 'HDBank', key: 'HDBank' },
        { name: 'VietcomBank', key: 'VietcomBank' },
        { name: 'DongABank', key: 'DongABank' },
        { name: 'MB', key: 'MB' },
        { name: 'NAB', key: 'NAB' },
        { name: 'SEABANK', key: 'SEABANK' },
        { name: 'OCEANBANK', key: 'OCEANBANK' },
        { name: 'NCB (NAVIBANK)', key: 'NCB (NAVIBANK)' },
        { name: 'BACA', key: 'BACA' },
        { name: 'AGRIBANK', key: 'AGRIBANK' },
        { name: 'SAIGONBANK (SCB)', key: 'SAIGONBANK (SCB)' },
        { name: 'SACOMBANK', key: 'SACOMBANK' },
        { name: 'AnBinh Bank', key: 'AnBinh Bank' },
        { name: 'PVCom Bank', key: 'PVCom Bank' },
        { name: 'ACB', key: 'ACB' },
    ];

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
            params : { profile : true  }
        }).then(suc => {
            if (suc.data.one_health_msg && suc.data.result == "true") {
                $scope.user = suc.data.one_health_msg.user;
                $scope.balance = suc.data.one_health_msg.balance
                $scope.withdraw_account = suc.data.one_health_msg.withdraw_account
                $scope.name = suc.data.one_health_msg.user.last_name + ' ' + suc.data.one_health_msg.user.first_name;
                $scope.sex = (suc.data.one_health_msg.user.sex && suc.data.one_health_msg.user.sex == 1) ? 'Nam' : 'Nữ';
                $scope.birthday = suc.data.one_health_msg.user.birthday;
                $scope.username = suc.data.one_health_msg.user.username;
                $scope.searchBank('');
                if (suc.data.one_health_msg.user.location.district && suc.data.one_health_msg.user.location.ward && suc.data.one_health_msg.user.location.province)
                    $scope.address = `${suc.data.one_health_msg.user.location.address},${suc.data.one_health_msg.user.location.ward.vi_name},${suc.data.one_health_msg.user.location.district.vi_name},${suc.data.one_health_msg.user.location.province.vi_name}`

                $scope.profiles = suc.data.one_health_msg.profiles;
                $scope.profiles.map(i => {
                    if (source == 'hong_duc'){
                        i.name_code = `${i.name}-${i.his_profile.patient_code}`
                    }else{
                        i.name_code = `${i.name}-${i.drkhoa.patient_code}`
                    }
                })

                if (!$scope.patient_code){
                    let selectedProfile = $scope.profiles.find(i => i.relationship == 'owner' )
                    if (selectedProfile)
                        $scope.selectedProfile = selectedProfile._id 
                }else{
                    if (source == 'hong_duc'){
                        let selectedProfile = $scope.profiles.find(i => i.his_profile.patient_code == $scope.patient_code )
                        if (selectedProfile)
                            $scope.selectedProfile = selectedProfile._id 
                    }
                }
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
            var amount = formatStringNumber($scope.amount);
            if (amount <= 0 ) {
                return $scope.amountMes = "Số tiền phải lớn hơn 0.";
            }else if (amount > $scope.balance ){
                return $scope.amountMes = "Số tiền không được vượt quá số dư";
            }else if ($scope.amount == ""){
                return $scope.amountMes = "Bạn phải nhập số tiền trả cho khách";
            }

            if($scope.paymentMethod == '' || !$scope.paymentMethod){
                alert('Vui lòng chọn phương thức rút tiền');
                return $scope.amountMes = "Vui lòng chọn phương thức rút tiền";
            }
        
            if(!checkBankInfo($scope.bank_info)){
                alert('Vui lòng điền đầy đủ thông tin ngân hàng');
                return false;
            }

            var phone = $scope.username;
            var mes = `Bạn có chắc muốn trả ${amount} của tài khoản ${phone} ?`
            $mdDialog.show({
                templateUrl: "client/views/refund_withdraw/withdraw/withdraw_confirm_popup.html",
                locals: {
                    user: $scope.user,
                    currentMoney: $scope.balance,
                    paymentMethod: $scope.paymentMethod,
                    credit: formatStringNumber($scope.amount),
                    note: $scope.reason,
                    address: $scope.address,
                    bank_info: $scope.bank_info,
                    profiles : $scope.profiles,
                    selectedProfile : $scope.selectedProfile,
                    patient_code : $scope.patient_code
                },

                controller: function (scope, locals) {
                    scope.accountBalance = locals.currentMoney;
                    scope.userInformation = locals.user;
                    scope.credit = locals.credit;
                    scope.paymentMethod = locals.paymentMethod;
                    scope.note = locals.note;
                    scope.address = locals.address;
                    scope.bank_info = locals.bank_info;
                    scope.profiles = locals.profiles;
                    scope.selectedProfile = locals.selectedProfile;
                    scope.patient_code = locals.patient_code
                    console.log("scope.paymentMethod", scope.paymentMethod);

                    scope.init = function(){
                        let selectedProfile = null;
                        if (!scope.selectedProfile){
                            selectedProfile = scope.profiles.find(i => i.relationship == 'owner' )
                            if (selectedProfile)
                            scope.selectedProfile = selectedProfile._id
                           
                        }else {
                            if (source == 'hong_duc'){
                                selectedProfile = $scope.profiles.find(i => i._id == scope.selectedProfile )
                                if (selectedProfile)
                                    scope.selectedProfile = selectedProfile._id 
                            }
                        }

                        if (selectedProfile)
                        scope.userInformation.selectedProfile = selectedProfile
                    }

                    scope.close = function () {
                        $mdDialog.hide();
                    };

                    scope.confirm = function () {
                        scope.userInformation.selectedProfile = scope.selectedProfile
                        scope.userInformation.profiles = scope.profiles
                        CreateWithdrawInv(scope.userInformation);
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
        $scope.reason = "";
        this.bank_info = "";
        this.paymentMethod = "";
        this.selectedBank = null;
    }

    $scope.bankChange = function(selected){
        $scope.bank_info.customerName = selected.customerName;
        $scope.bank_info.bankName = selected.bankName;
        $scope.bank_info.branchName = selected.branchName;
        $scope.bank_info.accountNumber = selected.accountNumber.toString();
        $scope.bank_info.cardNumber = selected.cardNumber.toString();
    }

    $scope.searchBank = searchBank;

    function searchBank(text){
        let bank_list = $scope.withdraw_account.bank_list;
        console.log("bank_list ****", bank_list);
        if (text && text != ""){
            bank_list = bank_list.filter(item => item.customerName.indexOf(text) > -1);
        }
        return bank_list;
    }

    function resetBankingInfo() {
        $scope.bank_info = {};
        $scope.selectedBank = "";
        $scope.searchBank = [];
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

    $scope.getCurrentWithdraw = function(){
        var phone = $scope.username;
        $http({
            url: CURRENT_WITHDRAW_URL.replace(':phone', phone),
            method: 'GET',
            qs: {}
        }).then(suc => {
            if (!suc.data || !suc.data.result || suc.data.result == "false") {
                $scope.errorHandle = {
                    type: 'error',
                    message: suc.data.error.description || 'Có lỗi xãy ra vui lòng thử lại.'
                }
            } 
            $scope.withdraw_account = suc.data.one_health_msg
        })
    }

    function checkBankInfo(bank_info){
        if($scope.paymentMethod != 'atm' && $scope.paymentMethod != 'visa/master')  
            return true;
        if(!bank_info) return false;
        let {bankName, accountNumber, cardNumber, customerName} = bank_info;
        if(!bankName || !customerName) return false;
        if(!accountNumber && !cardNumber) return false;
        return true;
    }

    function CreateWithdrawInv(userInformation) {
        var amount = formatStringNumber($scope.amount);
        if (amount > $scope.balance || amount < 0) {
            return;
        }
        if(!$scope.paymentMethod || $scope.paymentMethod == ''){
            return;
        }

        var phone = $scope.username;
        var data = {
            amount: amount,
            username: phone,
            type: 'withdraw',
            reason: $scope.reason || '',
            serial: '',
            inv_code: '',
            payment: 'prepay',
            payment_method: $scope.paymentMethod,
            bank_info: $scope.bank_info
        }

        if (source){
            if (userInformation.selectedProfile){
                let profile = userInformation.profiles.find(i => i._id == userInformation.selectedProfile )
                data.meta = {}
                if (profile){
                    if (source == 'hong_duc'){
                        data.meta.patient_code = ( profile && profile.his_profile && profile.his_profile.patient_code ) ? profile.his_profile.patient_code : ''; 
                    }   
                    else if (source == 'drkhoa')
                        data.meta.patient_code = ( profile && profile.his_profile && profile.drkhoa.patient_code ) ? profile.drkhoa.patient_code : '';
                  
                    data.meta.name = profile.name
                    data.meta.sex = profile.sex == 'male' ? 'Nam' : 'Nữ';
                    data.meta.birthday = profile.birthday
                }
            }
        }

        $http({
            url: WITHDRAW,
            method: 'POST',
            data: {
                one_health_msg: data
            }
        }).then(suc => {
            if (suc.data && suc.data.error && suc.data.error.message) {
                let message = suc.data.error.message.replace(/Error:/gi,"");
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(message).ariaLabel('Cảnh báo').ok('Đóng')).then(async function () {
                    $scope.submited = false;
                    $scope.ClearData();
                    $scope.mainForm.$setPristine();
                });
            }else if (suc.data && suc.data.result && suc.data.result == "true") {
                resetBankingInfo();
                // $scope.errorHandle = {
                //     type: 'success',
                //     message: `Mã HĐ: ${suc.data.one_health_msg.code}`
                // }
                let dataExport = {
                    title: "Phiếu yêu cầu rút tiền",
                    code: suc.data && suc.data.one_health_msg && suc.data.one_health_msg.code ? suc.data.one_health_msg.code : '',
                    ammount: amount || 0,
                    ammount_text: commonService.convertMoneyToText(amount),
                    birthday: userInformation.birthday || '',
                    sex: userInformation.sex === 1 ? 'Nam' : 'Nữ',
                    username: phone || "",
                    date: new Date(),
                    type: "Yêu cầu rút tiền",
                    paymentMethod : Helper.ConvertValueMethod($scope.paymentMethod),
                    payment_method_vi : Helper.ConvertValueMethod(constants.cashInSource($scope.paymentMethod)),
                    bank_info_customer_name : data.bank_info ? data.bank_info.customerName : "",
                    bank_info_card_number : data.bank_info ? data.bank_info.cardNumber : "",
                    bank_info_account_number : data.bank_info ? data.bank_info.accountNumber : "",
                    bank_info_bank_name : data.bank_info ? data.bank_info.bankName : "",
                    isWithdraw : true,
                }


                if (userInformation.selectedProfile){
                    let selectedProfile = userInformation.profiles.find(i => i._id == userInformation.selectedProfile )
                    if (selectedProfile){
                        if (source == 'hong_duc'){
                            dataExport.patient_code = ( selectedProfile && selectedProfile.his_profile && selectedProfile.his_profile.patient_code ) ? selectedProfile.his_profile.patient_code : ''; 
                        }   
                        else if (source == 'drkhoa')
                            dataExport.patient_code = ( selectedProfile && selectedProfile.his_profile && selectedProfile.drkhoa.patient_code ) ? selectedProfile.drkhoa.patient_code : '';
                        dataExport.render_qr = true;
                        dataExport.name = selectedProfile.name
                        dataExport.sex = selectedProfile.sex == 'male' ? 'Nam' : 'Nữ';
                        dataExport.birthday = selectedProfile.birthday
                    }
                }

                if (suc.data && suc.data.one_health_msg && suc.data.one_health_msg.creator_username){
                    dataExport.creator =  suc.data.one_health_msg.creator_username;
                }

                console.log("dataExport ",dataExport)
                
                $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent(`Yêu cầu rút tiền tài khoản ${phone} thành công`).ariaLabel('Thông báo').ok('Xuất hoá đơn').cancel('Để sau')).then(async function () {
                    let exportURL = ACCOUNTING_EXPORT + "?";
                    let symbol = "";
                    let permission = commonService.getPermission() || [];

                    if (permission.indexOf('export-pdf-topup') === -1) {
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn không có quyền truy xuất hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'));
                    }
                    
                    for (let key in dataExport) {exportURL += symbol + key + "=" + dataExport[key];symbol = "&";}

                    exportURL += symbol + "oh_token=" + $localStorage.token;
                    
                    window.open(exportURL);

                    // $scope.phone = "";
                    $scope.submited = false;
                    $scope.ClearData();
                    $scope.mainForm.$setPristine();
                    return;
                }, function () {
                    $mdDialog.hide();
                    $scope.ClearData();
                    return;
                });

                
            } else {
                $scope.submited = false;
                $scope.ClearData();
                $scope.mainForm.$setPristine();
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Có lỗi xãy ra vui lòng thử lại.').textContent(message).ariaLabel('Cảnh báo').ok('Đóng'));
            }
        })
    }

   
});

