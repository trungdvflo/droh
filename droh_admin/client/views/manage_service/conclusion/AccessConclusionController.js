var FIND_DOCTOR = "/other_hos/doctors";
var FIND_USER = "/users/find";
var SAVE_CONClUSION = "/order/:id/conclusion"; // method PUT
var GET_CONCLUSION = "/order/:id/conclusion"; // method GET
// var FIND_DOCTOR_DROH = "";
// var FIND_CONCLUSION = "";
angular.module("myApp").controller("AccessConclusionController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService, $localStorage, $storageService) {
    $scope.root = $localStorage.isRoot
    $scope.doctor = $localStorage.doctor;
    // $scope.conclusion_permission = {
    //     edit_kham_noi : false,
    //     edit_kham_ngoai : false,
    //     edit_tieu_su : false,
    //     edit_kham_tl : false,
    //     edit_kham_san : false,
    //     edit_kham_mat : false,
    //     edit_kham_tmh : false,
    //     edit_kham_rhm : false,
    //     edit_kham_da_lieu : false,
    //     edit_can_lam_san : false,
    //     edit_ket_luan : false,
    // }

    $scope.conclusion_permission = $localStorage.conclusion_permission;

    $scope.isSearchDoctor = true;
    if ($scope.doctor) {
        $scope.doctor.name = $scope.doctor.last_name + ' ' + $scope.doctor.first_name;
    }
    //$scope.permission =  $storageService.getSessionStorage('permission_by_user');
    $scope.searchOtps = [
        {
            key: "phone",
            value: "Số điện thoại"
        },
        {
            key: "patient_code",
            value: "Mã bệnh nhân"
        }
    ]



    $scope.init = function () {
        $scope.phan_loai = [
            {
                key: "Phân loại",
                value: ""
            },
            {
                key: "Loại 1",
                value: "1"
            },
            {
                key: "Loại 2",
                value: "2"
            },
            {
                key: "Loại 3",
                value: "3"
            },
            {
                key: "Loại 4",
                value: "4"
            },
            {
                key: "Loại 5",
                value: "5"
            }
        ]
        $scope.selectedFilter = "patient_code";
        $scope.chkDoctorTieuSu = 'droh';
        $scope.chkDoctorKhamTL = 'droh';
        $scope.chkDoctorKhamNoi = 'droh';
        $scope.chkDoctorKhamNgoai = 'droh';
        $scope.chkDoctorKhamSan = 'droh';
        $scope.chkDoctorKhamRHM = 'droh';
        $scope.chkDoctorKhamTMH = 'droh';
        $scope.chkDoctorKhamMat = 'droh';
        $scope.chkDoctorKhamDaLieu = 'droh';
        $scope.chkDoctorCanLamSan = 'droh';
        $scope.chkDoctorKetLuan = 'droh';
        $scope.his_conclusion = {
            tieu_su: {},
            kham_noi: {},
            kham_ngoai: {},
            kham_tl: {},
            kham_san: {},
            kham_mat: {},
            kham_tmh: {},
            kham_rhm: {},
            kham_da_lieu: {},
            can_lam_san: {},
            ket_luan: {}
        }
        if ($scope.root) {
            $scope.conclusion_permission = {
                edit_kham_noi: true,
                edit_kham_ngoai: true,
                edit_tieu_su: true,
                edit_kham_tl: true,
                edit_kham_san: true,
                edit_kham_mat: true,
                edit_kham_tmh: true,
                edit_kham_rhm: true,
                edit_kham_da_lieu: true,
                edit_can_lam_san: true,
                edit_ket_luan: true,
            }
        }
    }

    $scope.Search = function () {
        $scope.errorHandle = null;
        var selectedFilter = $scope.selectedFilter;
        var textSearch = $scope.textSearch;
        var errorHandle = {
            type: 'success',
            message: 'Thành công'
        }
        if (!selectedFilter || !textSearch) {
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng điền thông tin tìm kiếm.'
            }
        }
        var params = {
            show_service_pack: true,
            conclusion: true
        }
        if (selectedFilter == 'phone') {
            params.phone = textSearch
        } else if (selectedFilter == 'patient_code') {
            params.patient_code = textSearch
        }

        if ($scope.chkisClosed){
            params.close_conclusion = true;
        }

        $http({
            url: FIND_USER,
            method: 'GET',
            params: params
        }).then(suc => {
            var data = commonService.Success(suc, true);
            if (suc && suc.data.result.toString() != "true")
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Không tìm thấy thông tin.'
                }

            if (selectedFilter == 'phone') {
                $scope.list_profiles = [
                    {
                        name: "Không",
                        patient_code: ""
                    }
                ];
                $scope.selectedProfile = ""
                data.profiles.forEach(profile => {
                    $scope.list_profiles.push({
                        name: profile.name + '-' + profile.his_profile.patient_code,
                        patient_code: profile.his_profile.patient_code
                    })
                })
                return;
            }

            var address = ""
            var symbol = ""
            if (data.location) {
                if (data.location.address) {
                    address += symbol + data.location.address;
                    symbol = ", "
                }

                if (data.location.ward) {
                    address += symbol + data.location.ward.vi_name;
                    symbol = ", "
                }

                if (data.location.district) {
                    address += symbol + data.location.district.vi_name;
                    symbol = ", "
                }

                if (data.location.province) {
                    address += symbol + data.location.province.vi_name;
                    symbol = ", "
                }
            }

            $scope.patient = {
                name: data.name,
                phone: data.phone,
                birthday: moment(data.birthday).format('DD/MM/YYYY'),
                patient_code: data.patient_code,
                address: address,
                sex: data.sex == 'male' ? 'Nam' : 'Nữ'
            }

            $scope.exams = [
                {
                    name: "Chọn gói khám",
                    _id: ""
                }
            ]

            $scope.selectedExam = ""
            data.exam.forEach(item => {
                $scope.exams.push({
                    name: item.name,
                    _id: item.order_id
                })
            })
        })
    }

    $scope.ExamChange = function () {
        $scope.errorHandle = null;
        if ($scope.selectedExam) {
            var params = {
                show_conclusion: true
            };
            $http({
                url: GET_CONCLUSION.replace(":id", $scope.selectedExam),
                method: 'GET',
                params: params
            }).then(suc => {
                let data = commonService.Success(suc, true);

                console.log("data ", data);
                $scope.close = data.close
                $scope.his_conclusion = ConvertArrayToObject(data)
                if (data.his_conclusion) {
                    // Đã có kết luận
                    // console.log("data ",data);
                    // $scope.his_conclusion = ConvertArrayToObject(data)

                    console.log('$scope.his_conclusion.tieu_su.doctor_id ', $scope.his_conclusion.tieu_su.doctor_id)
                    if ($scope.his_conclusion.tieu_su.doctor_id) {
                        $scope.selectedDoctorTieuSu = {
                            name: $scope.his_conclusion.tieu_su.doctor_name,
                            id: $scope.his_conclusion.tieu_su.doctor_id,
                        }

                        $scope.chkDoctorTieuSu = $scope.his_conclusion.tieu_su.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorTieuSu = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorTieuSu = 'droh';
                    }


                    if ($scope.his_conclusion.kham_noi.doctor_id) {
                        $scope.selectedDoctorKhamNoi = {
                            name: $scope.his_conclusion.kham_noi.doctor_name,
                            id: $scope.his_conclusion.kham_noi.doctor_id,
                        }
                        $scope.chkDoctorKhamNoi = $scope.his_conclusion.kham_noi.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamNoi = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamNoi = 'droh';
                    }

                    if ($scope.his_conclusion.kham_tl.doctor_id) {
                        $scope.selectedDoctorKhamTL = {
                            name: $scope.his_conclusion.kham_tl.doctor_name,
                            id: $scope.his_conclusion.kham_tl.doctor_id,
                        }
                        $scope.chkDoctorKhamTL = $scope.his_conclusion.kham_tl.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamTL = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamTL = 'droh';
                    }

                    if ($scope.his_conclusion.kham_ngoai.doctor_id) {
                        $scope.selectedDoctorKhamNgoai = {
                            name: $scope.his_conclusion.kham_ngoai.doctor_name,
                            id: $scope.his_conclusion.kham_ngoai.doctor_id,
                        }
                        $scope.chkDoctorKhamNgoai = $scope.his_conclusion.kham_ngoai.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamNgoai = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamNgoai = 'droh';
                    }


                    if ($scope.his_conclusion.kham_rhm.doctor_id) {
                        $scope.selectedDoctorKhamRHM = {
                            name: $scope.his_conclusion.kham_rhm.doctor_name,
                            id: $scope.his_conclusion.kham_rhm.doctor_id,
                        }
                        $scope.chkDoctorKhamRHM = $scope.his_conclusion.kham_rhm.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamRHM = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamRHM = 'droh';
                    }

                    if ($scope.his_conclusion.kham_tmh.doctor_id) {
                        $scope.selectedDoctorKhamTMH = {
                            name: $scope.his_conclusion.kham_tmh.doctor_name,
                            id: $scope.his_conclusion.kham_tmh.doctor_id,
                        }
                        $scope.chkDoctorKhamTMH = $scope.his_conclusion.kham_tmh.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamTMH = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamTMH = 'droh';
                    }

                    if ($scope.his_conclusion.kham_san.doctor_id) {
                        $scope.selectedDoctorKhamSan = {
                            name: $scope.his_conclusion.kham_san.doctor_name,
                            id: $scope.his_conclusion.kham_san.doctor_id
                        }
                        $scope.chkDoctorKhamSan = $scope.his_conclusion.kham_san.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamSan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamSan = 'droh';
                    }

                    if ($scope.his_conclusion.kham_mat.doctor_id) {
                        $scope.selectedDoctorKhamMat = {
                            name: $scope.his_conclusion.kham_mat.doctor_name,
                            id: $scope.his_conclusion.kham_mat.doctor_id
                        }
                        $scope.chkDoctorKhamMat = $scope.his_conclusion.kham_mat.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamMat = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamMat = 'droh';
                    }

                    if ($scope.his_conclusion.kham_da_lieu.doctor_id) {
                        $scope.selectedDoctorKhamDaLieu = {
                            name: $scope.his_conclusion.kham_da_lieu.doctor_name,
                            id: $scope.his_conclusion.kham_da_lieu.doctor_id,
                        }
                        $scope.chkDoctorKhamDaLieu = $scope.his_conclusion.kham_da_lieu.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKhamDaLieu = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKhamDaLieu = 'droh';
                    }

                    if ($scope.his_conclusion.can_lam_san.doctor_id) {
                        $scope.selectedDoctorCanLamSan = {
                            name: $scope.his_conclusion.can_lam_san.doctor_name,
                            id: $scope.his_conclusion.can_lam_san.doctor_id,
                        }
                        $scope.chkDoctorCanLamSan = $scope.his_conclusion.can_lam_san.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorCanLamSan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorCanLamSan = 'droh';
                    }

                    if ($scope.his_conclusion.ket_luan.doctor_id) {
                        $scope.selectedDoctorKetLuan = {
                            name: $scope.his_conclusion.ket_luan.doctor_name,
                            id: $scope.his_conclusion.ket_luan.doctor_id,
                        }
                        $scope.chkDoctorKetLuan = $scope.his_conclusion.ket_luan.droh ? 'droh' : 'hong_duc';
                    } else {
                        if ($scope.doctor)
                        $scope.selectedDoctorKetLuan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.chkDoctorKetLuan = 'droh';
                    }
                } else {
                    if ($scope.doctor){
                        $scope.selectedDoctorTieuSu = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        
                        $scope.selectedDoctorKhamNoi = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamTL = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamNgoai = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamRHM = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamTMH = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamSan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamMat = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKhamDaLieu = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorKetLuan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                        $scope.selectedDoctorCanLamSan = {
                            name: $scope.doctor.name,
                            id: $scope.doctor._id
                        }
                    }
                 
                    $scope.chkDoctorTieuSu = 'droh';
                    $scope.chkDoctorKhamTL = 'droh';
                    $scope.chkDoctorKhamNoi = 'droh';
                    $scope.chkDoctorKhamNgoai = 'droh';
                    $scope.chkDoctorKhamSan = 'droh';
                    $scope.chkDoctorKhamRHM = 'droh';
                    $scope.chkDoctorKhamTMH = 'droh';
                    $scope.chkDoctorKhamMat = 'droh';
                    $scope.chkDoctorKhamDaLieu = 'droh';
                    $scope.chkDoctorCanLamSan = 'droh';
                    $scope.chkDoctorKetLuan = 'droh';
                }
            })
        } else {
            $scope.errorHandle = {
                type: 'error',
                message: 'Không tìm thấy thông tin gói khám'
            }
        }
    }

    $scope.SaveConlusion = function (type, closeExam) {
        $scope.errorHandle = null;
        if (!$scope.selectedExam || $scope.selectedExam == "") {
            return $scope.errorHandle = {
                type: 'error',
                message: 'Vui lòng chọn gói khám.'
            }
        }

        var updateData = {
            exam: $scope.selectedExam,
            his_conclusion: {},
            close: closeExam ? true : false
        }

        switch (type.toString().toUpperCase()) {
            case "KHAM_CAN_LAM_SAN":
                updateData.his_conclusion["can_lam_san"] = $scope.his_conclusion.can_lam_san;
                if ($scope.chkDoctorCanLamSan == 'droh') {
                    updateData.his_conclusion["can_lam_san"].droh = true;
                    updateData.his_conclusion["can_lam_san"].droh_id = $scope.his_conclusion.can_lam_san.doctor_id;
                } else {
                    updateData.his_conclusion["can_lam_san"].droh = false;
                }

                break;
            case "TIEU_SU":
                updateData.his_conclusion["tieu_su"] = $scope.his_conclusion.tieu_su;
                if ($scope.chkDoctorTieuSu == 'droh') {
                    updateData.his_conclusion["tieu_su"].droh = true;
                    updateData.his_conclusion["tieu_su"].droh_id = $scope.his_conclusion.tieu_su.doctor_id;
                } else {
                    updateData.his_conclusion["tieu_su"].droh = false;
                }

                break;
            case "KHAM_NOI":
                updateData.his_conclusion["kham_noi"] = $scope.his_conclusion.kham_noi;
                if ($scope.chkDoctorKhamNoi == 'droh') {
                    updateData.his_conclusion["kham_noi"].droh = true;
                    updateData.his_conclusion["kham_noi"].droh_id = $scope.his_conclusion.kham_noi.doctor_id;
                } else {
                    updateData.his_conclusion["kham_noi"].droh = false;
                }
                break
            case "KHAM_SAN":
                updateData.his_conclusion["kham_san"] = $scope.his_conclusion.kham_san;
                if ($scope.chkDoctorKhamSan == 'droh') {
                    updateData.his_conclusion["kham_san"].droh = true;
                    updateData.his_conclusion["kham_san"].droh_id = $scope.his_conclusion.kham_san.doctor_id;
                } else {
                    updateData.his_conclusion["kham_san"].droh = false;
                }
                break
            case "KHAM_RHM":
                updateData.his_conclusion["kham_rhm"] = $scope.his_conclusion.kham_rhm;
                if ($scope.chkDoctorKhamRHM == 'droh') {
                    updateData.his_conclusion["kham_rhm"].droh = true;
                    updateData.his_conclusion["kham_rhm"].droh_id = $scope.his_conclusion.kham_rhm.doctor_id;
                } else {
                    updateData.his_conclusion["kham_rhm"].droh = false;
                }
                break
            case "KHAM_TMH":
                updateData.his_conclusion["kham_tmh"] = $scope.his_conclusion.kham_tmh;
                if ($scope.chkDoctorKhamTMH == 'droh') {
                    updateData.his_conclusion["kham_tmh"].droh = true;
                    updateData.his_conclusion["kham_tmh"].droh_id = $scope.his_conclusion.kham_tmh.doctor_id;
                } else {
                    updateData.his_conclusion["kham_tmh"].droh = false;
                }
                break
            case "KHAM_MAT":
                updateData.his_conclusion["kham_mat"] = $scope.his_conclusion.kham_mat;
                if ($scope.chkDoctorKhamMat == 'droh') {
                    updateData.his_conclusion["kham_mat"].droh = true;
                    updateData.his_conclusion["kham_mat"].droh_id = $scope.his_conclusion.kham_mat.doctor_id;
                } else {
                    updateData.his_conclusion["kham_mat"].droh = false;
                }
                break
            case "KHAM_DA_LIEU":
                updateData.his_conclusion["kham_da_lieu"] = $scope.his_conclusion.kham_da_lieu;
                if ($scope.chkDoctorKhamDaLieu == 'droh') {
                    updateData.his_conclusion["kham_da_lieu"].droh = true;
                    updateData.his_conclusion["kham_da_lieu"].droh_id = $scope.his_conclusion.kham_da_lieu.doctor_id;
                } else {
                    updateData.his_conclusion["kham_da_lieu"].droh = false;
                }
                break
            case "KHAM_NGOAI":
                updateData.his_conclusion["kham_ngoai"] = $scope.his_conclusion.kham_ngoai;
                if ($scope.chkDoctorKhamNgoai == 'droh') {
                    updateData.his_conclusion["kham_ngoai"].droh = true;
                    updateData.his_conclusion["kham_ngoai"].droh_id = $scope.his_conclusion.kham_ngoai.doctor_id;
                } else {
                    updateData.his_conclusion["kham_ngoai"].droh = false;
                }

                break
            case "KHAM_THE_LUC":
                updateData.his_conclusion["kham_tl"] = $scope.his_conclusion.kham_tl;
                if ($scope.chkDoctorKhamTL == 'droh') {
                    updateData.his_conclusion["kham_tl"].droh = true;
                    updateData.his_conclusion["kham_tl"].droh_id = $scope.his_conclusion.kham_tl.doctor_id;
                } else {
                    updateData.his_conclusion["kham_tl"].droh = false;
                }

                break;
            case "KET_LUAN":
                updateData.close = $scope.closeExam ? true : false; // close exam not edit
                updateData.his_conclusion["ket_luan"] = $scope.his_conclusion.ket_luan;
                if ($scope.chkDoctorKetLuan == 'droh') {
                    updateData.his_conclusion["ket_luan"].droh = true;
                    updateData.his_conclusion["ket_luan"].droh_id = $scope.his_conclusion.ket_luan.doctor_id;
                } else {
                    updateData.his_conclusion["ket_luan"].droh = false;
                }

                break;
        }


        console.error(updateData);
        // Call API to Update 
        $http({
            url: SAVE_CONClUSION.replace(":id", $scope.selectedExam),
            method: 'PUT',
            data: { one_health_msg: updateData }
        }).then(suc => {
            var data = commonService.Success(suc, true);
            if (!suc.data || !suc.data.result || suc.data.result.toString() != "true") {
                return $scope.errorHandle = {
                    type: 'error',
                    message: 'Không thể cập nhật vui lòng kiểm tra dữ liệu.'
                }
            }

            $scope.errorHandle = {
                type: 'success',
                message: 'Cập nhật thành công.'
            }
            // Success reload conclusion
            $scope.ExamChange();

        })

    }

    $scope.ProfileChange = function () {
        if ($scope.selectedProfile && $scope.selectedProfile != "") {
            var params = {
                show_service_pack: true,
                conclusion: true
            }

            params.patient_code = $scope.selectedProfile;

            if ($scope.chkisClosed){
                params.close_conclusion = true;
            }

            $http({
                url: FIND_USER,
                method: 'GET',
                params: params
            }).then(suc => {
                var data = commonService.Success(suc, false);
                if (suc && suc.data.result.toString() != "true")
                    return errorHandle = {
                        type: 'error',
                        message: 'Có lỗi xảy ra vui lòng thử lại'
                    }

                var address = ""
                var symbol = ""
                if (data.location) {
                    if (data.location.address) {
                        address += symbol + data.location.address;
                        symbol = ", "
                    }

                    if (data.location.ward) {
                        address += symbol + data.location.ward.vi_name;
                        symbol = ", "
                    }

                    if (data.location.district) {
                        address += symbol + data.location.district.vi_name;
                        symbol = ", "
                    }

                    if (data.location.province) {
                        address += symbol + data.location.province.vi_name;
                        symbol = ", "
                    }
                }

                $scope.patient = {
                    name: data.name,
                    phone: data.phone,
                    birthday: moment(data.birthday).format('DD/MM/YYYY'),
                    patient_code: data.patient_code,
                    address: address,
                    sex: data.sex == 'male' ? 'Nam' : 'Nữ'
                }

                $scope.exams = [
                    {
                        name: "Chọn gói khám",
                        _id: ""
                    }
                ]
                $scope.selectedExam = ""
                data.exam.forEach(item => {
                    $scope.exams.push({
                        name: item.name,
                        _id: item.order_id
                    })
                })
            })
        }

    }

    $scope.SearchDoctor = function (text, source) {

        var params = {
            name: text,
            source: source ? source : 'hong_duc'
        }

        return $http({
            url: FIND_DOCTOR,
            params: params,
            method: "GET"
        }).then(suc => {
            return suc.data.one_health_msg.list
        })
    }

    $scope.DoctorChange = function (type, doctor) {
        // alert(type)
        // alert(doctor)

        if (!doctor || !type || !doctor.id)
            return;

        switch (type.toString().toUpperCase()) {
            case "KHAM_CAN_LAM_SAN":
                $scope.his_conclusion["can_lam_san"].doctor_name = doctor.name
                $scope.his_conclusion["can_lam_san"].doctor_id = doctor.id
                break;
            case "TIEU_SU":
                $scope.his_conclusion["tieu_su"].doctor_name = doctor.name
                $scope.his_conclusion["tieu_su"].doctor_id = doctor.id
                break;
            case "KHAM_NOI":
                $scope.his_conclusion["kham_noi"].doctor_name = doctor.name
                $scope.his_conclusion["kham_noi"].doctor_id = doctor.id
                break;
            case "KHAM_SAN":
                $scope.his_conclusion["kham_san"].doctor_name = doctor.name
                $scope.his_conclusion["kham_san"].doctor_id = doctor.id
                break;
            case "KHAM_RHM":
                $scope.his_conclusion["kham_rhm"].doctor_name = doctor.name
                $scope.his_conclusion["kham_rhm"].doctor_id = doctor.id
                break;
            case "KHAM_TMH":
                $scope.his_conclusion["kham_tmh"].doctor_name = doctor.name
                $scope.his_conclusion["kham_tmh"].doctor_id = doctor.id
                break;
            case "KHAM_MAT":
                $scope.his_conclusion["kham_mat"].doctor_name = doctor.name
                $scope.his_conclusion["kham_mat"].doctor_id = doctor.id
                break;
            case "KHAM_DA_LIEU":
                $scope.his_conclusion["kham_da_lieu"].doctor_name = doctor.name
                $scope.his_conclusion["kham_da_lieu"].doctor_id = doctor.id
                break;
            case "KHAM_NGOAI":
                $scope.his_conclusion["kham_ngoai"].doctor_name = doctor.name
                $scope.his_conclusion["kham_ngoai"].doctor_id = doctor.id
                break;
            case "KHAM_THE_LUC":
                $scope.his_conclusion["kham_tl"].doctor_name = doctor.name
                $scope.his_conclusion["kham_tl"].doctor_id = doctor.id
                break;
            case "KET_LUAN":
                $scope.his_conclusion["ket_luan"].doctor_name = doctor.name
                $scope.his_conclusion["ket_luan"].doctor_id = doctor.id
                break;
        }
    }

    $scope.CalculateBMI = function () {
        if ($scope.his_conclusion.kham_tl.chieu_cao && $scope.his_conclusion.kham_tl.can_nang) {
            $scope.his_conclusion.kham_tl.bmi = Math.round($scope.his_conclusion.kham_tl.can_nang / (($scope.his_conclusion.kham_tl.chieu_cao * $scope.his_conclusion.kham_tl.chieu_cao) / 10000))
        }
    }

    function ConvertArrayToObject(his_data) {
        console.log("his_data ==", his_data);
        $scope.his_conclusion = {
            tieu_su: {},
            kham_noi: {},
            kham_ngoai: {},
            kham_tl: {},
            kham_san: {},
            kham_mat: {},
            kham_tmh: {},
            kham_rhm: {},
            kham_da_lieu: {},
            can_lam_san: {},
            ket_luan: {}
        }
        for (var i = 0; i < his_data.his_conclusion.length; i++) {
            var data = his_data.his_conclusion[i];

            if (data.type == 'tieu_su') {
                console.log("tieu_su", data);
                $scope.his_conclusion.tieu_su = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
                console.log(" $scope.his_conclusion.tieu_su ", $scope.his_conclusion.tieu_su)
            }

            if (data.type == 'kham_noi') {
                $scope.his_conclusion.kham_noi = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_tl') {
                $scope.his_conclusion.kham_tl = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'can_lam_san') {
                $scope.his_conclusion.can_lam_san = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }


            if (data.type == 'kham_rhm') {
                $scope.his_conclusion.kham_rhm = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_san') {
                $scope.his_conclusion.kham_san = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_tmh') {
                $scope.his_conclusion.kham_tmh = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_da_lieu') {
                $scope.his_conclusion.kham_da_lieu = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_ngoai') {
                $scope.his_conclusion.kham_ngoai = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'kham_mat') {
                $scope.his_conclusion.kham_mat = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }

            if (data.type == 'ket_luan') {
                $scope.his_conclusion.ket_luan = {
                    doctor_name: data.doctor_name,
                    doctor_id: data.doctor_id,
                    ...JSON.parse(data.content)
                }
            }
        }

        return $scope.his_conclusion
    }

    function MockupData() {
        // $scope.patient = {
        //     name: "Phạm Hoàng Minh Phú",
        //     phone: "0904531347",
        //     patient_code: "518182",
        //     birthday: "24/01/1991",
        //     sex: "Nam",
        //     address: "419/1 Nguyễn Văn Công, phường 3, Gò Vấp."
        // }

        // $scope.exams = [
        //     {
        //         name: "Gói khám tổng quát",
        //         _id: 1
        //     },
        //     {
        //         name: "Gói khám tổng quát 2",
        //         _id: 2
        //     }
        // ]

        // $scope.list_profiles = [
        //     {
        //         name: "Phạm Hoàng Minh Phú  - 123534",
        //         patient_code: "123534"
        //     },
        //     {
        //         name: "Phạm  Phú - 122333534",
        //         patient_code: "122333534"
        //     }
        // ]
        // var his_data = {
        //     "his_conclusion": [
        //         {
        //             "type": "ket_luan",
        //             "content": "{\"phan_loai\":\"1\",\"benh_tat\":\"kh\\u00f4ng c\\u00f3 th\\u00eam b\\u1ec7nh t\\u1eadt g\\u00ec c\\u1ea3\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "can_lam_san",
        //             "content": "{\"ket_qua\":\"t\\u1ed5ng qu\\u00e1t th\\u00ec b\\u00ecnh th\\u01b0\\u1eddng c\\u00f3 \\u0111i\\u1ec1u thi\\u1ebfu m\\u1ed9t s\\u1ed1 g\\u00ec \\u0111\\u00f3 ch\\u01b0a r\\u00f5\",\"danh_gia\":\"s\\u1ee9c kh\\u1ecfe t\\u1ed1t\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_da_lieu",
        //             "content": "{\"chan_doan\":\"b\\u00ecnh th\\u01b0\\u1eddng th\\u00f4i\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_san",
        //             "content": "{\"chan_doan\":\"b\\u00ecnh th\\u01b0\\u1eddng m\\u00e0\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_rhm",
        //             "content": "{\"ham_tren\":\"b\\u00ecnh th\\u01b0\\u1eddng th\\u00f4i\",\"ham_duoi\":\"b\\u00ecnh th\\u01b0\\u1eddng th\\u00f4i\",\"benh_ve_rhm\":\"kh\\u00f4ng c\\u00f3 th\\u00eam b\\u1ec7nh g\\u00ec c\\u1ea3\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_tmh",
        //             "content": "{\"ket_qua_thinh_luc\":\"nghe ko r\\u00f5 r\\u00e0ng\",\"trai_noi_thuong\":\"2\",\"trai_noi_tham\":\"3\",\"phai_noi_thuong\":\"2\",\"phai_noi_tham\":\"3\",\"benh_ve_tmh\":\"kh\\u00f4ng c\\u00f3 th\\u00eam b\\u1ec7nh g\\u00ec\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_mat",
        //             "content": "{\"mp_khong_kinh\":\"8\",\"mt_khong_kinh\":\"7\",\"mp_co_kinh\":\"10\",\"mt_co_kinh\":\"9\",\"benh_ve_mat\":\"b\\u1ecb c\\u1eadn th\\u1ecb\",\"phan_loai\":\"2\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_ngoai",
        //             "content": "{\"chan_doan\":\"b\\u00ecnh th\\u01b0\\u1eddng th\\u00f4i\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_noi",
        //             "content": "{\"tuan_hoan\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_tuan_hoan\":\"1\",\"ho_hap\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_ho_hap\":\"2\",\"tieu_hoa\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_tieu_hoa\":\"3\",\"than_tiet_nieu\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_than_tiet_nieu\":\"4\",\"co_xuong_khop\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_co_xuong_khop\":\"5\",\"than_kinh\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_than_kinh\":\"1\",\"tam_than\":\"b\\u00ecnh th\\u01b0\\u1eddng\",\"phan_loai_tam_than\":\"2\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "kham_tl",
        //             "content": "{\"chieu_cao\":\"160\",\"can_nang\":\"60\",\"bmi\":\"23,43\",\"mach\":\"50\",\"huyet_ap\":\"90\",\"phan_loai\":\"1\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         },
        //         {
        //             "type": "tieu_su",
        //             "content": "{\"tieu_su\":\"Kh\\u00f4ng c\\u00f3 b\\u1ec7nh t\\u1eadt g\\u00ec tr\\u01b0\\u1edbc \\u0111\\u00f3\"}",
        //             "doctor_id": 49454353,
        //             "created_time": "2018-12-05T08:30:54.000Z",
        //             "modified_time": "2018-12-05T08:48:42.000Z",
        //             "doctor_name": "Bs. Nguyễn Thành Thắng"
        //         }
        //     ]
        // }


        // $scope.his_conclusion = {}

        // for (var i = 0; i < his_data.his_conclusion.length;i++){
        //     var data = his_data.his_conclusion[i];

        //     if (data.type  == 'tieu_su'){
        //         $scope.his_conclusion.tieu_su = {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_noi'){
        //         $scope.his_conclusion.kham_noi= {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_tl'){
        //         $scope.his_conclusion.kham_tl= {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'can_lam_san'){
        //         $scope.his_conclusion.can_lam_san= {
        //             doctor_name : data.doctor_name,
        //            ...JSON.parse(data.content)
        //         }
        //     }


        //     if (data.type  == 'kham_rhm'){
        //         $scope.his_conclusion.kham_rhm= {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_san'){
        //         $scope.his_conclusion.kham_san= {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_tmh'){
        //         $scope.his_conclusion.kham_tmh= {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_da_lieu'){
        //         $scope.his_conclusion.kham_da_lieu = {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_ngoai'){
        //         $scope.his_conclusion.kham_ngoai = {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'kham_mat'){
        //         $scope.his_conclusion.kham_mat = {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }

        //     if (data.type  == 'ket_luan'){
        //         $scope.his_conclusion.ket_luan = {
        //             doctor_name : data.doctor_name,
        //             ...JSON.parse(data.content)
        //         }
        //     }
        // }
    }
})


