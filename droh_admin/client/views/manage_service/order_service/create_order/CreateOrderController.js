var GET_BY_PHONE = '/users/phones/:phone'
var CREATE_USER = '/users/no_password';
var CREATE_PROFILE = "/profiles";
var UPDATE_PROFILE = "/profiles/:id"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var SEARCH_EXAM = "/healthService";
var CHECK_PROMOTION = "/order/price_register";
var CREATE_ORDER = "/order"
var APPLY_PROMOTION = "/api/exchange/apply/promotion";
var SERIES_EXAM = "/series_exam";
var LIST_SERVICE = "/services/v1/list";
var CHECK_PRICE_PARACLINICAL = "/paraclinical/check-price";
var CREATE_LIST_PARACLINICAL = "/paraclinical/create-list";
var CHECK_SERVICE_REGISTED = "/order/service/check-registed";
var CHECK_HIS_SERVICE_REGISTED = "/order/service/check-his-registed";
angular.module("myApp").controller("CreateOrderController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService, $localStorage, $storageService) {
    $scope.root = $localStorage.isRoot
    $scope.permission = $storageService.getSessionStorage('permission_by_user');
    $scope.isClicked = false;
    $scope.sources = [
        {
            label : "Hồng Đức",
            value : 'hong_duc'
        },
        {
            label : "DrKhoa",
            value : 'drkhoa'
        }
    ]
    $scope.allow = {
        create_service: true,
        create_paraclinical: false
    }

    if ($scope.permission.indexOf('/paraclinical/create-list') > -1) {
        $scope.allow.create_paraclinical = true;
    }

    $scope.btnSaveOrder = {
        disable: false,
        text: 'Tạo'
    }
    $scope.btnSavePara = {
        disable: false,
        text: 'Tạo'
    }

    $scope.exam = {
        title: 'Gói khám 1',
        services: [
            {
                code: 'AFP',
                vi_name: 'GAN'
            },
            {
                code: 'Xn-De',
                vi_name: 'Xn Determine HBsAg'
            }
        ]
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


    $scope.order = {
        paraclinicals: [
            {
                paraclinical_status: 'wait_regis',
                services: [
                    {
                        vi_name: 'AFP'
                    }
                ],
                inv_item: {
                    amount_origin: 192000,
                    amount_discount: 0,
                    amount_total: 192000
                }
            }
        ]
    }

    $scope.countPara = 0;
    $scope.total = 0;

    $scope.init = function () {
        $scope.selectedSource = 'hong_duc'
        SearchHealthService('');
        GetListSeriesExam();
        //$scope.phone = '0904531098';
        //$scope.phone = '0904531347';
    }

    function GetListSeriesExam() {
        $http({
            url: SERIES_EXAM,
            method: "GET",
            params: {
                status: 'draft',
                locked: false,
                limit: 100,
            }
        }).then(suc => {
            var data = commonService.Success(suc, true);
            if (data && data.list) {
                $scope.listSeries = [{ _id: "", name: "Chọn đợt khám" }]
                $scope.listSeries = $scope.listSeries.concat(data.list);
                $scope.selectedSerial = "";
            }
        })
    }

    function SearchHealthService(text) {
        if($scope.selectedTab != 'service') return [];
        var params = {
            limit: 25,
        }

        if (text && text != "")
            params.search = text;
            params.listCategoryType = ["normal", "examination" , "take_blood"];
            //params.source = $scope.selectedSource || 'hong_duc';
            params.source = 'hong_duc';
        return $http({
            url: SEARCH_EXAM,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            console.log(JSON.stringify(data));
            return data.list;
        })
    }

    function SearchOutHopitalService(text) {
        if($scope.selectedTab != 'out_hospital') return [];
        var params = {
            limit: 25,
        }

        if (text && text != "")
            params.search = text;
            params.categoryType = "out_hospital";
            params.source = 'hong_duc';
        return $http({
            url: SEARCH_EXAM,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            console.log(JSON.stringify(data));
            return data.list;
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
                        scope.btnSave = {
                            disable: false,
                            text: 'Lưu'
                          };
                        scope.phone = locals.phone
                        scope.isClicked = false;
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
                                scope.isClicked = false;
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Bạn chưa chọn giới tính'
                                }
                            }
                            if (!scope.userForm.$valid || dateUserBirthday.trim() == ""){
                                scope.isClicked = false;
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Bạn chưa điền đủ thông tin'
                                }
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
                            scope.isClicked = true;
                            setTimeout(() => {
                                scope.isClicked = false;
                            }, 5000);
                            var data = {
                                name: scope.name,
                                username: scope.phone,
                                sex: scope.sex == 'male' ? 1 : 2,
                                birthday: birthday,
                                province: scope.selectedProvince,
                                district: scope.selectedDistrict,
                                ward: scope.selectedWard,
                                address: scope.address,
                                device_source : "WEB"
                            }
                            $http({
                                url: CREATE_USER,
                                method: 'POST',
                                data: {
                                    one_health_msg: data
                                }
                            }).then(success => {
                                scope.btnSave['disable'] = false;
                                scope.btnSave['text'] = 'Lưu';
                                var data = commonService.Success(success);
                                scope.isClicked = false;
                                if (success.data.result == "false") {
                                    return scope.errorHandle = {
                                        type: 'error',
                                        message: 'Vui lòng kiểm tra lại thông tin.'
                                    }   
                                }

                                $scope.findUser();
                                
                                return scope.errorHandle = {
                                    type: 'success',
                                    message: 'Lưu thành công'
                                }

                            }).catch(err=>{
                                console.log(err);
                                scope.isClicked = false;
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

    $scope.searchHealthService = SearchHealthService;
    $scope.searchOutHopitalService = SearchOutHopitalService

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

    $scope.serviceChange = function () {
        ResetService()
        //alert("heloo")
        $scope.disableCheck = [];
        if ($scope.selectedHealthService) {
            if ($scope.selectedHealthService.categoryType == 'examination' || $scope.selectedHealthService.categoryType == 'out_hospital') {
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

        if ($scope.bookedCode && $scope.bookedCode.length > 0) {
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
            $scope.isClicked = false;
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Bạn chưa chọn giới tính.'
            }
        }

        if (!$scope.profileForm.$valid || profileBirthday.trim() == "") {
            $scope.isClicked = false;
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin hồ sơ.'
            }
        }

        if ($scope.selectedRelation == "") {
            $scope.isClicked = false;
            return $scope.errorHandleFrmProfile = {
                type: 'error',
                message: 'Bạn chưa chọn mối quan hệ.'
            }
        }

  

        var year = moment(profileBirthday, 'DD/MM/YYYY').format('YYYY')
        if (!year || parseInt(year) <= 1900) {
            $scope.isClicked = false;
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
        $scope.isClicked = true;
        setTimeout(() => {
            $scope.isClicked = false;
        }, 5000);
        //alert(JSON.stringify(newProfile))
        $http({
            url: CREATE_PROFILE,
            method: 'POST',
            data: {
                one_health_msg: newProfile
            }
        }).then(success => {
            var data = commonService.Success(success, true);
            $scope.isClicked = false;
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

        }).catch(err=>{
            console.log(err);
            $scope.isClicked = false;
        })
    }

    $scope.checkServiceRegisted = function (){
        if (!$scope.user || !$scope.selectedHealthService || !$scope.selectedProfile) {
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
            }
        }
        if (!$scope.user._id || !$scope.selectedHealthService._id || !$scope.selectedProfile._id){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
            }
        }
            
        var newOrder = {
            service: $scope.selectedHealthService._id,
            user: $scope.user._id,
            profile: $scope.selectedProfile._id,
            serial_exam: $scope.selectedSerial
        }

        $http({
            url: CHECK_SERVICE_REGISTED,
            method: 'GET',
            params: newOrder
        }).then(success => {
            var data = commonService.Success(success);
            if (success.data.result == true && success.data.one_health_msg) {
                if(!confirm("Dịch vụ này đã được đăng ký trong ngày hôm nay. Bạn có chắc chắn muốn thực hiện tiếp.")){
                    return false;
                }

              
            }
            
            $scope.createOrder();

        })
    }

    $scope.checkHisServicesRegisted = function (list_service) {
        $http({
            url: CHECK_HIS_SERVICE_REGISTED,
            method: 'POST',
            data: {
                one_health_msg: {
                    profile: $scope.selectedProfile._id,
                    list_service: list_service,
                    source : $scope.selectedSource || 'hong_duc'
                }
            }
        }).then(success => {
            var data = commonService.Success(success, true);
            if (success.data.result == 'false') {
                if (success.data.error 
                    && success.data.error.name == "HIS_SERVICE_REGISTED"
                    && success.data.error.data.length > 0
                ){   
                    $scope.ShowHisRegistedPopup(success.data.error.data);
                    return;
                }
            }

            if($scope.selectedCLS){
                $scope.makeParaclnical(true, false);
            }else{
                $scope.createOrder(true, false);
            }

        }).catch(err=>{
            console.log(err);
        })
    }

    $scope.createOrder = function (check_his_profiles = true, check_his_services = true) {
        if (!$scope.user || !$scope.selectedHealthService || !$scope.selectedProfile) {
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
            }
        }
        if (!$scope.user._id || !$scope.selectedHealthService._id || !$scope.selectedProfile._id){
            $scope.isClicked = false;
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
            }
        }
        
        var birthday = angular.element("#profileBirthday").val()
        var year = moment(birthday, 'DD/MM/YYYY').format('YYYY')
        var currentYear=  moment().format('YYYY');
    
        if (!year || parseInt(year) <= 1900 ||  parseInt(year) > parseInt(currentYear)) {
            $scope.isClicked = false;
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
            check_his_profiles : check_his_profiles,
            service: $scope.selectedHealthService._id,
            user: $scope.user._id,
            profile: profileInfo,
            serial_exam: $scope.selectedSerial,
            source : $scope.selectedSource
        }

        if ($scope.selectedHealthService.categoryType == 'examination' || $scope.selectedHealthService.categoryType == 'out_hospital') {
            var services_reg = [];
            if (!$scope.services || $scope.services.length == 0) {
                $scope.isClicked = false;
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

        if($scope.selectedSource && $scope.selectedSource == "drkhoa"){
            if(check_his_services 
                && $scope.selectedProfile.drkhoa.patient_code != "" 
                && $scope.selectedProfile.drkhoa.patient_code)
            {
                return $scope.checkHisServicesRegisted(newOrder.services_reg);
            }
        }else{
            if(check_his_services 
                && $scope.selectedProfile.his_profile.patient_code != "" 
                && $scope.selectedProfile.his_profile.patient_code)
            {
                return $scope.checkHisServicesRegisted(newOrder.services_reg);
            }
        }
        

        //alert(JSON.stringify(newOrder))
        $scope.isClicked = true;
        setTimeout(() => {
            $scope.isClicked = false;
        }, 5000);
        $http({
            url: CREATE_ORDER,
            method: 'POST',
            data: {
                one_health_msg: newOrder
            }
        }).then(success => {
            $scope.btnSaveOrder['disable'] = false;
            $scope.btnSaveOrder['text'] = 'Tạo';
            var data = commonService.Success(success);
            $scope.isClicked = false;
            if (success.data.result == 'false') {
                if (success.data.error.name == "SignedService"){    
                    return $scope.errorHandle = {
                        type: 'error',
                        message: 'Dịch vụ đã đăng kí vui lòng kiểm tra lại.'
                    }
                }

                if (success.data.error.name == "HIS_PROFILES"){   
                    $scope.ShowHisProfilePopup(success.data.error.data);
                    return;
                }

                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Vui lòng kiểm tra lại thông tin đăng kí'
                }
            }

            return $scope.errorHandle = {
                type: 'success',
                message: 'Tạo thành công! Mã dịch vụ là: <b>' + data.code + '</b>'
            }
            
        }).catch(err=>{
            console.log(err);
            $scope.isClicked = false;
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

    $scope.SeachServiceCLS = function SeachServiceCLS(text, type) {
        var params = {
            limit: 25
        }

        if (!type)
            type = "name";

        if (type == 'name')
            params.search = text;

        //params.source = $scope.selectedSource || 'hong_duc';
        params.source = 'hong_duc';

        return $http({
            url: LIST_SERVICE,
            method: 'GET',
            params: params
        }).then(suc => {
            var data = commonService.Success(suc, true);
            return data.list;
        })
    }

    $scope.AddServices = function () {
        if (!$scope.services)
            $scope.services = []

        var listServiceIDs = []
        $scope.services.forEach(item => {
            listServiceIDs.push(item.service_id);
        })

        if ($scope.selectedCLS)
            listServiceIDs.push($scope.selectedCLS.service_id)
        var params = {
            user: $scope.user._id,
            services: JSON.stringify(listServiceIDs)
        };

        if ($scope.selectedProfile){
            params.profile = $scope.selectedProfile
        }

        if ($scope.selectedSource){
            params.source = $scope.selectedSource
        }

        $http({
            url: CHECK_PRICE_PARACLINICAL,
            method: 'GET',
            params: params
        }).then(suc => {
            var data = commonService.Success(suc);
            if (data) {
                if (data.popup && data.popup.warning){
                    if(!confirm(data.popup.msg)){
                        return
                    }
                }
                $scope.total = data.total;
                $scope.services = data.list;
                $scope.countPara = $scope.services.length;
            }
        })
    }

    $scope.deleteCLS = function (index) {
        if ($scope.services.indexOf($scope.services[index]) > -1) {
            $scope.services.splice(index, 1);
            var listServiceIDs = []
            $scope.services.forEach(item => {
                listServiceIDs.push(item.service_id);
            })

            var params = {
                user: $scope.user._id,
                services: listServiceIDs
            };

            $http({
                url: CHECK_PRICE_PARACLINICAL,
                method: 'GET',
                params: params
            }).then(suc => {
                var data = commonService.Success(suc);
                if (data) {
                    $scope.total = data.total;
                    $scope.services = data.list;
                    $scope.countPara = $scope.services.length;
                }
            })
        }
    }

    $scope.makeParaclnical = function (check_his_profiles = true, check_his_services = true) {
        var listServices = [];
        $scope.services.forEach(item => {
            if (listServices.indexOf(item.service_id) == -1)
                listServices.push(item.service_id);
        })

        var data = {
            one_health_msg: {
                check_his_profiles: check_his_profiles,
                profile: $scope.selectedProfile._id,
                services: listServices,
                source : $scope.selectedSource
            }
        }

        if(check_his_services 
            && $scope.selectedProfile.his_profile.patient_code != "" 
            && $scope.selectedProfile.his_profile.patient_code)
        {
            return $scope.checkHisServicesRegisted(listServices);
        }

        //alert(JSON.stringify(data));
        $scope.isClicked = true;
        setTimeout(() => {
            $scope.isClicked = false;
        }, 5000);
        $http({
            url: CREATE_LIST_PARACLINICAL,
            method: 'POST',
            data: data,
            json: true
        }).then(suc => {
            $scope.btnSavePara['disable'] = false;
            $scope.btnSavePara['text'] = 'Tạo';
            var data = commonService.Success(suc, true);
            $scope.isClicked = false;
            console.log("suc.datasuc.data ===");
            console.log(suc.data);
            if (!suc.data || suc.data.result == "false"){
                if (suc.data.error && suc.data.error.name == "HIS_PROFILES"){   
                    $scope.ShowHisProfilePopup(suc.data.error.data);
                    return;
                }
                return $scope.errorHandle = {
                    message: 'Đã có lỗi xảy ra. Không thể tạo chỉ định vụi lòng kiểm tra lại.',
                    type: 'error'
                }
            }

            if (data) {
                $scope.selectedCLS = null;
                $scope.services = [];
                
                return $scope.errorHandle = {
                    type: 'success',
                    message: 'Tạo thành công! Mã dịch vụ là: <b>' + data.code + '</b>'
                }
            }
        }).catch(err=>{
            console.log(err);
            $scope.isClicked = false;
        })

    }

    $scope.selectTab = function (type) {
        if (type == 'service') {
            $scope.selectedHealthService = null;
            $scope.services = [];
            $scope.countPara = 0;
            $scope.total = 0;
            $scope.searchValueText = "";
            $scope.selectedTab = 'service';
        } else if (type == "paraclinical") {
            $scope.selectedCLS = null;
            $scope.services = [];
            $scope.countPara = 0;
            $scope.total = 0;
            $scope.selectedTab = 'paraclinical';
        }else if (type == "out_hospital"){
            $scope.selectedHealthService = null;
            $scope.services = [];
            $scope.countPara = 0;
            $scope.total = 0;
            $scope.searchValueText = "";
            $scope.selectedTab = 'out_hospital';
        }
    }

    $scope.ShowHisProfilePopup = function (list_profile) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/create_order/his_profiles.html',
            locals: {
                list_profile
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.disabledEditPaid = false;
                //alert(scope.root)
                scope.list_profile = locals.list_profile
                scope.viewAll = false;

                console.log("list_profilelist_profilelist_profilelist_profile");
                console.log(list_profile);

                function Init() {

                }

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
                }

                scope.Reset = function () {
                    scope.list_profile = [];
                }

                scope.ChoosePatient = function(his_profile){
                    var data = {}
                    if($scope.selectedSource == 'drkhoa'){
                        data = {
                            drkhoa:{
                                "patient_code": his_profile.patient_code,
                                "sex": his_profile.sex,
                                "identity_num": "",
                                "birthday": his_profile.date_of_birth,
                                "phone": his_profile.phone_number
                            }
                        }
                    }else{
                        data = {
                            his_profile:{
                                "patient_code": his_profile.patient_code,
                                "sex": his_profile.sex,
                                "identity_num": "",
                                "birthday": his_profile.date_of_birth,
                                "phone": his_profile.phone_number
                            }
                        }
                    }
                   $mdDialog.hide();
                    $http({
                        url: UPDATE_PROFILE.replace(":id", $scope.selectedProfile._id),
                        method: 'PUT',
                        data: {
                            one_health_msg:data
                        }
                    }).then(success => {
                        var data = commonService.Success(success, true);
                        if (success.data.result == "false") {
                            return $scope.errorHandleFrmProfile = {
                                type: 'error',
                                message: 'Vui lòng kiểm tra lại thông tin hồ sơ.'
                            }
                        }

                        $scope.selectedProfile.his_profile.patient_code = his_profile.patient_code;
                        return $scope.errorHandleFrmProfile = {
                            type: 'success',
                            message: 'Update thành công. Đã cập nhật mã bệnh nhân cho profile này.'
                        }

                    }).catch(err=>{
                        console.log(err);
                    })
                }
                scope.createOrder = function(){
                    $mdDialog.hide();
                    if($scope.selectedCLS){
                        $scope.makeParaclnical(false);
                    }else{
                        $scope.createOrder(false);
                    }
                }

                scope.CloseEditFrm = function () {
                    scope.Reset();
                }
            }

        }).finally(() => {
      })
    }

    $scope.ShowHisRegistedPopup = function (list_registed) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/create_order/his_services_regist.html',
            locals: {
                list_registed
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.disabledEditPaid = false;
                //alert(scope.root)
                scope.list_registed = locals.list_registed
                scope.viewAll = false;

                console.log("list_registed");
                console.log(list_registed);

                function Init() {

                }

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
                }

                scope.Reset = function () {
                    scope.list_registed = [];
                }

                scope.createOrder = function(){
                    $mdDialog.hide();
                    if($scope.selectedCLS){
                        $scope.makeParaclnical(true, false);
                    }else{
                        $scope.createOrder(true, false);
                    }
                }

                scope.CloseEditFrm = function () {
                    scope.Reset();
                }
            }

        }).finally(() => {
      })
    }

    $scope.PopupConfirm = function (check_his_profiles = true, check_his_services = true) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/create_order/popup_confirm.html',
            locals: {
                services: $scope.services,
                countPara: $scope.countPara,
                total: $scope.total
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.services = locals.services;
                scope.countPara = locals.countPara;
                scope.total = locals.total;

                function Init() {}

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
                }

                scope.createOrder = function(){
                    $mdDialog.hide();
                    if($scope.selectedCLS){
                        $scope.makeParaclnical();
                    }else{
                        $scope.createOrder(check_his_profiles, check_his_services);
                    }
                }
                scope.CloseEditFrm = function () {
                }
            }

        }).finally(() => {
      })
    }

    $scope.searchQuick = function (textValue){
        textValue = textValue.trim().toLowerCase();
        textValue = nonAccentVietnamese(textValue);

        for (var i = 0; i < $scope.selectedHealthService.services.length; i++) {
            let name = $scope.selectedHealthService.services[i].vi_name.toLowerCase();
                name = nonAccentVietnamese(name);

            let code = $scope.selectedHealthService.services[i].code.toLowerCase();
                code = nonAccentVietnamese(code);
            let str = name + " (" + code + ")"; 
            console.log("---");
            console.log("name", str);
            console.log("searcch", textValue);
            console.log("//end ----");
            
            if(str.indexOf(textValue) == -1){
                $scope.selectedHealthService.services[i].hide = true;
            }else{
                $scope.selectedHealthService.services[i].hide = false;
            }
        }
    }

})

function nonAccentVietnamese(str) {
    str = str.toLowerCase();
//     We can also use this instead of from line 11 to line 17
//     str = str.replace(/\u00E0|\u00E1|\u1EA1|\u1EA3|\u00E3|\u00E2|\u1EA7|\u1EA5|\u1EAD|\u1EA9|\u1EAB|\u0103|\u1EB1|\u1EAF|\u1EB7|\u1EB3|\u1EB5/g, "a");
//     str = str.replace(/\u00E8|\u00E9|\u1EB9|\u1EBB|\u1EBD|\u00EA|\u1EC1|\u1EBF|\u1EC7|\u1EC3|\u1EC5/g, "e");
//     str = str.replace(/\u00EC|\u00ED|\u1ECB|\u1EC9|\u0129/g, "i");
//     str = str.replace(/\u00F2|\u00F3|\u1ECD|\u1ECF|\u00F5|\u00F4|\u1ED3|\u1ED1|\u1ED9|\u1ED5|\u1ED7|\u01A1|\u1EDD|\u1EDB|\u1EE3|\u1EDF|\u1EE1/g, "o");
//     str = str.replace(/\u00F9|\u00FA|\u1EE5|\u1EE7|\u0169|\u01B0|\u1EEB|\u1EE9|\u1EF1|\u1EED|\u1EEF/g, "u");
//     str = str.replace(/\u1EF3|\u00FD|\u1EF5|\u1EF7|\u1EF9/g, "y");
//     str = str.replace(/\u0111/g, "d");
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    // Some system encode vietnamese combining accent as individual utf-8 characters
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ""); // Huyền sắc hỏi ngã nặng 
    str = str.replace(/\u02C6|\u0306|\u031B/g, ""); // Â, Ê, Ă, Ơ, Ư
    return str;
}