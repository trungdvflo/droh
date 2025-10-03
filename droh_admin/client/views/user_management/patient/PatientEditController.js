/**
 * Created by Admin on 5/16/2017.
 */
var SEARCH_PROFILE = "/profiles"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var DELETE_PROFILE = "/profiles/:id";
var UPDATE_PROFILE = "/profiles/:id";
var CREATE_PROFILE = "/profiles";
var UPDATE_VIEW_BENH_AN = "/users/benh-an-dt/:id";

angular.module("myApp").controller("PatientEditController", function ($scope, $filter, $location, $routeParams, md5, $cookies, $http, commonService, UserService, PaymentHistoryService, AccountService, imageService, DistrictService, ProvinceService, $mdDialog) {
    $scope.imgAvatar = '';
    $scope.myImage = '';
    $scope.myCroppedImage = '';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = [];
    $scope.selection_specialities = [];
    $scope.isModifyPassword = false;
    $scope.id = $routeParams.id;
    $scope.user = $cookies.get("user")
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages = []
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

    // default value
    $scope.accountBalance = 0;
    $scope.id = $routeParams.id;

    for (var i = 100; i > 0; i--) {
        var beginYear = (new Date).getFullYear();
        $scope.years.push(beginYear - i);
    }

    $scope.ChangeAvatar = function () {
        if ($scope.myCroppedImage != '') {
            $scope.imgAvatar = $scope.myCroppedImage;
        }
    }

    var handleFileSelect = function (evt) {
        var file = evt.currentTarget.files[0];
        var reader = new FileReader();
        reader.onload = function (evt) {
            $scope.$apply(function ($scope) {
                $scope.myImage = evt.target.result;
            });
        };
        reader.readAsDataURL(file);
    };

    angular.element(document.querySelector('#fileInput')).on('change', handleFileSelect);

    $scope.searchPhone = function (phone) {
        $http({
            url: SEARCH_PROFILE,
            method: 'GET',
            params: {
                phone: phone
            }
        }).then(function (success) {
            var data = commonService.Success(success);
            if (data)
                if (data.profiles && data.profiles.length > 0)
                    return $scope.profiles = data.profiles;

            commonService.ShowALert("Không có dữ liệu");
        })
    }

    var Init = function () {
        function getProvince() {
            var province_id = $scope.patient.province ? $scope.patient.province.province_id : null
            var district_id = $scope.patient.district ? $scope.patient.district.district_id : null
            var ward_id = $scope.patient.ward ? $scope.patient.ward.ward_id : null
            ProvinceService.assignProvinceDistrictWardToControl('.province', province_id, district_id, ward_id, null)
        }
        var optionQuery = "showPassword=true"
        UserService.FindUserByID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu bệnh nhân.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg[0]) {
                $scope.patient = result.data.one_health_msg[0];

                if ($scope.patient.birthday) {
                    $scope.patient.birthday = $filter('date')($scope.patient.birthday, "MM/dd/yyyy");
                }

                if ($scope.patient.avatar && $scope.patient.avatar.url) {
                    $scope.patient.avatar.url = $scope.patient.avatar.url + "?" + (new Date).getTime();
                }
                getProvince();
                $scope.searchPhone($scope.patient.username);
            }

        }, optionQuery)

        UserService.GetListViewBenhAn($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                /*$mdDialog.show ($mdDialog.alert()
                 .clickOutsideToClose(true)
                 .title('Thông báo')
                 .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                 .ariaLabel('Cảnh báo')
                 .ok('Đóng'));*/
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.listProfileBenhAn = result.data.one_health_msg;
                console.log("$scope.listProfileBenhAn= ===");
                console.log($scope.listProfileBenhAn);
            }

        }, {})

        AccountService.GetAccountByUserID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                /*$mdDialog.show ($mdDialog.alert()
                 .clickOutsideToClose(true)
                 .title('Thông báo')
                 .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                 .ariaLabel('Cảnh báo')
                 .ok('Đóng'));*/
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.accountBalance = result.data.one_health_msg[0].balance;
            }
        })



    }

    Init();

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.ChangeBenhAnView = function (item) {
        console.log("Item ", item);
        if(!confirm("Bạn có chắc chắn muốn thay đổi!")){
            return false;
        }

        $http({
            url : UPDATE_VIEW_BENH_AN.replace(":id", item._id),
            method : 'PUT',
            data : {one_health_msg:{is_view: item.is_view}}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Cập nhật không thành công')

            if (!suc.data.result =='false' )
              return alert("Lỗi: " + suc.data.error.message);
            //Result
        })
    }

    $scope.Update = function (evt, patient) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        console.log($scope.userForm.$error)
        if ($scope.userForm.$valid) {
            patient.birthday = new Date(datetimepicker.val());
            if (patient.avatar && patient.avatar._id) {
                patient.avatar.id = patient.avatar._id;
            }
            if ($scope.isModifyPassword) {
                patient.password = md5.createHash(patient.password);
            }

            UserService.UpdateByID($scope.id, patient, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi khi cập nhật thông tin bệnh nhân.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                var patientInfo = result.data.one_health_msg;
                if (!patientInfo || !patientInfo._id) {
                    return;
                }
                // Upload Avatar
                if ($scope.imgAvatar != '') {
                    imageService.Create($scope.imgAvatar, 1, patientInfo._id, function (err, result) {
                        if (err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi upload avatar.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if (err) {
                                console.log(err);
                            }
                            return;
                        }

                        $location.path("/patient-list");
                    })
                } else {
                    $location.path("/patient-list");
                }

            })
        }
    }

    $scope.SubmitDate = function () {
        var options = {
            page: 1
        }
        //Reset value
        $scope.pages = [];
        $scope.statPayment = null;
        $scope.total_page = 0;
        $scope.current_page = 1;

        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo = "2017-07-02T00:00:00.000Z";
        var date_start = $("#patient_edit_date_start");
        var date_end = $("#patient_edit_date_end");
        if (date_start.val() > "") {
            var strDateStart = date_start.val();
            dateFrom = new Date(strDateStart);
        }

        if (date_end.val() > "") {
            var strDateEnd = date_end.val();
            dateTo = new Date(strDateEnd);
        }

        if (!dateFrom || !dateTo) {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            if (err) {
                console.log(err);
            }
            return;
        }

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg) {
                $scope.payments = result.data.one_health_msg;
            }
        }, options)

        PaymentHistoryService.TotalPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.statPayment = result.data.one_health_msg[0];
            }
        })
        // Load Page Count
        PaymentHistoryService.CountPageByUserIDAndDateRange($scope.id, dateFrom, dateTo, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu trang.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg) {
                $scope.total_page = result.data.one_health_msg.pages
                var pages = [];
                for (var i = 1; i <= result.data.one_health_msg.pages; i++) {
                    pages.push(i);
                }
                $scope.pages = pages
                console.log($scope.pages);
            }
        })

    }
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        var options = {
            page: $scope.current_page
        }
        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo = "2017-07-02T00:00:00.000Z";
        var date_start = $("#patient_edit_date_start");
        var date_end = $("#patient_edit_date_end");
        if (date_start.val() > "") {
            var strDateStart = date_start.val();
            dateFrom = new Date(strDateStart);
        }

        if (date_end.val() > "") {
            var strDateEnd = date_end.val();
            dateTo = new Date(strDateEnd);
        }

        if (!dateFrom || !dateTo) {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            if (err) {
                console.log(err);
            }
            return;
        }

        PaymentHistoryService.GetPaymentHistoryByUserID($scope.id, dateFrom, dateTo, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg) {
                $scope.payments = result.data.one_health_msg;
            }
        }, options)

    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.Export = function (evt) {
        try {
            var dateFrom = "2017-07-01T00:00:00.000Z";
            var dateTo = "2017-07-02T00:00:00.000Z";
            var date_start = $("#patient_edit_date_start");
            var date_end = $("#patient_edit_date_end");
            if (date_start.val() > "") {
                var strDateStart = date_start.val();
                dateFrom = new Date(strDateStart);
            }

            if (date_end.val() > "") {
                var strDateEnd = date_end.val();
                dateTo = new Date(strDateEnd);
            }

            if (!dateFrom || !dateTo) {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            PaymentHistoryService.ExportExcelByUserIDAndDateRange($scope.id, dateFrom, dateTo, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu tài khoản.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                window.open(result.data.one_health_msg.url);
            })

        } catch (ex) {
            console.log(ex);
        }
    }

    function assignEvent() {
        $('.province').select2({ data: null }).on('change', function () {
            var province = $(this).select2('data');
            if (province.length == 0)
                return
            $scope.patient.province = {
                code: null,
                "en_name": province[0].text || '',
                "vi_name": province[0].text || '',
                province_id: province[0].id
            }
            $('.ward').select2({ data: null }).val(null).trigger('change.select2')
            var $me = $(this);
            DistrictService.setDistrictDataByProvince($me.val(), $me.attr('district'))
        })

        $('.district').select2({ data: null }).on('change', function () {
            var district = $(this).select2('data');
            if (district.length) {
                $scope.patient.district = {
                    code: null,
                    en_name: district[0].text,
                    vi_name: district[0].text,
                    district_id: district[0].id
                }
            } else {
                $scope.patient.district = {
                    code: null,
                    en_name: "",
                    vi_name: "",
                    district_id: ""
                }
            }
            var $me = $(this);
            DistrictService.setWardDataByDistrict($me.val(), $me.attr('ward'))
        })

        $('.ward').select2({ data: null }).on('change', function () {
            var ward = $(this).select2('data');
            if (ward.length) {
                $scope.patient.ward = {
                    code: null,
                    en_name: ward[0].text,
                    vi_name: ward[0].text,
                    ward_id: ward[0].id
                }
            } else {
                $scope.patient.ward = {
                    code: null,
                    en_name: "",
                    vi_name: "",
                    ward_id: ""
                }
            }
        })

    }

    assignEvent()

    // Profile Event 
    $scope.EditProfile = function (profile) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/user_management/patient/popup_profile.html',
            locals: {
                phone: $scope.phone,
                profile: profile,
                relation: $scope.relation
            },
            controller: function (scope, locals) {
                scope.relation = locals.relation;
                scope.profile = locals.profile;
                scope.phone = locals.phone;
                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    scope.msgDanger = scope.msgSuccess = ""
                    scope.rdSex = scope.rdHisSex = 'male'
                    var profile = scope.profile;
                    scope.selectedProvince = profile.location.province;
                    scope.selectedDistrict = profile.location.district;
                    scope.selectedWard = profile.location.ward;
                    scope.profileName = profile.last_name.trim() + ' ' + scope.profile.first_name;
                    scope.inputAddress = profile.location.address;
                    scope.profileBirthday = profile.birthday;
                    scope.rdSex = profile.sex;
                    scope.profileBirthday = $filter('date')(profile.birthday, 'MM/dd/yyyy')
                    scope.his_profile = profile.his_profile;
                    scope.ung_buou = profile.ung_buou;
                    scope.nhi_dong = profile.nhi_dong
                    scope.profileBirthday = moment( scope.profileBirthday,'MM/DD/YYYY').format('DD/MM/YYYY');
                    scope.his_profile.birthday = moment(scope.his_profile.birthday).format('DD/MM/YYYY');
                    scope.rdHisSex = scope.his_profile.sex;
                    scope.selectedRelation = profile.relationship;
                    scope.inputPhone = (profile.phone && profile.phone != 'false') ? profile.phone : profile.phones[0];
                    scope.view_benh_an_dt =   profile.hasOwnProperty("view_benh_an_dt") ? profile.view_benh_an_dt : {
                        hong_duc: {ignore_num: 0, is_view: false}
                    }
                    console.log("scope.view_benh_an_dt ====");
                    console.log(scope.view_benh_an_dt);
                }

                scope.save = function (evt) {
                    evt.preventDefault();
                    //return alert(scope.proileFrm ? true: false);
                    if (!scope.proileFrm.$valid)
                        return scope.msgDanger = "Vui lòng điền thông tin đúng."


                    var dateBirthday = angular.element("#dateBirthday").val();
                    var profileUpdate = {
                        name: scope.profileName,
                        sex: scope.rdSex,
                        birthday: commonService.formatTime(dateBirthday, 'DD/MM/YYYY'),
                        relationship: scope.selectedRelation,
                        location: {
                            address: scope.inputAddress,
                            province: scope.selectedProvince,
                            district: scope.selectedDistrict,
                            ward: scope.selectedWard
                        },
                        phone: scope.inputPhone
                    }

                    //alert(JSON.stringify(profileUpdate));

                    if (scope.his_profile) {
                        profileUpdate.his_profile = scope.his_profile;
                        profileUpdate.his_profile.birthday = moment(dateBirthday, 'DD/MM/YYYY').format('YYYY/MM/DD HH:mm');
                        profileUpdate.his_profile.sex = scope.rdHisSex;
                    }

                    if(scope.ung_buou){
                        profileUpdate.ung_buou = scope.ung_buou
                    }

                    if(scope.ung_buou){
                        profileUpdate.nhi_dong = scope.nhi_dong
                    }

                    if(scope.view_benh_an_dt){
                        profileUpdate.view_benh_an_dt = scope.view_benh_an_dt
                    }


                    // Save 
                    $http({
                        url: UPDATE_PROFILE.replace(":id", scope.profile._id),
                        method: 'PUT',
                        data: {
                            one_health_msg: profileUpdate
                        },
                        json: true
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            return scope.msgSuccess = "Lưu thành công";
                            scope.close();
                        }

                        scope.msgDanger = "Có lỗi lưu dữ liệu"


                    })
                    //alert(JSON.stringify(profileUpdate));
                }

                scope.searchProvince = function (text) {
                    //alert(text);
                    var params = {
                        search: text
                    }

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
            }
        }).finally(function () {
            $scope.searchPhone($scope.patient.username);
        })
    }

    $scope.DeleteProfile = function (profile) {
        var confirm = $mdDialog.confirm()
            .title(`Xác nhận`)
            .textContent(`Bạn có chắc mún xóa profile ${profile.last_name} ${profile.first_name} ?`)
            .targetEvent(event)
            .ok('Yes')
            .cancel('No');

        $mdDialog.show(confirm).then(function () {
            $http({
                url: DELETE_PROFILE.replace(":id", profile._id),
                method: 'DELETE'
            }).then(function (success) {
                data = commonService.Success(success);
                if (data) {
                    var profiles = $scope.profiles;
                    $scope.profiles.splice(profiles.indexOf(profile), 1);
                    $scope.searchPhone($scope.patient.username);
                }
            })
        }, function () {
            // No thing
        });
    }

    $scope.AddProfile = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/user_management/patient/popup_profile.html',
            locals: {
                user: $scope.patient._id,
                relation: $scope.relation
            },
            controller: function (scope, locals) {
                var user = locals.user;
                scope.relation = locals.relation;
                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.searchProvince = function (text) {
                    //alert(text);
                    var params = {
                        search: text
                    }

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


                scope.init = function () {
                    scope.selectedRelation = 'owner'
                    scope.rdSex = 'male';
                    scope.rdHisSex = 'male';
                }

                scope.save = function (evt) {
                    evt.preventDefault;
                    var isValid = false;
                    //alert(scope.proileFrm.$valid)
                    //console.log(scope.proileFrm.$error)
                    if (!scope.proileFrm.$valid)
                        return scope.msgDanger = "Vui lòng điền đủ thông tin.";
                    var dateBirthday = angular.element("#dateBirthday").val();
                    var newprofile = {
                        name: scope.profileName,
                        sex: scope.rdSex,
                        birthday:  commonService.formatTime(dateBirthday, 'DD/MM/YYYY'),
                        relationship: scope.selectedRelation,
                        location: {
                            address: scope.inputAddress,
                            province: scope.selectedProvince,
                            district: scope.selectedDistrict,
                            ward: scope.selectedWard
                        },
                        user: user,
                        phone: scope.inputPhone
                    }

                    if (scope.his_profile) {
                        newprofile.his_profile = scope.his_profile;
                        newprofile.his_profile.birthday =  moment(commonService.formatTime(dateBirthday, 'DD/MM/YYYY')).format('YYYY/MM/DD HH:mm');
                        newprofile.his_profile.sex = scope.rdHisSex;
                    }

                    console.log(JSON.stringify(newprofile))
                    // Save 
                    $http({
                        url: CREATE_PROFILE,
                        method: 'POST',
                        data: {
                            one_health_msg: newprofile
                        },
                        json: true
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            scope.msgSuccess = "Lưu thành công";
                            return scope.close();
                        }


                        if (success.data.error) {
                            switch (success.data.error.name) {
                                case 'ProfileLimit':
                                    scope.msgDanger = "Số hồ sơ của bạn đã vượt quá giới hạn."
                                    break;
                                case 'ExistProfile':
                                    scope.msgDanger = "Thông tin profile của bạn đã tồn tại vui lòng kiểm tra lại."
                                    break;
                                default:
                                    scope.msgDanger = "Có lỗi lưu dữ liệu"
                            }

                        }

                    })

                }
            }
        }).finally(function () {
            $scope.searchPhone($scope.patient.username);
        })
    }
})