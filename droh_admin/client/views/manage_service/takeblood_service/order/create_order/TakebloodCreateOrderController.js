var GET_BY_PHONE = '/users/phones/:phone'
var CREATE_USER = '/users/no_password';
var CREATE_PROFILE = "/profiles"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var GET_LIST_TAKEBLOOD_SERVICE = "/healthService/find-list";
var CHECK_PROMOTION = "/order/price_register";
var CREATE_ORDER = "/order"
var CREATE_TAKEBLOOD_ORDER = "/takeblood/order"
var APPLY_PROMOTION = "/api/exchange/apply/promotion";
var SERIES_EXAM = "/series_exam";
var LIST_SERVICE = "/services/v1/list";
var CHECK_PRICE_PARACLINICAL = "/paraclinical/check-price";
var CREATE_LIST_PARACLINICAL = "/paraclinical/create-list";
var CHECK_SERVICE_REGISTED = "/order/service/check-registed";
var CHECK_AND_GET_SCHEDULE_DATE = "/takeblood/order/times";
angular.module("myApp").controller("TakebloodCreateOrderController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService, $localStorage, $storageService) {
    $scope.root = $localStorage.isRoot
    $scope.permission = $storageService.getSessionStorage('permission_by_user');
    $scope.allow = {
        create_service: true,
        create_paraclinical: false
    }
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
        }
    ]

    $scope.preventEditProfile = false;
    $scope.countPara = 0;
    $scope.total = 0;
    $scope.pickup_location = {
        address: '32/2, Thống nhất, Gò vấp, Hồ Chí Minh.',
        lat: '10.832960',
        lng: '106.664639',
        accuracy:0
    };

    $scope.pickup_time = {
        date: moment().add(1, 'd'),
        times: [],
        time:""
    }

    $scope.current_hour = moment().format('HH:MM');

    $scope.init = function () {
        SearchHealthService();
        $scope.checkSchedule();
    }

    $scope.checkSchedule = function() {
        $scope.errorTimeHandle = null;
        $scope.pickup_time.times = [];
        $scope.is_current_day = moment().format('YYYY-MM-DD') == moment($scope.pickup_time.date).format('YYYY-MM-DD') ? true : false;
        console.log("$scope.is_current_day", $scope.is_current_day);
         $http({
            url: CHECK_AND_GET_SCHEDULE_DATE,
            params: {appoint_date: $scope.pickup_time.date},
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            if(!success.data.result || success.data.result =="false"){
                return $scope.errorTimeHandle = {
                    type: 'error',
                    message: success.data.error.message
                }
            }
            $scope.pickup_time.times = data;
        })
    }

    $scope.chooseTime = function(time) {
        $scope.pickup_time.time = time;
    }

    function SearchHealthService() {
        var params = {
            categoryType:"take_blood",
            status:1
        }

        return $http({
            url: GET_LIST_TAKEBLOOD_SERVICE,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            console.log(JSON.stringify(data));
            $scope.listService = data;
        })
    }

    function calculatorService() {
        //alert("listRegServiceIds ")
        var listRegServiceIds = []
        $scope.listChkServiceIds.forEach(item => {
            if (angular.element('#chk_' + item).prop('checked')) {
                listRegServiceIds.push(item);
            }
        })

        var params = {
            services_reg: JSON.stringify(listRegServiceIds),
            app_service_id: $scope.selectedHealthService._id,
            payment: 'postpaid',
            user: $scope.user._id
        }

        if ($scope.selectedProfile){
            params.profile = $scope.selectedProfile._id
        }

        // if ($scope.order.invoice.promotion)
        //     params.promotion = $scope.order.invoice.promotion._id;
        $http({
            url: commonService.PREFIX_SERVER_URL + CHECK_PROMOTION,
            method: "GET",
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            if (data) {
                console.log(JSON.stringify(data));
                
                if (data.popup && data.popup.warning){
                    if(!confirm(data.popup.msg)){
                        return
                    }
                }
                $scope.countPara = listRegServiceIds.length;
                $scope.total = data.payment;
                $scope.services = data.services.filter(service => {
                    var index = listRegServiceIds.indexOf(service.service_id)
                    if (index == -1)
                        return false
                    return true;
                });

            }
        })


    }

    $scope.searchHealthService = function(text){
        if(text == "") return $scope.listService;
        return $scope.listService.filter(service => service.title.indexOf(text) > -1);
    }

    function ResetService() {
        $scope.chkAllService = false;
        $scope.listChkServiceIds = []
        $scope.services = []
        $scope.countPara = 0;
        $scope.total = 0;
    }

    $scope.findUser = function (selectedProfile) {
        if (!$scope.phone || $scope.phone == "")
            return $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Bạn phải nhập số điện thoại!')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));

        $http({
            url: GET_BY_PHONE.replace(':phone', $scope.phone),
            method: 'GET',
            params: {
                get_profile: true
            }
        }).then(success => {
            var data = commonService.Success(success, true);
            $scope.preventEditProfile = false;
            //console.log(JSON.stringify(success) );

            if (success.data.error && success.data.error.name == 'IDInvalid') {
                // if not have user
                return $mdDialog.show({
                    templateUrl: '/client/views/manage_service/order_service/create_order/popup_find.html',
                    locals: {
                        phone: $scope.phone
                    },
                    controller: function (scope, locals) {
                        scope.phone = locals.phone
                        scope.init = function () {
                            scope.sex = '';
                        }
                        scope.searchProvince = function (text) {
                            //alert(text);
                            var params = {
                                search: text
                            }


                            scope.selectedDistrict = null;
                            scope.selectedWard = null;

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


                        scope.SearchDistrict = function (text) {
                            //alert(text);
                            var params = {
                                search: text
                            }

                            scope.selectedWard = null;
                            if (scope.selectedProvince)
                                params.province_id = scope.selectedProvince.province_id;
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

                        scope.SearchWard = function (text) {
                            //alert(text);
                            var params = {
                                search: text
                            }
                            if (scope.selectedDistrict)
                                params.district_id = scope.selectedDistrict.district_id;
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

                        scope.save = function () {
                            var dateUserBirthday = angular.element("#dateUserBirthday").val();

                            if (scope.sex == ""){
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Bạn chưa chọn giới tính'
                                }
                            }
                            if (!scope.userForm.$valid || dateUserBirthday.trim() == "")
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Bạn chưa điền đủ thông tin'
                                }

                            var birthday = commonService.formatTime(angular.element('#dateUserBirthday').val(), 'DD/MM/YYYY')
                            var year = moment(angular.element('#dateUserBirthday').val(), 'DD/MM/YYYY').format('YYYY');
                            var currentYear=  moment().format('YYYY');
    
                            //alert(year);
                            if (!year || parseInt(year) < 1900 ||  parseInt(year) > parseInt(currentYear)) {
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Ngày sinh không chính xác'
                                }
                            }

                            var data = {
                                name: scope.name,
                                username: scope.phone,
                                sex: scope.sex == 'male' ? 1 : 2,
                                birthday: birthday,
                                province: scope.selectedProvince,
                                district: scope.selectedDistrict,
                                ward: scope.selectedWard,
                                address: scope.address
                            }
                            //alert(JSON.stringify(data))
                            $http({
                                url: CREATE_USER,
                                method: 'POST',
                                data: {
                                    one_health_msg: data
                                }
                            }).then(success => {
                                var data = commonService.Success(success);
                                if (success.data.result == "false") {
                                    return scope.errorHandle = {
                                        type: 'error',
                                        message: success.data.error.message ? success.data.error.message : 'Vui lòng kiểm tra lại thông tin.'
                                    }
                                }

                                $scope.findUser()
                                return scope.errorHandle = {
                                    type: 'success',
                                    message: 'Lưu thành công'
                                }


                            })


                        }


                        scope.close = function () {
                            $mdDialog.hide();
                        }

                        scope.showCalender = function(){
                            angular("#dateUserBirthday").datetimepicker({
                                format:'DD/MM/YYYY',
                                ignoreReadonly:true
                            })
                        }
                    }
                }).finally(function () {

                })
            }

            if (data) {
                $scope.user = data;
                $scope.profiles = $scope.user.profiles;
                $scope.profiles.push({
                    _id: 'empty',
                    name: 'Chọn hồ sơ'
                })
                $scope.profiles.forEach(profile => {
                    if (profile.relationship == 'owner') {
                        //alert(JSON.stringify(profile))
                        if (!profile.phone || profile.phone == 'false')
                            profile.phone = profile.phones[0];
                        $scope.selectedProfile = profile;
                        $scope.selectedProvince = profile.location.province;
                        $scope.selectedDistrict = profile.location.district;
                        $scope.selectedWard = profile.location.ward;
                        $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
                        $scope.selectedRelation = profile.relationship;
                    }

                })

                if (selectedProfile) {

                    $scope.selectedProfile = selectedProfile;
                    var profile = $scope.selectedProfile;
                    $scope.selectedProvince = profile.location.province;
                    $scope.selectedDistrict = profile.location.district;
                    $scope.selectedWard = profile.location.ward;
                    $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
                    $scope.selectedRelation = profile.relationship;
                    if (!$scope.root && $scope.selectedProfile && $scope.selectedProfile.his_profile.patient_code && $scope.selectedProfile.his_profile.patient_code.trim() != "")
                        $scope.preventEditProfile = true;
                }
                geocodeAddress();
            }

        })

    }

    $scope.searchProvince = function (text) {
        //alert(text);
        var params = {
            search: text
        }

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
        var params = {
            search: text
        }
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

    $scope.ProfileChange = function (profile) {
        $scope.newProfile = false;
        $scope.selectedProfile = profile;
        if (profile._id != 'empty') {
            $scope.selectedProvince = profile.location.province;
            $scope.selectedDistrict = profile.location.district;
            $scope.selectedWard = profile.location.ward;
            $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
            $scope.selectedRelation = profile.relationship;
        }

        $scope.preventEditProfile = false;
        if (!$scope.root && $scope.selectedProfile && $scope.selectedProfile.his_profile.patient_code && $scope.selectedProfile.his_profile.patient_code.trim() != "")
            $scope.preventEditProfile = true;

        //alert($scope.preventEditProfile)
        geocodeAddress();
    }

    $scope.checkAllService = function (evt) {
        if (evt.target.checked) {
            $scope.listChkServiceIds.forEach(item => {
                if ($scope.disableCheck.length > 0) {
                    if ($scope.disableCheck.indexOf(item) == -1)
                        angular.element('#chk_' + item).prop('checked', true);
                } else {
                    angular.element('#chk_' + item).prop('checked', true);
                }
            })
        } else {
            $scope.listChkServiceIds.forEach(item => {
                if ($scope.disableCheck.length > 0) {
                    if ($scope.disableCheck.indexOf(item) == -1)
                        angular.element('#chk_' + item).prop('checked', false);
                } else {
                    angular.element('#chk_' + item).prop('checked', false);
                }

            })
        }

        calculatorService();
    }

    $scope.checkboxServiceChage = function (evt) {
        calculatorService();
    }

    $scope.serviceChange = function (serviceId) {
        ResetService()
        //alert("heloo")
        $scope.disableCheck = [];
        if ($scope.selectedHealthService) {
            if ($scope.selectedHealthService.categoryType == 'examination') {
                $scope.selectedHealthService.services.forEach(item => {
                    $scope.listChkServiceIds.push(item.service_id);
                    if (item.type == 'primary') {
                        if (!$scope.bookedCode)
                            $scope.bookedCode = [];
                        if ($scope.bookedCode.indexOf(item.code) == -1) {
                            $scope.bookedCode.push(item.code);
                        }
                        if ($scope.disableCheck.indexOf(item.service_id) == -1) {
                            $scope.disableCheck.push(item.service_id);
                        }
                    }
                })
            } else {
                $scope.countPara = 1;
                $scope.total = $scope.selectedHealthService.price;
            }
        }

        if ($scope.bookedCode.length > 0) {
            setTimeout(calculatorService, 1000)
        }
    }

    $scope.clearDataProfile = function (isAdd) {
        $scope.newProfile = isAdd;
        $scope.selectedRelation = "";
        $scope.preventEditProfile = false;
        if (!$scope.newProfile) {
            return $scope.selectedProfile = { _id: 'empty' };
        }
        $scope.profileBirthday = '';
        $scope.selectedProfile = {
            name: '',
            phone: '',
            birthday: '',
            sex: '',
            location: {
                province: {},
                district: {},
                ward: {},
                address: ''
            }
        }
        $scope.selectedDistrict = null;
        $scope.selectedProvince = null;
        $scope.selectedWard = null;
    }

    $scope.addProfile = function () {
        var profileBirthday = angular.element("#profileBirthday").val();
        console.log($scope.profileForm.$error);
        if ($scope.selectedProfile.sex== "") {
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Bạn chưa chọn giới tính.'
            }
        }

        if (!$scope.selectedProvince
            || !$scope.selectedDistrict
            || !$scope.selectedWard
        ) {
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng ký.'
            }
        }


        if (profileBirthday.trim() == "") {
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin ngày sinh.'
            }
        }

        if ($scope.selectedRelation == "") {
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Bạn chưa chọn mối quan hệ.'
            }
        }

        var year = moment(profileBirthday, 'DD/MM/YYYY').format('YYYY')
        if (!year || parseInt(year) <= 1900) {
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Ngày sinh không chính xác'
            }
        }

        var newProfile = {
            user: $scope.user._id,
            name: $scope.selectedProfile.name,
            sex: $scope.selectedProfile.sex,
            birthday:  commonService.formatTime(profileBirthday, 'DD/MM/YYYY'),
            relationship: $scope.selectedRelation,
            location: {
                address: $scope.selectedProfile.location.address,
                province: $scope.selectedProvince,
                district: $scope.selectedDistrict,
                ward: $scope.selectedWard
            },
            phone: $scope.selectedProfile.phone

        }

        if(newProfile.location.address.trim() == ""){
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Địa chỉ không được bỏ trống.'
            }
        }

        if(newProfile.name.trim() == ""){
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Tên không được bỏ trống.'
            }
        }
        if(newProfile.phone.trim() == ""){
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Số điện thoại không được bỏ trống.'
            }
        }
        //alert(JSON.stringify(newProfile))
        $http({
            url: CREATE_PROFILE,
            method: 'POST',
            data: {
                one_health_msg: newProfile
            }
        }).then(success => {
            var data = commonService.Success(success, true);
            if (success.data.result == "false") {

                if (success.data.error) {
                    switch (success.data.error.name) {
                        case 'ProblemData':
                            return $scope.errorHandleFrmProfile = {
                                type: 'error',
                                message: success.data.error.message
                            }
                        case 'ExistProfile':
                            return $scope.errorHandleFrmProfile = {
                                type: 'error',
                                message: 'Hồ sơ đã tồn tại'
                            }
                        case 'ProfileLimit':
                            return $scope.errorHandleFrmProfile = {
                                type: 'error',
                                message: 'Hồ sơ đã vượt quá giới hạn.'
                            }
                    }
                }
                return $scope.errorHandleFrmProfile = {
                    type: 'error',
                    message: 'Vui lòng kiểm tra lại thông tin hồ sơ.'
                }
            }

            $scope.findUser(data);
            $scope.selectedRelation = "";
            $scope.newProfile = false;
            //$scope.selectedProfile = data;
            return $scope.errorHandleFrmProfile = {
                type: 'success',
                message: 'Tạo thành công.'
            }

        })
    }

    $scope.createOrder = function () {

        if (!$scope.user._id || !$scope.selectedHealthService || !$scope.selectedHealthService._id || !$scope.selectedProfile._id)
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
            }

        var birthday = angular.element("#profileBirthday").val()
        var year = moment(birthday, 'DD/MM/YYYY').format('YYYY')
        var currentYear=  moment().format('YYYY');
    
        if (!year || parseInt(year) <= 1900 ||  parseInt(year) > parseInt(currentYear)) {
            return $scope.errorHandle = {
                type: 'error',
                message: 'Ngày sinh không chính xác'
            }
        }

        var profileInfo = {
            _id: $scope.selectedProfile._id,
            name: $scope.selectedProfile.name,
            sex: $scope.selectedProfile.sex,
            birthday: commonService.formatTime(birthday, 'DD/MM/YYYY'),
            relationship: $scope.selectedRelation,
            location: {
                district: $scope.selectedDistrict,
                ward: $scope.selectedWard,
                province: $scope.selectedProvince,
                address: $scope.selectedProfile.location.address
            }
        }
        var newOrder = {
            service: $scope.selectedHealthService._id,
            user: $scope.user._id,
            profile: profileInfo,
            //serial_exam: $scope.selectedSerial,
            payment_type:1,
            takeblood_info: {
                lat: $scope.pickup_location.lat,
                lng: $scope.pickup_location.lng,
                date_appointment: new Date($scope.pickup_time.date),
                time_appointment: $scope.pickup_time.time,
                address: $scope.pickup_location.address
            }
        }

        if ($scope.selectedHealthService.categoryType == 'examination') {
            var services_reg = [];
            if (!$scope.services || $scope.services.length == 0) {
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Phải chọn ít nhất một dịch vụ.'
                }
            }

            $scope.services.forEach(service => {
                services_reg.push(service.service_id)
            })

            //alert(services_reg)

            newOrder.services_reg = JSON.stringify(services_reg);
        }

        $http({
            url: CREATE_TAKEBLOOD_ORDER,
            method: 'POST',
            data: {
                one_health_msg: newOrder
            }
        }).then(success => {
            var data = commonService.Success(success);
            if (!success.data.result || success.data.result == 'false') {
                return $scope.errorHandle = {
                    type: 'error',
                    message: success.data.error.message ? success.data.error.message : 'Vui lòng kiểm tra lại thông tin đăng kí'
                }
            }

            return $scope.errorHandle = {
                type: 'success',
                message: 'Tạo thành công! Mã dịch vụ là: <b>' + data.code + '</b>'
            }
        })
    }

    $scope.applyPromo = function () {
        $scope.isApplyPro = false;
        var data = {
            one_health_msg: {
                code: $scope.promotionCode,
                user: $scope.user._id
            }
        }

        $http({
            url: commonService.PREFIX_SERVER_URL + APPLY_PROMOTION,
            method: 'PUT',
            data: data
        }).then(success => {
            var data = commonService.Success(success, true);
            if (success.data.result == "false") {

                return $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Không thể sử dụng mã này!')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));

            }


            //if(data)
            //$scope.isApplyPro = true;

            calculatorService();
            return $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Đã nhập mã thành công!')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));

        })
    }

    $scope.findPickupLocation = function () {
        geocodeAddress(true);
    }

    $scope.PopupConfirm = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/takeblood_service/order/create_order/popup_confirm.html',
            locals: {
                services: $scope.services,
                countPara: $scope.countPara,
                total: $scope.total,
                selectedHealthService: $scope.selectedHealthService,
                selectedProfile: $scope.selectedProfile,
                pickup_location: $scope.pickup_location,
                pickup_time: $scope.pickup_time
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.services = locals.services;
                scope.countPara = locals.countPara;
                scope.total = locals.total;
                scope.selectedHealthService = locals.selectedHealthService;
                scope.selectedProfile = locals.selectedProfile;
                scope.pickup_location = locals.pickup_location;
                scope.pickup_time = locals.pickup_time;
                scope.appoint_date = moment(new Date(scope.pickup_time.date)).format("YYYY-MM-DD");

                function Init() {}

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
                }

                scope.createOrder = function(){
                    $mdDialog.hide();
                    $scope.createOrder();
                }
                scope.CloseEditFrm = function () {
                }
            }

        }).finally(() => {
      })
    }

    //------- Map ----
    function geocodeAddress(find = false) {
        //Map
        var map = new google.maps.Map(document.getElementById("pickupAddress"), {
          zoom: 15,
          center: {lat: parseFloat($scope.pickup_location.lat), lng: parseFloat($scope.pickup_location.lng)}
        });
        var geocoder = new google.maps.Geocoder();
        if(!$scope.selectedProfile) return false;

        var profileAddress = $scope.selectedProfile.location.address 
                            + ", " + $scope.selectedWard.vi_name 
                            + ", " + $scope.selectedDistrict.vi_name 
                            + ", " + $scope.selectedProvince.vi_name;

        var address      = find ? $scope.pickup_location.address : profileAddress;
        var InfoWindow   = new google.maps.InfoWindow();
        var Latlngbounds = new google.maps.LatLngBounds();
        $scope.pickup_location.address = address;

        geocoder.geocode({'address': address}, function(results, status) {
          if (status === 'OK') {
            map.setCenter(results[0].geometry.location);
            var marker = new google.maps.Marker({
              map: map,
              position: results[0].geometry.location
            });

            $scope.pickup_location = {
                address: address,
                lat: results[0].geometry.location.lat(),
                lng: results[0].geometry.location.lng(),
                accuracy:0
            }

            InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + results[0].formatted_address + "</div>");
            InfoWindow.open(map, marker);
          } else {
            alert('Geocode was not successful for the following reason: ' + status);
          }
        });
    }
    //------------------------------------------


})