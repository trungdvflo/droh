angular.module("myApp").controller("AddCreditController", function ($scope, $http, $location, $cookies, AccountService, TopupService, ConfigService, $localStorage, $mdDialog, $q, commonService, Helper, constants) {
    $scope.user = $cookies.get("user");
    $scope.isCollapseTreatment = false;
    $scope.money_per_credit = 0;
    $scope.money = "";
    $scope.credit = 0;
    $scope.balance = 0;
    $scope.regex = "^[0-9\-\+]{9,15}$";
    // $scope.phone = "";
    $scope.user_his = { patient_code: null }
    $scope.customer = null;
    $scope.existed = true;
    $scope.out_patients = [];
    $scope.isShowExistedProfile = true;
    $scope.sources = [
        // {
        //     key : "in_cash",
        //     name : "Tiền mặt"
        // },
        // {
        //     key: "transfer",
        //     name : "Chuyển khoản"
        // },
        {
            key: "cash",
            name: "Tiền mặt"
        },
        {
            key: "visa/master",
            name: "Visa/Master"
        },
        {
            key: "atm",
            name: "ATM"
        }
    ]

    $scope.treatment_list = [
        // {
        //     "check_in_date": new Date("2019-10-07T02:36:00.000Z"),
        //     "check_out_date": new Date("0000-00-00 00:00:00"),
        //     "invoice_code": null,
        //     "check_in_out_hospital_record_id": 43867464,
        //     "closed": 0,
        //     "surgery_type": 0,
        //     "print_pt_vc_kh": 1,
        //     "pay_payment_account_id": 43913649,
        //     "introduction_text": "",
        //     "introduction_phone": ""
        // }
    ]
    $scope.service = {
        prescription: {
            list: []
        },
        out_patient: {
            list: [],
            ticket_id: null,
            total_price: 0
        }
    }

    let ACCOUNTING_EXPORT = "/accounting/pdf/top-up";
    let FIND_USERNAME = '/users/find_by_username/:username';
    let SEARCH_PROVINCE = "/provinces";
    let SEARCH_DISTRICT = "/districts";
    let SEARCH_WARD = "/wards";
    let FIND_HIS_CODE = '/profiles/get-patient-info';

    let CREATE_USER = '/users/no_password';
    let UPDATE_OWNER_PROFILE = '/profiles/update_owner/:id';
    let FIND_HIS_SERVICE = '/his/patient_info/:id'
    let CHECK_AUTO_PAY_URL = '/auto-pay-service-config/check-auto-pay/:user_id'
    let UPDATE_PROFILE = "/profiles/:id";
    let CREATE_PROFILE = "/profiles";
    let PAYMENT_HOSPITAL = "/auto-pay/payment"
    let SEARCH_TREATMENT = "/his/find-treatment-service";
    const SEND_SMS = "/sms/send-sms";
    const AUTO_PAY_CONFIG_URL = commonService.PREFIX_SERVER_URL + '/auto-pay-service-config'
    $scope.current_user = commonService.getCurrentUserId();
    $scope.patient_info = null;
    $scope.permission = commonService.getPermission() || [];
    $scope.relation = [
        {
            key: 'Chọn mối quan hệ',
            value: ''
        },
        {
            key: "Chủ tài khoản",
            value: 'owner'
        },
        {
            key: "Chồng",
            value: 'husband'
        },
        {
            key: "Vợ",
            value: 'wife',
        },
        {
            key: "Mẹ",
            value: "mother"
        },
        {
            key: "Ba",
            value: "father"
        },
        {
            key: "Con trai",
            value: "son"
        },
        {
            key: "Con gái",
            value: "daughter"
        },
        {
            key: "Chị gái",
            value: "sister"
        },
        {
            key: "Em gái",
            value: "younger_sister"
        },
        {
            key: "Anh trai",
            value: "brother"
        },
        {
            key: "Em trai",
            value: "younger_brother"
        },
        {
            key: "Ông bà ngoại",
            value: 'grandmother'
        },
        {
            key: "Ông bà nội",
            value: "grandfather"
        },
        {
            key: "Chú",
            value: "uncle"
        },
        {
            key: "Cô",
            value: "aunt"
        },
        {
            key: "Khác",
            value: "other"
        }
    ]
    $scope.resetSessionUsername = function () {
        return setTimeout(() => {
            commonService.setLocalStorageByKey('phone-recharged', JSON.stringify({}));
        }, commonService.TIME_CLEAR_PHONE_RECHAGRE);
    }

    $scope.Init = function () {
       
        const queryObj = $location.search();
        if (queryObj.patient_code && queryObj.patient_code !== '') {
            $scope.user_his.patient_code = queryObj.patient_code;
        }
        if (queryObj.phone && queryObj.phone !== '') {
            $scope.phone = queryObj.phone;
        }
        $scope.cash_in_source = "cash";
        $scope.resetSessionUsername();
        ConfigService.GetMoneyPerCredit(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.').ariaLabel('Cảnh báo').ok('Đóng'));
                if (err) { console.log(err); }
                return;
            }
            $scope.setFocus();
            $scope.money_per_credit = result.data.one_health_msg.money_per_credit;
        })
    }

    $scope.Init();

    $scope.setFocus = function () { angular.element(document.querySelector("#patientcode")).focus(); }
    $scope.MoneyChange = function (money) {
        $scope.errorminMax = false;
        if (money) { $scope.money = formatMoney(money); }
        let currentMoney = Number(formatStringNumber($scope.money));
        if (currentMoney < 1000 || currentMoney > 100000001) { $scope.errorminMax = true; }
        $scope.credit = Math.floor(currentMoney / $scope.money_per_credit);
    }

    $scope.Recharge = async function (evt) {
        $scope.submited = true;
        $scope.errorminMax = false;
        $scope.errorPhoneFormat = true;
        $scope.phoneRechargedStorgare = commonService.getLocalStorageByKey('phone-recharged') ? JSON.parse(commonService.getLocalStorageByKey('phone-recharged')) : {};

        evt.preventDefault();

        $scope.currentMoney = Number(formatStringNumber($scope.money));
        if ($scope.currentMoney < 1000 || $scope.currentMoney > 100000001) {
            $scope.errorminMax = true;
            return false;
        }
        if ($scope.phoneRechargedStorgare && $scope.phoneRechargedStorgare.username === $scope.phone && $scope.phoneRechargedStorgare.money === $scope.currentMoney) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản này đã được nạp tiền. Vui lòng đợi trong ' + commonService.convertToMinus(commonService.TIME_CLEAR_PHONE_RECHAGRE) + ' giây.').ariaLabel('Cảnh báo').ok('Đóng'));
            // Clear 
            commonService.setLocalStorageByKey('phone-recharged', JSON.stringify({}));
            return false;
        }

        if ($scope.credit === 0) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Credit nhận được hiện tại đang là 0.').ariaLabel('Cảnh báo').ok('Đóng'));
            return false;
        }

        if (!$scope.userInformation) {
            $scope.userInformation = await checkUsername($scope.phone);
        }
        if ($scope.userInformation && $scope.userInformation.length === 0) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('User này không tồn tại trong hệ thống.').ariaLabel('Cảnh báo').ok('Đóng'));
            return false;
        }

        $scope.errorPhoneFormat = new RegExp("^[0-9\-\+]{9,15}$").test($scope.phone);
        if (!$scope.errorPhoneFormat) { return false; }

        if (!$scope.mainForm.$valid) { return false; }
        if ($scope.mainForm.$valid) {
            $mdDialog.show({
                templateUrl: "client/views/manage_card/confirm_top_up.html",
                locals: {
                    user: $scope.user,
                    username: $scope.phone.toString(),
                    current_user: $scope.current_user,
                    current_profile: $scope.currentProfileCode,
                    currentMoney: $scope.currentMoney,
                    credit: $scope.credit,
                    userInformation: $scope.userInformation,
                    note: $scope.note,
                    cash_in_source: $scope.cash_in_source,
                    sources: $scope.sources
                },

                controller: function (scope, locals) {
                    // console.log(locals)
                    scope.user = locals.user;
                    scope.username = locals.username ? locals.username.toString() : "";
                    scope.current_profile = $scope.currentProfileCode,
                        scope.current_user = locals.current_user || "";
                    scope.currentMoney = locals.currentMoney;
                    scope.userInformation = locals.userInformation;
                    scope.credit = locals.credit;
                    scope.note = locals.note;
                    scope.cash_in_source = locals.cash_in_source
                    scope.sources = locals.sources;
                    scope.user_data = {
                        user: locals.user,
                        username: locals.username ? locals.username.toString() : "",
                        current_user: locals.current_user || "",
                        currentMoney: locals.currentMoney,
                        userInformation: locals.userInformation,
                        credit: locals.credit,
                        note: locals.note,
                        cash_in_source: locals.cash_in_source
                    }
                    scope.close = function () {
                        $mdDialog.hide();
                        // $scope.Reset();
                    };

                    //Confirm Function
                    scope.confirm = function () {
                        let currentProfile = null;
                        if (scope.current_profile) {
                            currentProfile = scope.user_data.userInformation.profiles.find(pro => pro.code == scope.current_profile)
                            scope.meta = { profile: currentProfile, source: 'hong_duc' }
                        }
                        $scope.phoneRechargedStorgare = commonService.getLocalStorageByKey('phone-recharged') ? JSON.parse(commonService.getLocalStorageByKey('phone-recharged')) : {};

                        if ($scope.phoneRechargedStorgare && $scope.phoneRechargedStorgare.username === $scope.phone && $scope.phoneRechargedStorgare.money === scope.currentMoney) {
                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản này đã được nạp tiền. Vui lòng đợi trong ' + commonService.convertToMinus(commonService.TIME_CLEAR_PHONE_RECHAGRE) + '  giây.').ariaLabel('Cảnh báo').ok('Đóng'));
                            return false;
                        } else {
                            let phoneRechargedValue = JSON.stringify({ username: scope.username, money: scope.currentMoney });
                            commonService.setLocalStorageByKey('phone-recharged', phoneRechargedValue)
                        }

                        TopupService.Topup(scope.user, scope.username.toString(), scope.currentMoney, scope.note, scope.cash_in_source, scope.meta, function (err, result) {
                            if (err || !result || !result.data || !result.data.result || result.data.result == "false") {
                                if (result.data && result.data.error) {
                                    if (result.data.error.code == "U010") {
                                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Số điện thoại không đúng.').ariaLabel('Cảnh báo').ok('Đóng'));
                                    }

                                    if (result.data.error.code === 'A001') {
                                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản không tồn tại.').ariaLabel('Cảnh báo').ok('Đóng'));
                                    }

                                    if (result.data.error.code === 'A002') {
                                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản không hợp lệ.').ariaLabel('Cảnh báo').ok('Đóng'));
                                    }
                                    $scope.resetSessionUsername();
                                    return false;
                                }
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi hệ thống. Vui lòng kiểm tra số tiền trước khi nạp tài khoản lại.').ariaLabel('Cảnh báo').ok('Đóng'));
                                if (err) { console.log(err); }
                                $scope.resetSessionUsername();
                                return false;
                            }
                            let resultTopup = result.data.one_health_msg;
                            if (!resultTopup) {
                                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Nạp tài khoản thất bại vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
                                $scope.resetSessionUsername();
                                return false;
                            }
                            let userInformation = scope.targetUser;
                            let username = scope.targetUser.username ? scope.targetUser.username : scope.targetUser.username2;
                            let dataExport = {
                                title: "Phiếu Thu",
                                code: resultTopup.cash_in && resultTopup.cash_in.invoiceCode ? resultTopup.cash_in.invoiceCode : '',
                                ammount: resultTopup.total_money || 0,
                                ammount_text: commonService.convertMoneyToText(resultTopup.total_money),
                                birthday: userInformation.birthday || '',
                                sex: userInformation.sex === 1 ? 'Nam' : 'Nữ',
                                username: username || "",
                                date: new Date(),
                                type: "Nạp tài khoản",
                                paymentMethod: Helper.ConvertValueMethod($scope.cash_in_source),
                                payment_method_vi: Helper.ConvertValueMethod(constants.cashInSource($scope.cash_in_source)),
                                render_qr: true,
                                creator: resultTopup.creator
                            }

                            if (currentProfile) {
                                dataExport.patient_code = currentProfile.his_profile.patient_code;
                                dataExport.name = currentProfile.name;
                            }

                            const checkAutoPayUrl = commonService.PREFIX_SERVER_URL + CHECK_AUTO_PAY_URL.replace(':user_id', scope.userInformation._id.toString());
                            $q.all([
                                CheckAutoPay(checkAutoPayUrl),
                                // SendSMS(resultTopup.total_money,username)
                            ]).then(function ([autoPay]) {
                                console.log(`Message AutoPay: ${JSON.stringify(autoPay)}`);
                                // console.log(`Message SendSMS: ${JSON.stringify(sendSMS)}`);
                            }).catch(err => { console.error(err) });
                            // CreateRequest(checkAutoPayUrl, 'GET').then(autoPayResult => {
                            //     console.log('autoPayResult:', autoPayResult)
                            // }).catch(autoPayError => {
                            //     console.error('autoPayError:', autoPayError)
                            // })
                            $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent('Nạp tài khoản ' + dataExport.username + ' thành công.').ariaLabel('Thông báo').ok('Xuất hoá đơn').cancel('Để sau')).then(async function () {

                                let exportURL = ACCOUNTING_EXPORT + "?";
                                let symbol = "";
                                let permission = commonService.getPermission() || [];

                                if (permission.indexOf('export-pdf-topup') === -1) {
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn không có quyền truy xuất hoá đơn').ariaLabel('Cảnh báo').ok('Đóng'));
                                }
                                for (let key in dataExport) { exportURL += symbol + key + "=" + dataExport[key]; symbol = "&"; }

                                exportURL += symbol + "oh_token=" + $localStorage.token;

                                window.open(exportURL);

                                // $scope.phone = "";
                                $scope.submited = false;
                                $scope.Reset();
                                $scope.mainForm.$setPristine();
                                $scope.resetSessionUsername();
                                return;
                            }, function () {
                                $mdDialog.hide();
                                $scope.submited = false;
                                $scope.Reset();
                                $scope.mainForm.$setPristine();
                                $scope.resetSessionUsername();
                                return;
                            });
                        })
                    }
                    Init();
                    function Init() {
                        AccountService.GetAccountByUserID($scope.userInformation._id, function (err, result) {
                            if (err || !result.data || !result.data.result || result.data.result == "false") {
                                if (err) {
                                    console.log(err);
                                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi tải dữ liệu tài khoản.').ariaLabel('Cảnh báo').ok('Đóng'));
                                }
                                return false;
                            }

                            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                                scope.accountBalance = result.data.one_health_msg[0].balance;
                                scope.targetUser = result.data.one_health_msg[0].user || {};
                            }
                        })
                    }
                }
            })
        }
    }
    $scope.Reset = function () {
        $scope.money = "0";
        $scope.credit = 0;
        $scope.phone = "";
        $scope.note = null;
        $scope.cash_in_source = "cash"
        $scope.patient_code = "";
        $scope.user_his = {};
        $scope.profiles = [];
        $scope.balance = 0;
        $scope.treatment_list = [];
        $scope.service = {
            prescription: {
                list: []
            },
            out_patient: {
                list: [],
                ticket_id: null,
                total_price: 0
            }
        }
    }

    $scope.ResetDataPattient = function(){
        $scope.treatment_list = [];
        $scope.service = {
            prescription: {
                list: []
            },
            out_patient: {
                list: [],
                ticket_id: null,
                total_price: 0
            }
        }
    }
    $scope.ResetUser = function () {
        $scope.autoAddMoney = false;
        $scope.selectedAction = 'noaction'
        $scope.selectedDistrict = null;
        $scope.selectedProvince = null;
        $scope.selectedWard = null;
        $scope.address = "";
        $scope.selPointType = 'royal_tea'
        // $scope.user = {
        //     sexStr : 'male'
        // }
        $scope.phone = "";
        // if(resetError){ $scope.errorHandle = null; $scope.errorHandleFindPhone = null; }
        $scope.name = "";
        $scope.add = false;
        $scope.amount = 0;
        $scope.invoiceCode = null;
        $scope.current_page = 1;
        $scope.customer = null;
        // $scope.existed = true;
    }
    $scope.FindUserName = function (patient_code_info, userProfile) {
        $scope.balance = 0;
        if (!$scope.phone) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Vui lòng nhập số điện thoại.').ariaLabel('Cảnh báo').ok('Đóng'));
            return;
        }
        $scope.profiles = [];
        let params = { oh_token: $localStorage.token };
        return $http({ url: FIND_USERNAME.replace(':username', $scope.phone), params: params, timeout: 10000 }).then(success => {
            let data = [];
            $scope.submited = false;

            if (success.data.result === "false") {
                $scope.ResetOutPatient();
                $scope.customer.relation = 'other';
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Không tìm thấy thông tin số điện thoại').ariaLabel('Cảnh báo').ok('Đóng'));
                // $scope.ResetUser();
                return;
            }
            data = commonService.Success(success);
            $scope.userInformation = data;
            $scope.user_id = data._id;
            if (!isNaN(data.balance) && data.balance) {
                $scope.balance = Helper.ConvertCurrency(data.balance);
            }

            if (!data.profiles || !data.profiles.length) {
                this.isShowExistedProfile = false;
                this.customer.relation = "other";
                $scope.profile = userProfile;
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Chưa có hồ sơ bệnh nhân. Vui lòng tạo mới hồ sơ.').ariaLabel('Cảnh báo').ok('Đóng'));
                return false;
            }
            let profile = {};
            let patient_code_data = '';
            let isMissingPatientCode = true;
            let isExistEqualPatientCode = false;

            $scope.profiles = data.profiles;

            for (let i = 0; i < data.profiles.length; i++) {
                let item = { ...data.profiles[i] } || data.profiles[i];
                let patient_code = item.his_profile && item.his_profile.patient_code ? item.his_profile.patient_code : null;
                if (patient_code) {
                    isMissingPatientCode = false
                }
                if (patient_code && patient_code_info && patient_code === patient_code_info) {
                    profile = item;
                    patient_code_data = item.code;
                    $scope.profile = item.code;
                    isExistEqualPatientCode = true;
                } else if (!isExistEqualPatientCode) {
                    profile = item;
                    patient_code_data = item.code;
                    $scope.profile = item.code;
                }
            }

            if (isMissingPatientCode) {
                $scope.profile = userProfile;
                profile = userProfile;
                setProfileInfo(profile, 'his');
                return;
            }
            setProfileInfo(profile, 'oh');
            if (profile && profile.his_profile && profile.his_profile.patient_code) {
                getServiceInfo(profile.his_profile.patient_code, profile.code)
            }
            // $scope.getService('',patient_code_data);
            // setProfileInfo(profile, 'oh');
        }, function () {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản chưa có thông tin - yêu cầu nhập đầy đủ thông tin bệnh nhân trước khi thực hiện nạp tiền.').ariaLabel('Cảnh báo').ok('Đóng'));
        }).catch(err => {
            console.error('[$scope.FindUserName] fail with error: ', err)
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tài khoản chưa có thông tin - yêu cầu nhập đầy đủ thông tin bệnh nhân trước khi thực hiện nạp tiền.').ariaLabel('Cảnh báo').ok('Đóng'));
        })
    }
    $scope.QrCodeScanner = function () {
        $scope.ResetDataPattient()
        if ($scope.permission.indexOf('get-patient-info') === -1) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Người dùng chưa có quyền thực hiện hành động này.').ariaLabel('Cảnh báo').ok('Đóng'));
            return;
        }
        if (!$scope.user_his.patient_code) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Vui lòng nhập mã bệnh nhân.').ariaLabel('Cảnh báo').ok('Đóng'));
            return;
        }
        $scope.setFocus();
        let patient_code = $scope.user_his.patient_code;

        $scope.phone = "";
        if (patient_code && patient_code.length > 9) {
            let dataQrCode = JSON.parse(JSON.stringify(patient_code)).split("|");
            if (dataQrCode && dataQrCode.length === 0) {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Invalid QR Code').ariaLabel('Cảnh báo').ok('Đóng'));
                return;
            }
            patient_code = dataQrCode[1];
        }
        let params = { source: 'hong_duc', patient_code: patient_code, oh_token: $localStorage.token };

        $scope.profiles = [];

        return $http({ url: FIND_HIS_CODE, params: params, method: 'GET', timeout: 10000 }).then(res => {
            if (res.data.result === "false") {
                let textError = res.data && res.data.error && res.data.error.message ? res.data.error.message : "Không tìm thấy thông tin ở bệnh nhân. Vui lòng thử lại.";
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
                $scope.ResetOutPatient();
                $scope.ResetUser();
                return false;
            }
            let data = commonService.Success(res).one_health_msg || {};
            if (!data) {
                $scope.user_his.patient_code = null;
                return false;
            }
            // $scope.customer = data;

            setProfileInfo(data, 'his');
            $scope.existed = !data.existed;
            if (data.existed === true) {
                $scope.phone = "";
                if (data.username && typeof (data.username) === "string") {
                    $scope.phone = data.username.replace(/\D+/gi, '');
                }
            } else {
                $scope.isEditNumberphone = false;
            }
            $scope.errorHandleFindPhone = { type: 'success', message: "Tìm kiếm thành công." }
            $scope.errorHandle = null;
            $scope.errorHandleFindPhone = null;
            params = { patient_code: patient_code, oh_token: $localStorage.token };
            if ($scope.phone) {
                $scope.FindUserName(patient_code, data);
            }
            else {
                $scope.getService('', patient_code);
            }
        }, function () {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Không tìm thấy thông tin ở bệnh nhân. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));
        })
    }
    $scope.CreateUser = function () {
        var birthday = angular.element("#userBirthday").val();

        if (!$scope.userForm.$valid)

            return $scope.errorHandle = { type: 'error', message: 'Vui lòng điền đủ các thông tin.' }

        var user = $scope.customer;
        var dataReq = {
            username: user.username,
            name: user.name,
            sex: user.sexStr === 'male' ? 1 : 2,
            device_source: "WEB"
        }

        if (birthday != "" && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(birthday)) {
            dataReq.birthday = new Date(moment(birthday, 'DD/MM/YYYY'));
        }

        dataReq.province = $scope.selectedProvince;
        dataReq.district = $scope.selectedDistrict;
        dataReq.ward = $scope.selectedWard;
        dataReq.address = $scope.address;
        SuccessSave(dataReq, user);
    }

    $scope.CreateProfile = function () {
        let birthday = angular.element("#userBirthday").val();

        if (!this.customer) {
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Hồ sơ cá nhân').ariaLabel('Cảnh báo').ok('Đóng'));
        }
        let user = this.customer;
        let dataReq = {
            user: this.user_id,
            name: user.name,
            sex: user.sexStr,
            relationship: user.relation,
            device_source: "WEB",
            phone: user.username,
            his_profile: {
                patient_code: user.patient_code
            },
            names: [user.name],
            location: {
                province: this.selectedProvince || null,
                district: this.selectedDistrict || null,
                address: this.address || "",
                ward: this.selectedWard || null
            },
        }

        if (birthday != "" && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(birthday)) {
            dataReq.birthday = new Date(moment(birthday, 'DD/MM/YYYY'));
        }

        // Save 
        $http({
            url: CREATE_PROFILE,
            method: 'POST',
            data: { one_health_msg: dataReq },
            json: true
        }).then(success => {
            var data = commonService.Success(success);
            if (data) { return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Tạo thông tin bênh nhân thành công.`).ariaLabel('Cảnh báo').ok('Đóng')); }
        }).catch(err => { return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`${err}`).ariaLabel('Cảnh báo').ok('Đóng')); })
    }
    $scope.searchProvince = function (text) {
        //alert(text);
        var params = { search: text }
        $scope.selectedDistrict = null;
        $scope.selectedWard = null;
        return $http({
            url: SEARCH_PROVINCE,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })
    }
    $scope.SearchDistrict = function (text) {
        //alert(text);
        var params = {
            search: text
        }

        $scope.selectedWard = null;
        if ($scope.selectedProvince)
            params.province_id = $scope.selectedProvince.province_id;
        return $http({
            url: SEARCH_DISTRICT,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })

    }
    $scope.SearchWard = function (text) {
        //alert(text);
        var params = { search: text }
        if ($scope.selectedDistrict)
            params.district_id = $scope.selectedDistrict.district_id;
        return $http({
            url: SEARCH_WARD,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })
    }
    $scope.closeNewUser = function () {
        $scope.customer = null;
    }

    $scope.profileChange = function (newProfileCode) {
        try {
            const newProfile = $scope.profiles.find(profileItem => profileItem && profileItem.code && profileItem.code === newProfileCode);
            if (!newProfile) {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm profile. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));
                return;
            }
            setProfileInfo(newProfile, 'oh');
            const checkBeforeGetServices = newProfile.his_profile && newProfile.his_profile.patient_code && newProfile.code;
            if (checkBeforeGetServices === false) {
                console.error('Không tìm thấy patient_code của HIS hoặc profile code => không thể lấy danh sách dịch vụ !')
                return;
            }
            getServiceInfo(newProfile.his_profile.patient_code, newProfile.code)
        } catch (error) {
            console.error('[profileChange] fail with error: ', error)
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm profile. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));
        }
    }

    $scope.getHowToUse = function (presItem) {
        let result = `
        ${presItem.morning || 0}\n
        ${presItem.noon || 0}\n
        ${presItem.afternoon || 0}\n
        ${presItem.evening || 0}
      `;
        return result;
    }

    function _getTotalEachPresDetail(presDetailItem) {
        const totalNumber = presDetailItem.quantity_num && !isNaN(parseInt(presDetailItem.quantity_num)) ? parseInt(presDetailItem.quantity_num) : 0;
        const pricePerOne = presDetailItem.price && !isNaN(parseFloat(presDetailItem.price)) ? parseFloat(presDetailItem.price) : 0;
        return pricePerOne * totalNumber
    }

    $scope.getPresItemTotal = function (presItem) {
        return _getTotalEachPresDetail(presItem).toLocaleString();
    }

    $scope.totalAmountToPayPres = function (presRecord) {
        const isValid = presRecord && presRecord.detail && presRecord.detail.prescription_item instanceof Array && presRecord.detail.prescription_item.length > 0;
        if (isValid === false) {
            return 0
        }
        const totalAmount = presRecord.detail.prescription_item.reduce((rs, presDetail) => {
            rs += _getTotalEachPresDetail(presDetail)
            return rs;
        }, 0);
        return totalAmount.toLocaleString();
    }

    const getServiceInfo = function (patientCode, profileCode) {
        $scope.service = {
            prescription: {
                list: []
            },
            out_patient: {
                list: [],
                ticket_id: null,
                total_price: 0
            }
        }
        return $http({ url: FIND_HIS_SERVICE.replace(":id", patientCode) + `?profile_code=${profileCode}`, headers: { oh_token: $localStorage.token }, method: 'GET' }).then(res => {
            try {
                let data = commonService.Success(res) || {};
                const resultStatus = res.data.result;
                console.log('data', data);
                const { pres_list, out_patient ,in_patient , patient_info } = data;
              
                if (resultStatus !== true && resultStatus !== 'true') {
                    console.error('response from server: ', res);
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm profile. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));
                    return;
                }
                // pres list handle
                const presListCheck = pres_list && pres_list.length > 0
                if (presListCheck) {
                    $scope.service.prescription.list = [...pres_list];
                }
                // out patient handle;
                const outPatientCheck = out_patient && out_patient.group_detail instanceof Array && out_patient.group_detail.length > 0
                if (outPatientCheck) {
                    $scope.service.out_patient.ticket_id = out_patient.ticket_id || ''
                    $scope.service.out_patient.total_price = out_patient.total_price || 0
                    out_patient.group_detail.forEach(groupItem => {
                        const groupName = groupItem.name;
                        const groupTotalPrice = groupItem.total_amount || 0;
                        const groupItemIsValid = groupItem.items instanceof Array && groupItem.items.length > 0;
                        if (groupItemIsValid) {
                            const outputGroup = groupItem.items.map(groupItemData => ({
                                group_name: groupName,
                                group_total_price: groupTotalPrice,
                                name: groupItemData.vi_name,
                                unit: groupItemData.unit,
                                quantity: groupItemData.quantity,
                                price: groupItemData.total_price
                            }))
                            const beforeArr = $scope.service.out_patient.list || [];
                            $scope.service.out_patient.list = [...beforeArr].concat(outputGroup);
                        }
                    })
                }

                // in patient handle
                const inPatientCheck = in_patient && in_patient.treatment_list instanceof Array && in_patient.treatment_list.length > 0
                if (inPatientCheck){
                    $scope.treatment_list = in_patient.treatment_list
                }

                $scope.patient_info = patient_info;
            } catch (error) {
                console.error('Some thing went wrong with error: ', error)
            }
        }).catch(err => {
            console.error('[getServiceInfo] fail with error: ', err);
        })
    }

    $scope.getService = async function (code, patient_code_info) {
        if ($scope.profiles && $scope.profiles.length === 0) {
            $scope.out_patients = [];
            $scope.total_money = 0;
            return;
        }

        for (let i = 0; i < $scope.profiles.length; i++) {
            let item = $scope.profiles[i];
            let patient_code = item.his_profile && item.his_profile.patient_code ? item.his_profile.patient_code : null;
            $scope.out_patients = [];
            $scope.total_money = 0;

            if (code === item.code || patient_code_info === patient_code) {
                $scope.user_his.patient_code = patient_code;
                setProfileInfo(item);

                $http({ url: FIND_HIS_SERVICE.replace(":id", patient_code), headers: { oh_token: $localStorage.token }, method: 'GET' }).then(res => {
                    let data = commonService.Success(res) || {};

                    if (res.data.result === 'false') {
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm profile. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));
                    }
                    if (!data.patient_info) { $scope.ResetUser(); }
                    if (!data || (!data.out_patient) || (!data.out_patient.summary) || (data.out_patient.summary.length === 0) || (!data.out_patient.summary[0].group_detail)) {
                        $scope.ResetOutPatient();
                        return false;
                    }

                    if (data && (data.out_patient) && (data.out_patient.summary) && (data.out_patient.summary.length !== 0) && (data.out_patient.summary[0].group_detail)) {
                        let group_detail = data.out_patient.summary[0].group_detail;
                        for (let i = 0; i < group_detail.length; i++) {
                            const detail = group_detail[i];
                            for (let j = 0; j < detail.items.length; j++) {
                                const item = detail.items[j];
                                $scope.out_patients.push({
                                    name: detail.name,
                                    total_money: item.total_price,
                                    service_name: item.vi_name,
                                    unit: item.unit,
                                    quantity: item.quantity
                                })
                                $scope.total_money += item.total_price;
                            }
                        }
                    }


                }).catch(err => {
                    console.log(err);
                    return false;
                })

            }
        }
    }

    $scope.ResetOutPatient = function () { $scope.out_patients = null; }
    $scope.AutoPay = function () {
        if (!$scope.customer) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Vui lòng chọn thông tin bệnh nhân trước khi thanh toán tự động').ariaLabel('Cảnh báo').ok('Đóng'));
            return false;
        }

        $mdDialog.show({
            templateUrl: "client/views/manage_card/confirm_auto_pay.html",
            locals: {
                customer: $scope.customer,
            },

            controller: function (scope, locals) {
                scope.customer = locals.customer;
                scope.isCreated = false;
                scope.isActivce = false;

                scope.init = function () {
                    // console.log(scope.customer )
                    isActiveAutoPay(scope.customer);
                }

                scope.autoPay = function () {
                    let dataReq = {
                        "one_health_msg": {
                            "user_id": scope.customer.user_id,
                            "profile_id": scope.customer.profile_id,
                            "patient_code": scope.customer.patient_code,
                            "source": "hong_duc",
                            "is_active": true
                        }
                    }

                    $http({ url: AUTO_PAY_CONFIG_URL, method: 'POST', data: dataReq }).then((success) => {
                        if (success.data.result == false) {
                            let textError = success.data.error && success.data.error.message ? success.data.error.message : "Tạo thanh toán tự động. Vui lòng thử lại;"
                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
                            return false;
                        }
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Thanh toán tự động tài khoản thành công`).ariaLabel('Cảnh báo').ok('Đóng'));
                        $mdDialog.hide();
                        if (scope.customer && scope.customer.user_id) {
                            AutoPayByUserID(scope.customer.user_id)
                        }

                    });
                }

                scope.lockAutoPay = function () {
                    let dataReq = {
                        "one_health_msg": {
                            "user_id": scope.customer.user_id,
                            "profile_id": scope.customer.profile_id,
                            "patient_code": scope.customer.patient_code,
                            "source": "hong_duc",
                            "is_active": false
                        }
                    }
                    $http({ url: AUTO_PAY_CONFIG_URL, method: 'PUT', data: dataReq }).then((success) => {
                        if (success.data.result == false) {
                            let textError = success.data.error && success.data.error.message ? success.data.error.message : "Khoá thanh toán tự động. Vui lòng thử lại;"
                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
                            return false;
                        }
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Khoá thanh toán tự động tài khoản thành công`).ariaLabel('Cảnh báo').ok('Đóng'));
                        $mdDialog.hide();
                    });
                }

                scope.unlockedAutoPay = function () {
                    let dataReq = {
                        "one_health_msg": {
                            "user_id": scope.customer.user_id,
                            "profile_id": scope.customer.profile_id,
                            "patient_code": scope.customer.patient_code,
                            "source": "hong_duc",
                            "is_active": true
                        }
                    }
                    $http({ url: AUTO_PAY_CONFIG_URL, method: 'PUT', data: dataReq }).then((success) => {
                        if (success.data.result == false) {
                            let textError = success.data.error && success.data.error.message ? success.data.error.message : "Mở khoá thanh toán tự động. Vui lòng thử lại;"
                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
                            return false;
                        }
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Mở khoá thanh toán tự động tài khoản thành công`).ariaLabel('Cảnh báo').ok('Đóng'));
                        $mdDialog.hide();
                        if (scope.customer && scope.customer.user_id) {
                            AutoPayByUserID(scope.customer.user_id)
                        }
                    });
                }

                function isActiveAutoPay(customer) {
                    $http({ url: AUTO_PAY_CONFIG_URL, method: 'GET', params: { "user_id": customer.user_id, "profile_id": customer.profile_id, "patient_code": customer.patient_code, "source": "hong_duc", } }).then((success) => {
                        if (success.data.result == false) {
                            let textError = success.data.error && success.data.error.message ? success.data.error.message : "Tạo thanh toán tự động. Vui lòng thử lại;"
                            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
                            return false;
                        }
                        let result = commonService.Success(success);
                        if (result.data && result.data.length !== 0) {
                            scope.isActivce = result.data[0].is_active;
                            scope.isCreated = true;
                        } else {
                            scope.isCreated = false;
                        }
                    });
                }

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init();
            }
        })

        // $mdDialog.show($mdDialog.confirm().title('Thông báo').textContent(`Bạn có muốn tài khoản ${$scope.customer.username} thanh toán tự động`).ariaLabel('Thông báo').ok('Đồng ý').cancel('Để sau')).then(async function () {
        //     let exportURL = "";
        //     let symbol = "";
        //     let dataReq = {
        //         "one_health_msg": {
        //             "user_id": $scope.customer.user_id,
        //             "profile_id": $scope.customer.profile_id,
        //             "patient_code": $scope.customer.patient_code,
        //             "source": "hong_duc",
        //             "is_active": true
        //         }
        //     }
        //     $http({ url: "http://localhost:3030/auto-pay-service-config",method: 'POST',data: dataReq }).then( async (success) => {
        //         if (success.data.result == false) {
        //             let textError = success.data.error && success.data.error.message ? success.data.error.message : "Lỗi thanh toán tự động. Vui lòng thử lại;"
        //             $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(textError).ariaLabel('Cảnh báo').ok('Đóng'));
        //             return false;
        //         }
        //         // let data = commonService.Success(success);
        //         $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(`Thanh toán tự động tài khoản thành công`).ariaLabel('Cảnh báo').ok('Đóng'));
        //     });
        //     return;
        // }, function () {
        //     $mdDialog.hide();
        //     $scope.submited = false;
        //     $scope.Reset();
        //     return;
        // });
    }

    $scope.searchDetailTreatment = function (treatment){
        $http({
            url : SEARCH_TREATMENT,
            method : 'GET',
            params : {
                patientId : $scope.patient_info.patient_id,
                checkInOutRecordId : treatment.check_in_out_hospital_record_id
            }
        }).then(suc =>{
            let data = commonService.Success(suc);
            if (data){
                let index = $scope.treatment_list.findIndex(i => i.check_in_out_hospital_record_id == treatment.check_in_out_hospital_record_id);
                $scope.treatment_list[index].detail = data
            }
        })
    }

    $scope.PaymentImmediately = function (customer, action, meta) {

        let data = {
            patient_code: customer.patient_code,
            action: action,
            phone: $scope.phone
        }

     
        switch (action) {
            // Ngoại trú
            case 'confirm_service':
                $http({
                    url: PAYMENT_HOSPITAL,
                    method: 'POST',
                    data: data
                }).then(suc => {
                    if (suc.data.result && !suc.data.error){
                        alert('Thanh toán thành công')
                        $scope.QrCodeScanner();
                    }else 
                        alert(`${suc.data.error.message}`)
                })
                break;
            // Toa thuốc
            case 'pay_pres':
                $http({
                    url: PAYMENT_HOSPITAL,
                    method: 'POST',
                    data: data
                }).then(suc => {
                    if (suc.data.result){
                        // Delay 3s to refesh data
                        if (suc.data.result && !suc.data.error){
                            alert('Thanh toán thành công')
                            $scope.QrCodeScanner();
                        }else 
                            alert(`${suc.data.error.message}`)
                    }
                       
                })
                break;
            case 'noi_tru':
                var mdModal = $mdDialog.show({
                    templateUrl: 'client/views/manage_card/confirm_boarding_pay.html',
                    locals: {
                        data: data
                    },
                    controller: function (scope, locals) {
                        let dataReq = locals.data || {};
                        scope.close = function () {
                            $mdDialog.hide();
                        }

                        scope.init = function () {
                            
                        }

                        scope.moneyChange = function (money){
                            scope.amount_suggest = formatMoney(money)
                        }

                        scope.submit = function () {
                            dataReq.amount_suggest = formatStringNumber(scope.amount_suggest);
                            console.log(dataReq)
                            $http({
                                url: PAYMENT_HOSPITAL,
                                method: 'POST',
                                data: dataReq
                            }).then(suc => {
                                if (suc.data.result){
                                    // Delay 3s to refesh data
                                    if (suc.data.result && !suc.data.error){
                                        alert('Thanh toán thành công')
                                        $scope.QrCodeScanner();
                                    }else 
                                        alert(`${suc.data.error.message}`)
                                        scope.close();
                                }       
                            })
                        }
                    }
                })
                break;
            case 'thanh_toan_xuat_vien':
                $http({
                    url: PAYMENT_HOSPITAL,
                    method: 'POST',
                    data: data
                }).then(suc => {
                    if (suc.data.result){
                        // Delay 3s to refesh data
                        if (suc.data.result && !suc.data.error){
                            alert('Thanh toán thành công')
                            $scope.QrCodeScanner();
                        }else 
                            alert(`${suc.data.error.message}`)
                    }
                       
                })



         
        }
    }
    function setProfileInfo(data, type) {
        let phone = "";
        let patient_code = "";
        let sex = "female";
        let birthday = '';
        if (data.phone) { phone = data.phone; }
        else if (data.username) { phone = data.username; }
        else {
            if (data.phones) { phone = data.phones[0]; }
        }
    }

    function _getPhoneNumber(data) {
        if (data && data.phone) {
            return data.phone
        } else if (data && data.username) {
            return data.username
        } else if (data && data.phones instanceof Array && data.phones[0]) {
            return data.phones[0]
        }
        return ''
    }

    function _getPatientCode(data) {
        if (data && data.his_profile && data.his_profile.patient_code) {
            return data.his_profile.patient_code
        } else if (data && data.patient_code) {
            return data.patient_code
        }
        return ''
    }

    function _getSex(data) {
        if (data && data.sex && isNaN(data.sex)) {
            return data.sex;
        } else if (data && data.sex && !isNaN(data.sex)) {
            return data.sex === 1 ? 'male' : 'female'
        }
        return 'female'
    }

    function _getBirthday(data, type) {
        try {
            if (type === 'his') {
                return moment(data.birthday, 'DD/MM/YYYY').format('DD/MM/YYYY');
            }
            return moment(new Date(data.birthday).getTime()).format('DD/MM/YYYY')
        } catch (error) {
            return ''
        }
    }

    function setProfileInfo(profileData, isHisDateFormat) {
        if (!profileData) { return false; }
        $scope.currentProfileCode = profileData.code || ''
        let phone = _getPhoneNumber(profileData);
        let patient_code = _getPatientCode(profileData);
        let sex = _getSex(profileData);
        let birthday = _getBirthday(profileData, isHisDateFormat);

        $scope.customer = {
            profile_id: profileData ? profileData._id : "",
            user_id: profileData ? profileData.user : "",
            name: profileData ? profileData.name : "",
            username: phone || "",
            patient_code: patient_code || "",
            birthday: birthday || "",
            sexStr: sex || "",
            relation: profileData ? profileData.relationship : ""
        };
        $scope.user_his.patient_code = patient_code;
        if (profileData.location) {
            $scope.selectedDistrict = profileData.location.district ? profileData.location.district : '';
            $scope.selectedProvince = profileData.location.province ? profileData.location.province : '';
            $scope.selectedWard = profileData.location.ward ? profileData.location.ward : '';
            $scope.address = profileData.location && profileData.location.address ? profileData.location.address : '';
        } else {
            $scope.selectedDistrict = profileData.district || '';
            $scope.selectedProvince = profileData.province || '';
            $scope.selectedWard = profileData.ward || '';
            $scope.address = profileData.address || "";
        }
    }
    function formatMoney(money) {
        return money.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    }
    function formatStringNumber(money) {
        if (!money) { return '0' };
        return money.replace(/,/g, "");
    }
    function checkUsername(username) {
        try {
            return new Promise((relsove) => {
                return $http({ url: FIND_USERNAME.replace(':username', username), params: { oh_token: $localStorage.token } }).then(success => {
                    let data = [];
                    if (success.data.result === "false") {
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Không tìm thấy thông tin mã bệnh nhân').ariaLabel('Cảnh báo').ok('Đóng'));
                        $scope.ResetOutPatient();
                        $scope.ResetUser();
                        return relsove();
                    }
                    data = commonService.Success(success);
                    relsove(data);
                }).catch(err => {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm thông tin người dùng.').ariaLabel('Cảnh báo').ok('Đóng'));
                    relsove();
                })
            })
        } catch (error) {
            $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi tìm kiếm thông tin người dùng.').ariaLabel('Cảnh báo').ok('Đóng'));
            relsove();
        }

    }
    function SuccessSave(dataReq, his_customer) {
        console.log("SuccessSave dataReq:" + JSON.stringify(dataReq));
        var params = { no_location: false, no_profile: false };
        $http({ url: CREATE_USER, method: 'POST', params: params, data: dataReq }).then(async (success) => {
            var data = commonService.Success(success, true);
            if (success.data.result == 'false') { return $scope.errorHandle = { type: 'error', message: 'Vui lòng kiểm tra lại dử liệu.' } }
            if (data) {
                let userdata = {
                    name: dataReq.name,
                    sex: dataReq.sex,
                    birthday: moment(new Date(data.birthday)).format('DD/MM/YYYY'),
                    last_name: data.last_name,
                    first_name: data.first_name,
                    location: {
                        province: dataReq.province || null,
                        district: dataReq.district || null,
                        address: dataReq.address || "",
                        ward: dataReq.ward || null
                    },
                    phones: [dataReq.username],
                    names: [dataReq.name],
                    patient_code: $scope.user_his.patient_code
                }
                let updateProfileOnwer = await UpdateOwnerProfile(userdata, data._id);
                if (!updateProfileOnwer) { $scope.errorHandle = { type: 'error', message: 'Lỗi tạo thông tin người dùng.' } }
                $scope.ResetUser();
                $scope.existed = true;
                $scope.profiles = [updateProfileOnwer];
                $scope.currentProfileCode = updateProfileOnwer.code;
                $scope.customer = {
                    profile_id: updateProfileOnwer._id,
                    user_id: data._id,
                    name: updateProfileOnwer.name,
                    username: data.username,
                    patient_code: updateProfileOnwer.his_profile && updateProfileOnwer.his_profile.patient_code ? updateProfileOnwer.his_profile.patient_code : "",
                    birthday: data.birthday ? moment(new Date(data.birthday)).format('DD/MM/YYYY') : "",
                    sexStr: data.sex,
                    relation: updateProfileOnwer.relationship
                };
                for (let i = 0; i < $scope.profiles.length; i++) {
                    let item = $scope.profiles[i];
                    let patient_code = item.his_profile && item.his_profile.patient_code ? item.his_profile.patient_code : '';
                    let infomation = '';
                    if (item.name && patient_code) {
                        infomation = item.his_profile.patient_code + ' - ' + item.name;
                    } else if (item.name) {
                        infomation = item.name;
                    } else if (patient_code) {
                        infomation = item.his_profile.patient_code;
                    }
                    item.infomation = infomation;
                }
                $scope.profile = updateProfileOnwer.code;
                // if (data.profiles && data.profiles.length !== 0) {
                //     $scope.profiles = data.profiles;
                //     let profile = data.profiles[0];
                //     $scope.profile = profile.code;
                //     
                // }

                $scope.patient_code = his_customer.patient_code;
                $scope.phone = his_customer.username;
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Tạo thông tin người dùng thành công.').ariaLabel('Cảnh báo').ok('Đóng'));
                // $scope.errorHandle = { type: 'success', message: 'Lưu thành công.' }
                // $scope.ResetUser();
            }
        })
    }

    function UpdateOwnerProfile(userdata, _id) {
        return new Promise((relsove) => {
            try {
                if ($scope.permission.indexOf('update_onwer_profile') === -1) {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('User chưa có quyền cập nhật thông tin người dùng.').ariaLabel('Cảnh báo').ok('Đóng'));
                    return relsove();
                }

                if (!userdata) { relsove(); }
                let url = UPDATE_OWNER_PROFILE.replace(':id', _id);

                $http({ url: url, method: 'PUT', data: userdata }).then(success => {
                    let data = commonService.Success(success, true);
                    if (success.data.result == 'false') { return $scope.errorHandle = { type: 'error', message: 'Vui lòng kiểm tra lại dử liệu.' } }
                    if (data) { return relsove(data); }
                })
            } catch (error) {
                $scope.errorHandle = { type: 'error', message: 'Vui lòng kiểm tra lại dử liệu.' };
                console.error(error);
            }

        })
    }

    function CheckAutoPay(url = "") {
        return $http({ url, method: 'GET' }).then(result => {
            return result;
        })
    }

    function SendSMS(credit, phone) {
        let bodyData = {
            one_health_msg: {
                key_replace: [
                    {
                        key: "CREDIT",
                        value: credit
                    }
                ],
                key: "TOP_UP",
                phone: phone,
                token: $localStorage.token
            }
        }
        return $http({ url: SEND_SMS, method: "POST", data: bodyData }).then(success => {
            if (success.data.result === "false") {
                console.log("Lỗi gửi sms")
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi gửi sms').ariaLabel('Cảnh báo').ok('Đóng'));
                return false;
            }
            return success
        })
    }

    function CreateRequest(url, method, data) {
        return new Promise((resolve, reject) => {
            return $http({
                url,
                method,
                params: { oh_token: $localStorage.token },
                data
            }).then(result => {
                resolve(result)
            }).catch(error => {
                reject(error)
            })
        })
    }

    function AutoPayByUserID(userid) {
        try {
            let checkAutoPayUrl = commonService.PREFIX_SERVER_URL + CHECK_AUTO_PAY_URL.replace(':user_id', userid.toString());
            $q.all([
                CheckAutoPay(checkAutoPayUrl),
                // SendSMS(resultTopup.total_money,username)
            ]).then(function ([autoPay]) {
                console.log(`Message AutoPay: ${JSON.stringify(autoPay)}`);
                // console.log(`Message SendSMS: ${JSON.stringify(sendSMS)}`);
            }).catch(err => { console.error(err) });
        } catch (ex) {
            console.error(ex)
        }
    }

});

