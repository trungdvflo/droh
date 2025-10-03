var GET_BY_PHONE = '/users/phones/:phone'
var CREATE_USER = '/users/no_password';
var CREATE_PROFILE = "/profiles"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var FIND_DOCTOR = "/other_hos/doctors"
var LIST_SOURCE = '/other_hos/sources';
var LIST_EXAM_TYPES = "/other_hos/exam_types";
var LIST_EXAM_AREA = "/other_hos/exam_areas";
var LIST_TIME = "/other_hos/times";
var CREATE_SCHE = "/other_hos/schedule_appointments";
var CHECK_INSUR = "/other_hos/schedule_appointments/check-insurrance";
var CHECK_REGIS = "/other_hos/schedule_appointments/check-register"
angular.module("myApp").controller("CreateScheduleAppointmentController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService,$localStorage,$storageService) {
    $scope.root = $localStorage.isRoot
    $scope.permission =  $storageService.getSessionStorage('permission_by_user');
    $scope.allow = {
        create_service : true,
        create_paraclinical : false
    } 

    if ( $scope.permission.indexOf('/paraclinical/create-list') > -1){
        $scope.allow.create_paraclinical = true;
    }

    $scope.relation = [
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

    $scope.init = function () {
        // LoadExamArea();
        // LoadSources();
        // LoadExamTypes();
        // LoadTimes();
        LoadSources();
        $scope.data = {
            exam_area : "",
            exam_type : "",
            source : {
                key : 'hong_duc'
            }
        }
        LoadTimes($scope.data.source.key);
        LoadExamArea($scope.data.source.key);
        LoadExamTypes($scope.data.source.key);
        LoadPrice($scope.data.source.key)
        

        $scope.appoint_date = moment().format('DD/MM/YYYY');
    
    }

    $scope.findUser = function (selectedProfile) {
        if(!$scope.phone || $scope.phone == "" )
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
            var data = commonService.Success(success,true);
            $scope.preventEditProfile = false;
            //console.log(JSON.stringify(success) );
           
            if (success.data.error && success.data.error.name == 'IDInvalid') {
                // if not have user
                return $mdDialog.show({
                    templateUrl: '/client/views/manage_service/order_service/create_order/popup_find.html',
                    locals : {
                        phone : $scope.phone
                    },
                    controller: function (scope,locals) {
                        scope.phone = locals.phone
                        scope.init = function(){
                            scope.sex = 'male';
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

                        scope.save = function(){
                            var dateUserBirthday = angular.element("#dateUserBirthday").val();
                            if (!scope.userForm.$valid || dateUserBirthday.trim() == "")
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Bạn chưa điền đủ thông tin'
                                }

                            var birthday = new Date(moment(angular.element('#dateUserBirthday').val(),'DD/MM/YYYY'))
                            var data = {
                                name : scope.name,
                                username : scope.phone,
                                sex : scope.sex == 'male' ? 1 : 2,
                                birthday : birthday,
                                province : scope.selectedProvince,
                                district : scope.selectedDistrict,
                                ward : scope.selectedWard,
                                address : scope.address
                            }
                            //alert(JSON.stringify(data))
                            $http({
                                url : CREATE_USER,
                                method : 'POST',
                                data : {
                                    one_health_msg : data
                                }
                            }).then(success=>{
                                var data = commonService.Success(success);
                                if(success.data.result == "false"){
                                    return scope.errorHandle = {
                                        type: 'error',
                                        message: 'Vui lòng kiểm tra lại thông tin.'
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
                    }
                }).finally(function () {
                  
                })
            }

            if (data) {
                $scope.user = data;
                $scope.profiles = $scope.user.profiles;
                $scope.profiles.push({
                    _id : 'empty',
                    name : 'Chọn hồ sơ'
                })
                $scope.profiles.forEach(profile => {
                    if (profile.relationship == 'owner'){
                        //alert(JSON.stringify(profile))
                        if(!profile.phone || profile.phone == 'false')
                            profile.phone = profile.phones[0];
                        $scope.selectedProfile = profile;
                        $scope.selectedProvince = profile.location.province;
                        $scope.selectedDistrict = profile.location.district;
                        $scope.selectedWard = profile.location.ward;
                        $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
                        $scope.selectedRelation = profile.relationship;
                    }
                        
                })

                if(selectedProfile){ 
                    $scope.selectedProfile = selectedProfile;
                    var profile = $scope.selectedProfile;
                    $scope.selectedProvince = profile.location.province;
                    $scope.selectedDistrict = profile.location.district;
                    $scope.selectedWard = profile.location.ward;
                    $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
                    $scope.selectedRelation = profile.relationship;
                    if(!$scope.root && $scope.selectedProfile && $scope.selectedProfile.his_profile.patient_code && $scope.selectedProfile.his_profile.patient_code.trim() != ""  )
                        $scope.preventEditProfile = true;
                }
                   
                $scope.SourceChange()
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
        //alert($scope.selectedProfile.num_insurance)
        if(profile._id != 'empty'){
            $scope.selectedProvince = profile.location.province;
            $scope.selectedDistrict = profile.location.district;
            $scope.selectedWard = profile.location.ward;
            $scope.profileBirthday = moment(profile.birthday).format('DD/MM/YYYY');
            $scope.selectedRelation = profile.relationship;
        }

        $scope.preventEditProfile = false;
        if(!$scope.root && $scope.selectedProfile && $scope.selectedProfile.his_profile.patient_code && $scope.selectedProfile.his_profile.patient_code.trim() != ""  )
            $scope.preventEditProfile = true;

        //alert($scope.preventEditProfile)
        $scope.SourceChange()
    }

    $scope.clearDataProfile = function(isAdd){
        $scope.newProfile = isAdd;
        $scope.preventEditProfile = false;
        if(!$scope.newProfile ){
            return $scope.selectedProfile = {_id : 'empty'};
        }
        $scope.profileBirthday = '';
        $scope.selectedProfile = {
            name : '',
            phone : '',
            birthday : '',
            sex : 'male',
            location : {
                province : {},
                district : {},
                ward : {},
                address : ''
            }
        }
        $scope.selectedDistrict  = null;
        $scope.selectedProvince = null;
        $scope.selectedWard = null;
    }

    $scope.addProfile = function(){
        var profileBirthday = angular.element("#profileBirthday").val();
        console.log($scope.profileForm.$error); 
        if (!$scope.profileForm.$valid || profileBirthday.trim() == ""){
            return $scope.errorHandleFrmProfile = {
                type : 'error',
                message : 'Vui lòng kiểm tra lại thông tin hồ sơ.'
            }
        }
       

        var newProfile = {
            user : $scope.user._id,
            name: $scope.selectedProfile.name,
            sex: $scope.selectedProfile.sex,
            birthday: new Date(moment(profileBirthday, 'DD/MM/YYYY')),
            relationship: $scope.selectedRelation,
            location: {
                address: $scope.selectedProfile.location.address,
                province: $scope.selectedProvince,
                district: $scope.selectedDistrict,
                ward: $scope.selectedWard
            },
            phone: $scope.selectedProfile.phone
        
        }


        //alert(JSON.stringify(newProfile))
        $http({
            url : CREATE_PROFILE,
            method : 'POST',
            data : {
                one_health_msg : newProfile
            }
        }).then(success=>{
            var data = commonService.Success(success);
            if (success.data.result=="false"){
                return $scope.errorHandleFrmProfile = {
                    type : 'error',
                    message : 'Vui lòng kiểm tra lại thông tin hồ sơ.'
                }
            }

            $scope.findUser(data);
            //$scope.selectedProfile = data;
            return $scope.errorHandleFrmProfile = {
                type : 'success',
                message : 'Tạo thành công.'
            }
        })
    }

    $scope.searchDoctor = function(text){
        var params = {
            name : text,
            source : $scope.data.source.key
        }

        return $http({
            url: FIND_DOCTOR,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data.list;
        })
    }

    $scope.SourceChange= function(){
           // Check Register 
        LoadTimes($scope.data.source.key);
        LoadExamArea($scope.data.source.key);
        LoadExamTypes($scope.data.source.key);
        LoadPrice($scope.data.source.key);
        showViewOtp($scope.data.source.key)
        // Load patient code
        if ($scope.data.source.key == 'hong_duc' ){
            $scope.patient_code = $scope.selectedProfile.his_profile.patient_code;
        }else{
            $scope.patient_code = $scope.selectedProfile[$scope.data.source.key].patient_code;
        }
    }

    $scope.validData = function(){
        try{
            var appoint_date = angular.element("#appoint_date").val();
            var params = {
                source: $scope.data.source.key,
                profile : $scope.selectedProfile._id,
                exam_area: $scope.data.exam_area,
                appoint_date: (appoint_date && appoint_date.trim() !="") ? new Date(moment(appoint_date,'DD/MM/YYYY')) : "",
                num_insurance : $scope.selectedProfile.num_insurance ? $scope.selectedProfile.num_insurance : null 
            }

            if ($scope.data.time)
                params.time = $scope.data.time;
            if ($scope.data.exam_type)
                params.exam_type = $scope.data.time;
    
            $http({
                url : CHECK_INSUR,
                params : params,
                method : 'GET'
            }).then(success => {
                var data = commonService.Success(success);
                if(success.data.result == 'false'){
                    if(success.data.error.name == "CanNotRegisted")
                        return $scope.errorHandle = {
                            type : 'error',
                            message : 'Thông tin không thể đăng kí vui lòng kiểm tra lại thông tin.'
                        }
    
                    if(success.data.error.name == "NotEnoughtBalance")
                        return $scope.errorHandle = {
                            type : 'error',
                            message : 'Tài khoản không đủ tiền thanh toán.'
                        }

                        if (success.data.error)
                            return $scope.errorHandle = {
                                type : 'error',
                                message : success.data.error.message
                            }
    
                    return $scope.errorHandle = {
                            type : 'error',
                            message : 'Vui lòng kiểm tra lại thông tin đăng kí'
                        }
                }else{
                    // Check Register 
                    var paramCheckRegis = {
                        source : $scope.data.source.key
                    }

                    $scope.noti = null;
    
                    $http({
                        url : CHECK_REGIS,
                        method : 'GET',
                        params: paramCheckRegis
                    }).then(suc =>{
                        if(suc.data.result == 'false'){
                            return $scope.errorHandle = {
                                    type : 'error',
                                    message : 'Vui lòng kiểm tra lại thông tin đăng kí'
                                }
                        }else{
                            $scope.noti = suc.data.one_health_msg;
                            $scope.createSchedule();
                        }
                    })
                }
            })
        }catch(ex){
            console.error(ex);
        }
       
    }

    $scope.createSchedule = function(){
        // Check Dat Kham 
        
        var appoint_date = angular.element("#appoint_date").val();
        var createData = {
            source: $scope.data.source.key,
            reason: $scope.data.reason,
            appoint_date: (appoint_date && appoint_date.trim() !="") ? moment(appoint_date,'DD/MM/YYYY') : "",
            profile : $scope.selectedProfile._id,
            exam_type : ($scope.data.exam_type || $scope.data.exam_type) ? $scope.data.exam_type : "",
            exam_area: $scope.data.exam_area,
            time: ($scope.data.time) ? $scope.data.time  : null,
            num_insurance : $scope.selectedProfile.num_insurance ? $scope.selectedProfile.num_insurance : ""
        }

        $http({
            url : CREATE_SCHE,
            method : 'POST',
            data : { one_health_msg : createData } 
        }).then(success => {
            var data = commonService.Success(success);
            if(success.data.result == 'false'){
                if(success.data.error.name == "CanNotRegisted")
                    return $scope.errorHandle = {
                        type : 'error',
                        message : 'Thông tin không thể đăng kí vui lòng kiểm tra lại thông tin.'
                    }

                if(success.data.error.name == "NotEnoughtBalance")
                    return $scope.errorHandle = {
                        type : 'error',
                        message : 'Tài khoản không đủ tiền thanh toán.'
                    }

                return $scope.errorHandle = {
                    type : 'error',
                    message : 'Vui lòng kiểm tra lại thông tin đăng kí'
                }
            }

            return $scope.errorHandle = {
                type : 'success',
                message : 'Tạo thành công! Mã đặt khám là: <b>' + data.code + '</b>'
            }
        })
    }

    $scope.ChangeTimes = function(){
        var appoint_date = angular.element("#appoint_date").val();
        $scope.showTime = false;
        if ($scope.data.exam_type && $scope.data.exam_area && appoint_date != "" ){
            $scope.showTime = true;
            LoadTimes($scope.data.source.key,$scope.data.exam_type,$scope.data.exam_area,new Date(moment( appoint_date,'DD/MM/YYYY')));
        }

        LoadPrice($scope.data.source.key)
            
    }

    function LoadExamTypes(source) {
        $scope.exam_types = [
            {
                name: 'Dịch vụ',
                type: '27'
            }
        ]

        var params = {
            limit : 100
        }
        if (source)
            params.source = source;

        $http({
            url : LIST_EXAM_TYPES,
            params : params,
            method : 'GET'
        }).then(suc =>{
            var data = commonService.Success(suc,true);
            if(data){
                $scope.exam_types = data.list;
                $scope.exam_types.push({ name : "Không" , type  : "" }) 
            }
        })
    }

    function LoadExamArea(source){
        $scope.exam_areas = [
            {   
                _id : "1",
                name: 'Đầu',
                ung_buou : "001",
                nhi_dong : '002',
                hong_duc : '001'
            },
            {   
                _id : "2",
                name: 'Mình',
                ung_buou : "002",
                nhi_dong : '003',
                hong_duc : '005'
            }
        ]

        var params = {
            limit : 100
        }

        if(source)
            params.source = source;

        $http({
            url : LIST_EXAM_AREA,
            method : 'GET',
            params : params,
        }).then(suc => {
            var data = commonService.Success(suc,true);
            if(data)
                $scope.exam_areas = data.list;
                $scope.exam_areas.push = {
                    name : "Không",
                    _id : ""
                }
        })
    }

    function LoadSources(source){
        $scope.sources = []
        var params = {
            limit : 100,
        }

        if(source)
            params.source = source;

        $http({
            url : LIST_SOURCE,
            method : 'GET',
            params : params,
        }).then(suc => {
            var data = commonService.Success(suc,true);
            if(data)
                $scope.sources = data.list;

            showViewOtp($scope.data.source.key)
        })
    }

    function LoadTimes(source,exam_type,exam_area,appoint_time){
        $scope.times = []
        var params = {
            limit : 100
        }

        if(source)
            params.source = source;
        if (exam_type)
            params.exam_type = exam_type;
        if (exam_area)
            params.exam_area = exam_area;
        if (appoint_date)
            params.appoint_time = appoint_time;

        $http({
            url : LIST_TIME,
            method : 'GET',
            params : params,
        }).then(suc => {
            var data = commonService.Success(suc,true);
            if(data)
                data.forEach(item=>{
                    $scope.times.push({
                        key : item,
                        value : item
                    });
                })
               
                
            console.error($scope.times);
        })
    }

    function LoadPrice(source){
           // Check Register 
        var paramCheckRegis = {
            source : source
        }

        if ($scope.data.exam_type)
            paramCheckRegis.exam_type = $scope.data.exam_type;
        if ($scope.data.exam_area)
            paramCheckRegis.exam_area = $scope.data.exam_area

        $scope.noti = null;

        $http({
            url : CHECK_REGIS,
            method : 'GET',
            params: paramCheckRegis
        }).then(suc =>{
            if(suc.data.result == 'false'){
                return $scope.errorHandle = {
                        type : 'error',
                        message : 'Vui lòng kiểm tra lại thông tin đăng kí'
                    }
            }else{
                $scope.noti = suc.data.one_health_msg;
                //$scope.createSchedule();
            }
        })
    }

    function showViewOtp(source){
        $scope.sourceOtp = {};
        $scope.sources.forEach(item =>{
            if (source == item.key )
                $scope.sourceOtp = item;
        })

        //alert(JSON.stringify($scope.sourceOtp))
    }

})