var UPLOAD_IMG_PRATICE_CERTIFICATE = '/images/doctor/:id/pratice_certificate'
angular.module("myApp").controller("EditDoctorController", function (
    $scope, $filter, $location, $routeParams, md5, $http,
    PaymentHistoryService, AccountService, UserService, $mdDialog,
    $timeout, $cookies,  SpecialityService, imageService,
    commonService,$localStorage, $window, ScheduleService, ProvinceService, DistrictService) {
    $scope.root = $localStorage.isRoot;
    $scope.imgAvatar = ''
    $scope.myImage = ''
    $scope.myCroppedImage = ''
    $scope.years = []
    $scope.specialities = []
    $scope.images_diploma = []
    $scope.images_pratice_certificate = [];
    $scope.selection_specialities = []
    $scope.isModifyPassword = false
    $scope.user = $cookies.get("user")
    $scope.id = $routeParams.id
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages = []
    $scope.scheduleActive = '0'
    // default value
    $scope.accountBalance = 0
    $scope.id = $routeParams.id
    $scope.scheduletime = []
    $scope.listProvinces = null


    $scope.schedule = {
        "doctor": "",
        province: {
            "code": 0,
            "en_name": "",
            "vi_name": "",
            province_id: 0
        },
        district: {
            "en_name": "",
            "vi_name": "",
            "district_id": 0
        },
        ward: {
            "en_name": "",
            "vi_name": "",
            "auto_suggest_code": "",//LDDL12
            "ward_id": 0
        },
        "address": "",
        "repeat_week": 0,
        "modified_time": "",
        "created_time": "",
        "status": 1,
        "schedule": [
            {
                "time_set": [
                    /*{
                        "to" : 1050,
                        "from" : 840
                    }*/
                ],
                "appointment_schedules": [],
                "day_of_week": 0
            }
        ],
        areas: [
            {
                province: {
                    code: 0,
                    "en_name": "",
                    "vi_name": "",
                    province_id: 0
                },
                district: {
                    "en_name": "",
                    "vi_name": "",
                    district_id: 0
                }
            }
        ],
        "lat": 0,
        "lng": 0,
        "amount": 0,
        "disabled": 0,
        "plan_time": 60
    }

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

    function getProvinceObject(data, control, controlData, callback) {
        var province_id = data.province ? data.province.province_id : null
        var district_id = data.district ? data.district.district_id : null
        var ward_id = data.ward ? data.ward.ward_id : null
        ProvinceService.assignProvinceDistrictWardToControl(control, province_id, district_id, ward_id, controlData, callback)
    }

    function getProvinceMultibleDistrictObject(data, control, controlData, callback) {
        var areas = data.areas
        var province_id = areas[0] ? areas[0].province.province_id : null
        var district_id = []
        if (areas.length > 0) {
            for (var i = 0; i < areas.length; i++) {
                district_id.push(areas[i].district.district_id)
            }
        }
        ProvinceService.assignProvinceDistrictWardToControl(control, province_id, district_id, null, controlData, callback)
    }

    var Init = function () {
        // Load speciality
        SpecialityService.GetAll(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu chuyên khoa.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.specialities = result.data.one_health_msg;
            }

        })

        var optionQuery = "showPassword=true"
        UserService.FindUserByID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg[0]) {
                $scope.doctor = result.data.one_health_msg[0];
                $scope.doctor.username = parseInt($scope.doctor.username);
                if ($scope.doctor.doctor_profile && $scope.doctor.doctor_profile.diploma_img && $scope.doctor.doctor_profile.diploma_img.length > 0) {
                    for (var i = 0; i < $scope.doctor.doctor_profile.diploma_img.length; i++) {
                        var imgUrL = {
                            id: $scope.doctor.doctor_profile.diploma_img[i]._id,
                            url: $scope.doctor.doctor_profile.diploma_img[i].url,
                            deletable: true
                        }

                        $scope.images_diploma.push(imgUrL);

                    }
                }

                if ($scope.doctor.doctor_profile && $scope.doctor.doctor_profile.specialities && $scope.doctor.doctor_profile.specialities.length > 0) {
                    for (var i = 0; i < $scope.doctor.doctor_profile.specialities.length; i++) {
                        $scope.selection_specialities.push($scope.doctor.doctor_profile.specialities[i]._id)
                    }
                }


                if ($scope.doctor.birthday) {
                    $scope.doctor.birthday = $filter('date')($scope.doctor.birthday, "MM/dd/yyyy");
                }

                if ($scope.doctor.avatar && $scope.doctor.avatar.url) {
                    $scope.doctor.avatar.url = $scope.doctor.avatar.url + "?" + (new Date).getTime();
                }

                if($scope.doctor.doctor_profile.practice_certificate_img)
                    $scope.images_pratice_certificate = [{ id : $scope.doctor.doctor_profile.practice_certificate_img._id , url : $scope.doctor.doctor_profile.practice_certificate_img.url  }]

                getProvinceObject($scope.doctor, '.doctor_province', null, function (provinces) {
                    $scope.listProvinces = provinces;
                })
            }

        }, optionQuery)
        // Get balance Account.
        AccountService.GetAccountByUserID($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                if (err)
                    return console.log(err);
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.accountBalance = result.data.one_health_msg[0].balance;
            }
        })
    }

    $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
    };
    // gallery methods
    $scope.methods = {};
    $scope.methods1 = {};

    // so you will bind openGallery method to a button on page
    // to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function () {
        $scope.methods.open();
    };

    // Similar to above function
    $scope.closeGallery = function () {
        $scope.methods.close();
    };

    $scope.nextImg = function () {
        $scope.methods.next();
    };

    $scope.prevImg = function () {
        $scope.methods.prev();
    };

    $scope.delete = function (img, cb) {
        cb();
    }

    $scope.AddImage = function (event) {
        $timeout(function () {
            angular.element('#imgDiploma').trigger('click');
        }, 50);
    }

    $scope.AddPraticeCertificate = function (event) {
        $timeout(function () {
            angular.element('#imgPraticeCertificate').trigger('click');
        }, 50);
    }

    var imgDiplomaChange = function (evt) {
        if (evt.currentTarget.files[0]) {
            $scope.addNewDiploma = true;
            var file = evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            reader.onload = function (evt) {
                try {
                    $scope.$apply(function ($scope) {
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: evt.target.result,
                            deletable: true
                        }
                        $scope.images_diploma.push(imgBase64)
                        console.log($scope.images_diploma);
                    });
                } catch (ex) {

                }

            };
            reader.readAsDataURL(file);
        }
    }



    angular.element(document.querySelector('#imgDiploma')).on('change', imgDiplomaChange);
    angular.element(document.querySelector('#imgPraticeCertificate')).on('change', imgPracticeCertificateChange);

    $scope.SpecialityCheckClick = function (specialities) {
        var index_select = $scope.selection_specialities.indexOf(specialities._id)
        if (index_select > -1) {
            $scope.selection_specialities.splice(index_select, 1);
        } else {
            $scope.selection_specialities.push(specialities._id);
        }
        console.log($scope.selection_specialities)
    }

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.EditDcotor = function (evt, doctor) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        $scope.doctor.birthday = new Date(datetimepicker.val());
        if (!doctor.doctor_profile)
            doctor.doctor_profile = {}
        doctor.doctor_profile.specialities = $scope.selection_specialities;
        if ($scope.isModifyPassword) {
            doctor.password = md5.createHash(doctor.password);
        }

        if (doctor.avatar && doctor.avatar._id) {
            doctor.avatar.id = doctor.avatar._id;
        }
        var chkDoctorPriority = $('#chkDoctorPriority');
        if (chkDoctorPriority.prop('checked')) {
            doctor.priority = (new Date()).getTime();
        } else {
            doctor.priority = 1;
        }

        if (doctor.doctor_profile.diploma_img) {
            console.log("original diploma img : %s", doctor.doctor_profile.diploma_img.length)
            console.log("original add img : %s", $scope.images_diploma.length)
            var img_diploma = []
            if ($scope.images_diploma.length == 0) {
                doctor.doctor_profile.diploma_img = img_diploma;
            } else {
                for (var i = 0; i < doctor.doctor_profile.diploma_img.length; i++) {
                    for (var j = 0; j < $scope.images_diploma.length; j++) {
                        if (doctor.doctor_profile.diploma_img[i]._id == $scope.images_diploma[j].id) {
                            console.log(doctor.doctor_profile.diploma_img[i]._id)
                            img_diploma.push(doctor.doctor_profile.diploma_img[i]._id);
                            $scope.images_diploma.splice(j, 1);
                            break;
                        }
                    }
                }
                doctor.doctor_profile.diploma_img = img_diploma;
            }
            console.log(img_diploma);
            console.log("diploma img : %s", doctor.doctor_profile.diploma_img.length)
            console.log("diploma img  add : %s", $scope.images_diploma.length)

        }

        if($scope.selectedType && $scope.selectedType == 3){
            doctor.type = 3;
        }

        UserService.UpdateByID($scope.id, doctor, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi khi thêm bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            var doctorInfo = result.data.one_health_msg;
            if (!doctorInfo || !doctorInfo._id) {
                return;
            }
            // Upload Avatar
            if ($scope.imgAvatar != '') {
                imageService.Create($scope.imgAvatar, 1, doctorInfo._id, function (err, result) {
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

                    for (var i = 0; i < $scope.images_diploma.length; i++) {
                        console.log("diploma %s", i + 1);
                        $timeout(imageService.Create($scope.images_diploma[i].url, 3, doctorInfo._id, function (err, result) {
                            if (err) {
                                console.log(err);
                                return
                            }
                        }), 500);

                    }

                    $location.path("/doctor-list");
                })
            } else {
                for (var i = 0; i < $scope.images_diploma.length; i++) {
                    console.log("diploma %s", i + 1);
                    $timeout(imageService.Create($scope.images_diploma[i].url, 3, doctorInfo._id, function (err, result) {
                        if (err) {
                            console.log(err);
                            return
                        }
                    }), 500);

                }

                $location.path("/doctor-list");
            }

            // Upload Image 
            if ($scope.imgPraticeCertificate) {
                UploadPracitceCertificate();
            }

        })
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
        var date_start = $("#doctor_edit_date_start");
        var date_end = $("#doctor_edit_date_end");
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
    /*
     * Accept/Disable Amount Schedule
     */
    $scope.AcceptStatus = function () {
        if ($scope.schedule && $scope.schedule.status) {
            var status = -1
            //alert($scope.scheduleActive.toString());
            if ($scope.scheduleActive.toString() == '1') {
                status = 1;
            }
            if ($scope.schedule && $scope.schedule._id) {
                ScheduleService.UpdateStatusAndAmount($scope.user, $scope.schedule._id, status, $scope.schedule.amount, function (err, result) {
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


                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Cập nhật thành công.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }

                })
            }
        }
    }
    // function for paging
    $scope.SetPage = function (page) {
        $scope.current_page = page;
        var options = {
            page: $scope.current_page
        }
        var dateFrom = "2017-07-01T00:00:00.000Z";
        var dateTo = "2017-07-02T00:00:00.000Z";
        var date_start = $("#doctor_edit_date_start");
        var date_end = $("#doctor_edit_date_end");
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
            var date_start = $("#doctor_edit_date_start");
            var date_end = $("#doctor_edit_date_end");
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

    $scope.checkIfInfoValid = checkIfInfoValid


    //Schedule=================================================================
    $scope.updateSchedule = function () {
        var data = $scope.schedule
        data = {
            findData: { doctor: $scope.id },
            updateData: data
        }
        commonService.sendRequestWithPermission('schedule.update', data, '/schedules/users', 'PUT', function (result) {
            if (!result.data)
                return
            $scope.msg['save_success'] = true
            $timeout(function () {
                $window.location.href = '#!/doctor-list'
            }, 1000)
        })
    }

    $scope.addItem = function (itemdata, day) {
        var data = {
            to: itemdata.to,
            from: itemdata.from,
            day: day,
            doctor: $scope.id
        }
        if (!checkIfSelectedTimeValid(day, data.from, data.to)) {
            $scope.msg['day' + day.toString()].fail = true;
            return;
        }
        commonService.sendRequestWithPermission(
            'schedule.add', data,
            'schedules/users/' + $scope.id, 'POST', function (result) {
                var schedule = result.data.one_health_msg;
                resetFormAndUpdateSchedule(schedule[0].schedule)
                $scope.msg['day' + day.toString()].fail = false
            })
    }

    $scope.saveItem = function (itemdata, day) {
        var data = {
            doctor: $scope.id,
            to: itemdata.to,
            _id: itemdata._id,
            from: itemdata.from,
            day: day
        }
        if (!checkIfSelectedTimeValid(day, data.from, data.to, data._id)) {
            $scope.msg['day' + day.toString()].fail = true;
            return;
        }
        commonService.sendRequestWithPermission(
            'schedule.update', data,
            'schedules/users/' + $scope.id, 'PUT', function (result) {
                var schedule = result.data.one_health_msg;
                resetFormAndUpdateSchedule(schedule[0].schedule)
            })
    }

    $scope.removeItem = function (itemdata, day) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận')
            .textContent('Bạn muốn xóa lịch hẹn từ ' + itemdata.from + ' - ' + itemdata.to)
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function () {
            itemdata.doctor = $scope.id;
            itemdata.day = day;
            commonService.sendRequestWithPermission(
                'schedule.remove', itemdata,
                'schedules/users/' + $scope.id, 'DELETE', function (result) {
                    var schedule = result.data.one_health_msg;
                    resetFormAndUpdateSchedule(schedule[0].schedule)
                })
        }, function () {
            console.log("bạn đã hủy bỏ")
        });
    }

    $scope.editItem = function (item, day) {
        switch (day) {
            case 'monday':
                $scope.monday = item;
                break;
            case 'tuesday':
                $scope.tuesday = item;
                break;
            case 'wednesday':
                $scope.wednesday = item;
                break;
            case 'thurday':
                $scope.thurday = item;
                break;
            case 'friday':
                $scope.friday = item;
                break;
            case 'saturday':
                $scope.saturday = item;
                break;
            case 'sunday':
                $scope.sunday = item;
                break;
        }
    }

    $scope.getScheduleByDateRange = function () {
        ScheduleService.getScheduleByDateRange()
    }

    $scope.jumpToPlusWeek = function () {
        ScheduleService.render(1);
    }

    $scope.jumpToSubWeek = function () {
        ScheduleService.render(-1);
    }

    $scope.jumpToCurrentWeek = function () {
        ScheduleService.render(0);
    }

    $scope.getWeekInfo = function () { }

    $scope.repeatScheduleAction = function (isRepeat) {
        if (isRepeat)
            return $('#appointment_date_end, #appointment_date_start').attr('disabled', 'disabled')
        return $('#appointment_date_end, #appointment_date_start').removeAttr('disabled', 'disabled')
    }

    //Execute
    Init()
    assignEvent()
    assignTabProfileEvent()
    resetForm()
    getScheduleByDate()

    function checkIfInfoValid() {
        if ($scope.schedule.plan_time == 'undefined' || parseInt($scope.schedule.plan_time) < 0)
            $scope.schedule.plan_time = 0
        if ($scope.schedule.amount == 'undefined' || parseInt($scope.schedule.amount) < 0)
            $scope.schedule.amount = 0
        if ($.trim($('.schedule_province').val()) == '' || $.trim($('.schedule_district').val()) == ''
            || $.trim($('.schedule_ward').val()) == '' || $scope.schedule.address == ''
            || $.trim($('.schedule_province_area').val()) == '' || $.trim($('.schedule_district_area').val()) == ''
            || $scope.schedule.plan_time == 0) {
            return $('.btn-do-update-schedule').attr('disabled', 'disabled')
        }
        return $('.btn-do-update-schedule').removeAttr('disabled', 'disabled')
    }

    function assignTabProfileEvent() {
        $('.doctor_province').select2({ data: null }).on('change', function () {
            var province = $(this).select2('data');
            if (province.length == 0)
                return
            $scope.doctor.province = {
                code: "",
                "en_name": province[0].text || '',
                "vi_name": province[0].text || '',
                province_id: province[0].id
            }
            $('.ward').select2({ data: null }).val(null).trigger('change.select2')
            var $me = $(this);
            DistrictService.setDistrictDataByProvince($me.val(), $me.attr('district'))
        })

        $('.doctor_district').select2({ data: null }).on('change', function () {
            var district = $(this).select2('data');
            if (district.length) {
                $scope.doctor.district = {
                    code: "",
                    en_name: district[0].text,
                    vi_name: district[0].text,
                    district_id: district[0].id
                }
            } else {
                $scope.doctor.district = {
                    code: "",
                    en_name: "",
                    vi_name: "",
                    district_id: ""
                }
            }
            var $me = $(this);
            DistrictService.setWardDataByDistrict($me.val(), $me.attr('ward'))
        })

        $('.doctor_ward').select2({ data: null }).on('change', function () {
            var ward = $(this).select2('data');
            if (ward.length) {
                $scope.doctor.ward = {
                    code: "",
                    en_name: ward[0].text,
                    vi_name: ward[0].text,
                    ward_id: ward[0].id
                }
            } else {
                $scope.doctor.ward = {
                    code: "",
                    en_name: "",
                    vi_name: "",
                    ward_id: ""
                }
            }
        })

        // schedule
        $('.schedule_province').select2({ data: null }).on('change', function () {
            var province = $(this).select2('data');
            if (province.length == 0)
                return
            $scope.schedule.province = {
                code: "",
                "en_name": province[0].text || '',
                "vi_name": province[0].text || '',
                province_id: province[0].id
            }
            var $me = $(this)
            $('.schedule_ward').select2({ data: null }).val(null).trigger('change.select2')
            DistrictService.setDistrictDataByProvince($me.val(), $me.attr('district'), null, null, checkIfInfoValid)
        })

        $('.schedule_district').select2({ data: null }).on('change', function () {
            var district = $(this).select2('data')
            if (district.length) {
                $scope.schedule.district = {
                    code: "",
                    en_name: district[0].text,
                    vi_name: district[0].text,
                    district_id: district[0].id
                }
            } else {
                $scope.schedule.district = {
                    code: "",
                    en_name: "",
                    vi_name: "",
                    district_id: ""
                }
            }
            var $me = $(this)
            DistrictService.setWardDataByDistrict($me.val(), $me.attr('ward'), null, null, checkIfInfoValid)
        })

        $('.schedule_ward').select2({ data: null }).on('change', function () {
            var ward = $(this).select2('data')
            if (ward.length) {
                $scope.schedule.ward = {
                    code: "",
                    en_name: ward[0].text,
                    vi_name: ward[0].text,
                    ward_id: ward[0].id
                }
            } else {
                $scope.schedule.ward = {
                    code: "",
                    en_name: "",
                    vi_name: "",
                    ward_id: ""
                }
            }
            checkIfInfoValid()
        })

        // schedule
        $('.schedule_province_area').select2({ data: null }).on('change', function () {
            var province = $(this).select2('data')
            if (province.length == 0)
                return
            $scope.schedule.province = {
                code: "",
                "en_name": province[0].text || '',
                "vi_name": province[0].text || '',
                province_id: province[0].id
            }
            var $me = $(this)
            DistrictService.setDistrictDataByProvince($me.val(), $me.attr('district'), null, null, checkIfInfoValid)
        })

        $('.schedule_district_area').select2({ data: null }).on('change', function () {
            var districts = $(this).select2('data');
            var province = $('.schedule_province_area').select2('data')[0];
            var areas = [];
            for (var i = 0; i < districts.length; i++) {
                var item = {
                    district: {
                        en_name: districts[i].text,
                        vi_name: districts[i].text,
                        district_id: districts[i].id
                    },
                    province: {
                        code: "",
                        en_name: province.text,
                        vi_name: province.text,
                        province_id: province.id
                    }
                }
                areas.push(item);
            }
            $scope.schedule.areas = areas;
            checkIfInfoValid()
        })

    }

    function resetFormAndUpdateSchedule(schedule) {
        $scope.scheduletime = renderTimeset(schedule);
        $scope.schedule.schedule = schedule;
        resetForm();
    }

    // Check if new time is valid in day
    function timeToSecond(time) { // '09:45:20'
        var minute = time.split(':');
        return 60 * (parseInt(minute[0])) + parseInt(minute[1]);
    }

    /* o_start, o_end, n_start, n_end */
    function isValidTime(a, b, c, d) {
        a = timeToSecond(a);
        b = timeToSecond(b);
        c = timeToSecond(c);
        d = timeToSecond(d);
        return !((c < a && (d > a && d < b)) || (c > a && c < b) || (c > a && d < b) || (c < a && d > b));
    }

    function checkIfSelectedTimeValid(day, c, d, curId) {
        if (timeToSecond(c) >= timeToSecond(d))
            return false;
        var schedule = $scope.schedule.schedule;
        schedule = schedule[day] || [];
        var list = schedule.time_set || [];
        if (curId && list.length != 0) { // item time set id
            list = list.filter(function (obj) {
                return obj._id != curId;
            })
        }
        return checkValidWithList(list, c, d);
    }

    function checkValidWithList(list, c, d) {
        for (var i = 0; i < list.length; i++) {
            if (!isValidTime(list[i].from, list[i].to, c, d))
                return false;
        }
        return true;
    }

    function renderTimeset(schedule) {
        var arr = []
        for (var i = 0; i < schedule.length; i++) {
            if (schedule[i] == null)
                continue
            for (var j = 0; j < schedule[i].time_set.length; j++) {
                var from = parseInt(schedule[i].time_set[j].from)
                var to = parseInt(schedule[i].time_set[j].to)
                var from_minute = from % 60
                var from_hour = Math.floor(from / 60)
                var to_minute = to % 60
                var to_hour = Math.floor(to / 60)
                schedule[i].time_set[j].from = from_hour.toString() + ':' + from_minute.toString()
                schedule[i].time_set[j].to = to_hour.toString() + ':' + to_minute.toString()
            }
            arr['day' + schedule[i].day_of_week.toString()] = schedule[i]
        }
        return arr
    }

    function getScheduleByDate() {
        commonService.sendRequestWithPermission(
            'schedule.get', {},
            'schedules/getByDoctor/' + $scope.id, 'GET', function (result) {
                var data = result.data.one_health_msg
                var callback = function () {
                    $timeout(function () {
                        getProvinceObject($scope.schedule, '.schedule_province', $scope.listProvinces)
                    }, 1000)
                    $timeout(function () {
                        getProvinceMultibleDistrictObject($scope.schedule, '.schedule_province_area', $scope.listProvinces, function () { checkIfInfoValid() })
                    }, 1500)
                }
                if (data.length == 0 || $.isEmptyObject(data)) {
                    $scope.scheduletime = []
                    callback()
                    return
                }
                $scope.schedule = data[0]
                if ($scope.schedule.status != -1) {
                    $scope.scheduleActive = '1'
                }
                $scope.scheduletime = renderTimeset(data[0].schedule)
                $scope.repeatScheduleAction($scope.schedule.repeat_week)
                $scope.schedule.active_time = moment($scope.schedule.active_time).format("MM/DD/YYYY")
                $scope.schedule.expire_time = moment($scope.schedule.expire_time).format("MM/DD/YYYY")
                callback()
            });
    }

    function assignEvent() {
        $('.timepicker').datetimepicker({ format: 'HH : mm', ignoreReadonly: true })
        $('.monday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.monday.from = val
            }, 11);
        })
        $('.tuesday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.tuesday.from = val
            }, 11);
        })
        $('.wednesday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.wednesday.from = val
            }, 11);
        })
        $('.thurday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.thurday.from = val
            }, 11);
        })
        $('.friday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.friday.from = val
            }, 11);
        })
        $('.saturday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.saturday.from = val
            }, 11);
        })
        $('.sunday.starttime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.sunday.from = val
            }, 11);
        })

        $('.monday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.monday.to = val
            }, 11);
        })
        $('.tuesday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.tuesday.to = val
            }, 11);
        })
        $('.wednesday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.wednesday.to = val
            }, 11);
        })
        $('.thurday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.thurday.to = val
            }, 11);
        })
        $('.friday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.friday.to = val
            }, 11);
        })
        $('.saturday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.saturday.to = val
            }, 11);
        })
        $('.sunday.endtime').on('dp.change', function () {
            var val = $(this).val();
            $timeout(function () {
                $scope.sunday.to = val
            }, 11);
        })

        // tabs
        $('.subTab li.sub').bind('click', function () {
            if ($(this).is('.active'))
                return;
            var showTab = $(this).find('span').attr('href');
            var $tab = $(showTab);
            $('.subTab li.sub').removeClass('active');
            $(".tab-content.tab_days .tab-pane").removeClass('active');
            $(this).addClass('active');
            $tab.addClass('active');
        })

        //appointment_start_date
        $('#appointment_date_start').datetimepicker({
            format: 'MM/DD/YYYY',
            ignoreReadonly: true
        }).on("dp.change", function (e) {
            $('#appointment_date_end').data("DateTimePicker").minDate(e.date)
            var val = $(this).val()
            $timeout(function () {
                $scope.schedule.active_time = val
            }, 11)
        })

        $('#appointment_date_end').datetimepicker({
            format: 'MM/DD/YYYY',
            ignoreReadonly: true
        }).on("dp.change", function (e) {
            $('#appointment_date_start').data("DateTimePicker").maxDate(e.date)
            var val = $(this).val()
            $timeout(function () {
                $scope.schedule.expire_time = val
            }, 11)
        })
    }

    function resetForm() {
        $scope.monday = {};
        $scope.tuesday = {};
        $scope.wednesday = {};
        $scope.thurday = {};
        $scope.friday = {};
        $scope.saturday = {};
        $scope.sunday = {};
        $scope.msg = [];
        $scope.msg['day0'] = { fail: false };
        $scope.msg['day1'] = { fail: false };
        $scope.msg['day2'] = { fail: false };
        $scope.msg['day3'] = { fail: false };
        $scope.msg['day4'] = { fail: false };
        $scope.msg['day5'] = { fail: false };
        $scope.msg['day6'] = { fail: false };
        $scope.msg['day7'] = { fail: false };
        $scope.msg['save_success'] = false;
    }

    function imgPracticeCertificateChange(evt) {
        //alert(1);
        if (evt.currentTarget.files[0]) {
            $scope.imgPraticeCertificate = true;
            var file = evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            reader.onload = function (evt) {
                try {
                    $scope.images_pratice_certificate = [];
                    $scope.$apply(function ($scope) {
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: evt.target.result,
                            deletable: true
                        }
                        $scope.images_pratice_certificate.push(imgBase64)
                    });
                } catch (ex) {

                }

            };
            reader.readAsDataURL(file);
        }
    }

    function UploadPracitceCertificate() {
        for (var i = 0; i < $scope.images_pratice_certificate.length; i++) {
            //console.log("pratice certificate %s", i + 1);
            CallAPICreateImgPracticeCertificate(i);
        }
    }

    function CallAPICreateImgPracticeCertificate(index){  
        var url = UPLOAD_IMG_PRATICE_CERTIFICATE;
        url = url.replace(':id', $scope.id);
        console.log("$scope.images_pratice_certificate ", $scope.images_pratice_certificate)
        $http({
            url: url,
            method: 'POST',
            data: {
                one_health_msg: {
                    imgData: $scope.images_pratice_certificate[index].url
                }
            }
        }).then(success => { console.log("Update") })
    }
})