var LIST_SERIES_EXAM = '/series_exam';
var DETAIL_SERIES_EXAM = '/series_exam/:id'
var CREATE_SERIES_EXAM = '/series_exam'
var LIST_ORDER = '/order';
var GET_USER_BY_ID = '/users/:id';
const GET_HIS_USER = '/his-user?showAll=true';
angular.module("myApp").controller("SeriesExamController", function ($scope, $rootScope, $filter, $http, $location, $routeParams, $timeout, md5, $cookies, $mdDialog, commonService, $localStorage) {
    $scope.btnAdd = { text: 'Tạo mới', click: Access };
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "MM/DD/YYYY";
    $scope.list_his_user = [];
    $scope.his_user = 'all';
    $scope.listStatus = [
        {
            key: "Chờ xác nhận",
            value: "draft"
        },
        {
            key: "Chờ đăng kí",
            value: "wait_regis"
        },
        {
            key: "Đã đăng kí",
            value: "registed"
        },
        {
            key: "Đã hủy",
            value: "cancel"
        }
    ]


    $scope.listRegisFor = [
        {
            key: "Hồng đức",
            value: "hong_duc"
        },
        {
            key: "Dr.Khoa",
            value: "drkhoa"
        },
    ]


    $scope.init = async function () {
        try {
            $scope.userInfo = await userInfo($cookies.get("user"));
            $scope.Search(null, 1);
        } catch (error) {
            $mdDialog.alert().clickOutsideToClose(true)
                .title('Thông báo')
                .textContent(error)
                .ariaLabel('Cảnh báo')
                .ok('Đóng');
        }
    }

    $scope.Search = async function (evt, page) {

        var params = {
            limit: $scope.limit,
            page: page || 1
        }

        if (!$scope.userInfo.his_user || $scope.userInfo.his_user.trim() === "") {
            $mdDialog.show(
                $mdDialog.alert({
                    clickOutsideToClose: true,
                    title: 'Thông báo',
                    textContent: 'His user không tồn tại',
                    ariaLabel: 'Cảnh báo',
                    ok: 'Đóng'
                })
            )
            return false;
        }

        if ($scope.status) {
            params.status = $scope.status;
            //alert($scope.status);
        }
        let hisUsers = listHisUsers($scope.userInfo);

        if ($scope.his_user === 'all') {
            $scope.list_his_user = await getHisUser();
            $scope.list_his_user = $scope.list_his_user.filter(listHisUserGui)
        } else {
            hisUsers.push($scope.his_user);
        }

        params.list_his_user = hisUsers;

        if ($scope.typeSearchText) {
            if ($scope.typeSearchText == 'service_code') {
                if ($scope.search_value)
                    params.service_code = $scope.search_value
            }

            if ($scope.typeSearchText == 'keyword')
                if ($scope.search_value)
                    params.search = $scope.search_value

        } else {
            if ($scope.search_value)
                params.search = $scope.search_value
        }

        if ($scope.from) {
            params.from = new Date(moment($scope.from, $scope.format_date)).toISOString()
        };

        if ($scope.to) {
            params.to = new Date(moment($scope.to, $scope.format_date)).toISOString()
        };

        $http({
            url: LIST_SERIES_EXAM,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success)
            if (data) {
                $scope.series_exam = data.list;
                CallPage(data.count, $scope.limit)
            }
        })

    }

    function userInfo(user_id) {
        return new Promise((relsove, reject) => {
            try {
                $http({
                    url: GET_USER_BY_ID.replace(':id', user_id),
                    method: 'GET'
                }).then(success => {
                    var data = commonService.Success(success);
                    if (data && data.length !== 0) {
                        relsove(data[0]);
                    }
                    relsove({});

                });
            } catch (error) {
                reject(error);
            }
        });
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

    $scope.Access = Access;

    function Access(id) {
        //alert("test ",id)
        var isAdd = false;
        if (!id)
            isAdd = true
        $mdDialog.show({
            templateUrl: 'client/views/series_exam/popup_serial_exam.html',
            locals: {
                id: id,
                isAdd: isAdd,
                isRoot: $scope.root,
                listRegisFor: $scope.listRegisFor
            },
            controller: function (scope, locals) {
                scope.isAdd = locals.isAdd;
                scope.root = locals.isRoot;
                scope.listRegisFor = locals.listRegisFor
                scope.id = locals.id || null;
                scope.disableService = false;
                //alert(scope.id);
                scope.listStatus = [
                    {
                        key: 'Chờ xác nhận',
                        value: 'draft'
                    },
                    {
                        key: 'Đã xác nhận',
                        value: 'wait_regis'
                    },
                    {
                        key: 'Hủy',
                        value: 'cancel'
                    },
                    {
                        key: 'Đã đăng kí',
                        value: 'registed'
                    }
                ]

                scope.report = {
                    reg_order_count: 0,
                    amount: 0
                }


                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.services = [
                    {
                        title: 'Gói khám A'
                    },
                    {
                        title: 'Gói khám B'
                    }
                ]

                scope.init = function () {
                    if (!scope.id)
                        return;

                    $http({
                        url: DETAIL_SERIES_EXAM.replace(':id', scope.id),
                        method: 'GET',
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            scope.serial_exam = data;
                            scope.nameSerial = scope.serial_exam.name;
                            scope.selectedServices = [];
                            if (!scope.serial_exam.orders || !scope.serial_exam.orders.length)
                                scope.preventChangeStatus = true;
                            disableStatus(scope.serial_exam.status);
                            if (scope.serial_exam.orders)
                                scope.serial_exam.orders.forEach(item => {
                                    //alert(item.order_status)
                                    var paraclinicals = item.paraclinicals.map(para => {
                                        var invItem = item.inv_items.filter(inv => inv.paraclinical == para._id);
                                        para.inv_item = (invItem && invItem.length > 0) ? invItem[0] : null;
                                        return para;
                                    })

                                    var item = {
                                        code: item.code,
                                        selected: true,
                                        order_status: item.order_status,
                                        profile: item.profile,
                                        paraclinicals: paraclinicals,
                                        user: {
                                            username: item.user.username
                                        },
                                        amount: item.invoice.totalMoney,
                                        service: (item.service && item.service.title) ? item.service.title : 'Không'
                                    }

                                    scope.selectedServices.push(item)
                                });

                            if (scope.serial_exam.status != 'draft')
                                scope.disableService = true;

                            if (data.report)
                                scope.report = {
                                    reg_order_count: data.report.count_order,
                                    amount: data.report.amount,
                                    count_cancel: data.report.count_cancel,
                                    count_wait_regis: data.report.count_wait_regis,
                                }

                            // scope.selectedServices = scope.serial_exam.services;

                            //     scope.selectedServices = [
                            //         {
                            //             code: 'SV000123',
                            //             selected: true,
                            //             user: {
                            //                 username: '0904531347'
                            //             },
                            //             amount: 10000,
                            //             service : 'Gói khám a'
                            //         },
                            //         {
                            //             code: 'SV0001456',
                            //             user: {
                            //                 username: '0904531347'
                            //             },
                            //             amount: 20000,
                            //             service : 'Gói kham b'
                            //         }
                            //     ]
                        }
                    })
                }


                scope.Filter = function () {
                    setDate();
                    var params = {
                        limit: 1000,
                        page: 1
                    }
                    if (scope.from)
                        params.from = scope.from

                    if (scope.to)
                        params.to = scope.to


                    $http({
                        url: LIST_ORDER,
                        method: 'GET',
                        params: params
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            var list = data;
                            var listTemp = scope.selectedServices;
                            scope.selectedServices.forEach((item, index) => {
                                if (!item.selected)
                                    listTemp.splice(index, 1);
                            });

                            scope.selectedServices = listTemp;

                            list.forEach(item => {
                                if (listTemp.findIndex(ele => ele.code == item.code) == -1) {
                                    scope.selectedServices.push(
                                        {
                                            code: item.code,
                                            selected: false,
                                            order_status: item.order_status,
                                            user: {
                                                username: item.user.username
                                            },
                                            amount: item.invoice.totalMoney
                                        }
                                    )
                                }

                            })
                        }

                    })
                }

                scope.showItem = function (item) {
                    var codeSearch = scope.codeSearch || '';
                    var usernameSearch = scope.usernameSearch || '';
                    var serviceSearch = scope.serviceSearch || '';
                    var show = false;

                    if (codeSearch == '' && usernameSearch == '' && serviceSearch == '')
                        show = true;

                    if (codeSearch != '') {
                        show = false
                        if (item.code.toUpperCase().indexOf(codeSearch.toUpperCase()) > -1)
                            show = true
                    }

                    if (serviceSearch != '') {
                        show = false
                        if (item.service.toUpperCase().indexOf(serviceSearch.toUpperCase()) > -1)
                            show = true
                    }

                    if (usernameSearch != '') {
                        show = false
                        if (item.user.username.toUpperCase().indexOf(usernameSearch.toUpperCase()) > -1)
                            show = true
                    }

                    return show;
                }

                scope.save = function () {
                    if (isAdd) {
                        if (!scope.nameSerial)
                            return scope.errorHandle = {
                                type: 'error',
                                message: 'Bạn chưa điền tên đợt khám'
                            }

                        Add()
                    } else {
                        if (!scope.nameSerial)
                            return scope.errorHandle = {
                                type: 'error',
                                message: 'Bạn chưa điền tên đợt khám'
                            }

                        Edit()
                    }
                }

                scope.checkAll = function (isTrue) {
                    if (isTrue)
                        scope.selectedServices.forEach(item => {
                            item.selected = true;
                        })
                    else
                        scope.selectedServices.forEach(item => {
                            item.selected = false;
                        })

                    calReport();
                }

                scope.itemClick = function (index, isTrue) {
                    scope.selectedServices[index].selected = isTrue;
                    calReport();
                }

                scope.Detail = function (index) {
                    if (index == scope.showDetail) {
                        scope.showDetail = null;
                    } else
                        scope.showDetail = index;
                }

                scope.export = async function (serial_exam) {
                    let params = {};
                    let route = "/ex/bytemplatedata";
                    let url = commonService.PREFIX_SERVER_REPORT + route;
                    params.serial_exam = {
                        name: serial_exam.name,
                        status: commonService.orderStatus(serial_exam.status),
                        code: serial_exam.code,
                    };
                    params.serial_exams = [];
                    params.services = [];
                    if (serial_exam.orders && serial_exam.orders.length !== 0) {
                        for (let i = 0; i < serial_exam.orders.length; i++) {
                            let item = serial_exam.orders[i];
                            params.serial_exams.push({
                                order_code: item.code || "",
                                order_status: commonService.orderStatus(item.order_status),
                                serivce_name: item.service && item.service.title ? item.service.title : '',
                                patient_username: item.user && item.user.username ? item.user.username : '',
                                patient_name: item.profile && item.profile.name ? item.profile.name : '',
                                patient_code: item.profile && item.profile.his_profile && item.profile.his_profile.patient_code ? item.profile.his_profile.patient_code : '',
                                patient_sex: item.profile && item.profile.sex ? (item.profile.sex === 'female' ? 'Nữ' : 'Nam') : 'Không xác định',
                                patient_birthday: item.profile && item.profile.his_profile && item.profile.his_profile.birthday ? item.profile.his_profile.birthday : '',
                                total_money: item.invoice && item.invoice.totalCredit ? item.invoice.totalCredit : 0
                            });
                            if (
                                item.service && item.service.services && item.service.services.length !== 0 &&
                                item.paraclinicals && item.paraclinicals.length !== 0
                            ) {
                                for (let j = 0; j < item.service.services.length; j++) {
                                    let paraclinical = item.paraclinicals[j];
                                    //console.log(paraclinical)
                                    let location = item.profile && item.profile.location ? item.profile.location : {};
                                    let ward = location && location.ward && location.ward.vi_name ? location.ward.vi_name + ", " : "";
                                    let district = location && location.district && location.district.vi_name ? location.district.vi_name + ", " : "";
                                    let province = location && location.province && location.province.vi_name ? location.province.vi_name : "";

                                    if (paraclinical)
                                        params.services.push({
                                            'patient_code': item.profile && item.profile.his_profile && item.profile.his_profile.patient_code ? item.profile.his_profile.patient_code : '',
                                            'name': item.profile && item.profile.name ? item.profile.name : '',
                                            'phone': item.user && item.user.username ? item.user.username : '',
                                            'sex': item.profile && item.profile.sex ? (item.profile.sex === 'female' ? 'Nữ' : 'Nam') : 'Không xác định',
                                            'order_code': item.code || "",
                                            'birthday': item.profile && item.profile.his_profile && item.profile.his_profile.birthday ? item.profile.his_profile.birthday : '',
                                            'serivce_name': item.service && item.service.title ? item.service.title : '',
                                            'service': paraclinical.services[0].code,
                                            'payment': paraclinical.inv_item && paraclinical.inv_item.amount_total ? paraclinical.inv_item.amount_total : 0,
                                            'fulladdress': location ? (location.address ? location.address + ", " : "") + ward + district + province : ""
                                        })
                                }
                            }
                        }
                    }
                    params.template = 'SERIAL_EXAM_DETAIL';
                    let dataExcel = {
                        data: {
                            serial_exam: params.serial_exam,
                            serial_exams: params.serial_exams,
                            services: params.services,
                        },
                        template: params.template
                    }
                    $http({ url: url, method: 'POST', data: dataExcel, headers: { 'Content-type': 'application/json' }, responseType: 'arraybuffer' }).then(res => {
                        if (res.status !== 200) {
                            scope.errorHandle = { type: 'error', message: 'Lỗi tải file. Vui lòng thử lại.' };
                            return false;
                        }
                        let file_name = res && res.config && res.config.data && res.config.data.template ? res.config.data.template : '';
                        return $scope.Export(res.data, file_name);
                    }).catch(err => {
                        console.log(err);
                        $mdDialog.show($mdDialog.alert({ clickOutsideToClose: true, title: 'Thông báo', textContent: 'Lỗi tải file vui lòng thử lại.', ariaLabel: 'Cảnh báo', ok: 'Đóng' }))
                    });


                }

                function Add() {

                    $http({
                        url: CREATE_SERIES_EXAM,
                        method: 'POST',
                        data: {
                            one_health_msg: {
                                name: scope.nameSerial,
                                source: scope.regisFor || 'hong_duc'
                            }
                        }
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data)
                            return scope.errorHandle = {
                                type: 'success',
                                message: 'Tạo đợt khám thành công.'
                            }

                        return scope.errorHandle = {
                            type: 'error',
                            message: 'Đã có lỗi xảy ra.'
                        }
                    })
                }

                function Edit() {

                    var editData = {
                        name: scope.nameSerial,
                        status: scope.serial_exam.status,
                        list: []
                    }

                    scope.selectedServices.forEach(item => {
                        if (item.selected)
                            editData.list.push(item.code);
                    })

                    //alert('editData ' + JSON.stringify(editData))

                    $http({
                        url: DETAIL_SERIES_EXAM.replace(":id", scope.id),
                        method: 'PUT',
                        data: {
                            one_health_msg: editData
                        }
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            return scope.errorHandle = {
                                type: 'success',
                                message: 'Cập nhật thành công.'
                            }
                        }

                        if (success.error)
                            return scope.errorHandle = {
                                type: 'error',
                                message: success.error.message || 'Đã có lỗi xảy ra.'
                            }

                        else return scope.errorHandle = {
                            type: 'error',
                            message: 'Đã có lỗi xảy ra.'
                        }

                    })


                }

                function setDate() {
                    var from = angular.element("#dateFrom").val();
                    var to = angular.element("#dateTo").val();
                    var dateFrom = new Date(moment(from, 'DD/MM/YYYY'));
                    var dateTo = new Date(moment(to, 'DD/MM/YYYY'));
                    scope.from = dateFrom
                    scope.to = dateTo
                }

                function calReport() {
                    var report = {
                        reg_order_count: 0,
                        amount: 0
                    };
                    scope.selectedServices.forEach(item => {
                        if (item.selected) {
                            report.reg_order_count++;
                            report.amount += item.amount

                        }

                    })
                    scope.report = report;
                }

                function disableStatus(status) {
                    scope.listStatus.forEach(item => {
                        item.disabled = false;
                    })

                    switch (status) {
                        case "draft":
                            scope.listStatus.forEach(item => {
                                if (!scope.root)
                                    if (item.value == "registed")
                                        item.disabled = true;
                            })
                            break;
                        case "wait_regis":
                            scope.listStatus.forEach(item => {
                                if (!scope.root)
                                    if (item.value == "draft" || item.value == "registed")
                                        item.disabled = true;
                            })
                            break;
                        case "registed":
                            scope.listStatus.forEach(item => {
                                if (!scope.root)
                                    if (item.value == "draft" || item.value == "wait_regis" || item.value == "cancel") {
                                        item.disabled = true;
                                    }

                            })
                            break;
                        case "cancel":
                            scope.listStatus.forEach(item => {
                                if (!scope.root)
                                    if (item.value == "draft" || item.value == "wait_regis" || item.value == "registed")
                                        item.disabled = true;
                            })
                            break
                    }

                }

            }
        }).finally(function () {
            $scope.init();
        })
    }

    function base64ToArrayBuffer(base64) {
        // const binaryString = window.atob(base64); // Comment this if not using base64
        const bytes = new Uint8Array(base64);
        return bytes.map((byte, i) => base64.charCodeAt(i));
    }

    function getHisUser(params) {
        return new Promise((relsove) => {
            let histUsers = [];
            $http({
                url: GET_HIS_USER,
                method: 'GET',
                params: params || null
            }).then(success => {
                try {
                    var data = commonService.Success(success)
                    if (data && data.length !== 0) {
                        for (let i = 0; i < data.length; i++) {
                            histUsers.push(data[i].his_user);
                        }
                        relsove(histUsers);
                    }
                } catch (error) {
                    $mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(error).ariaLabel('Cảnh báo').ok('Đóng');
                }

            })
        });
    }

    function listHisUsers(user_info) {
        let hisUsers = [];
        if (user_info.his_user.toLowerCase() === 'all') {
            return hisUsers;
        } else {
            if (user_info.view_his_user && user_info.view_his_user.length !== 0) {
                hisUsers = user_info.view_his_user;
            } else {
                hisUsers.push(user_info.his_user);
            }
        }
        return hisUsers;
    }

    function listHisUserGui(value) {
        if (value !== 'all') { return value };
    }

    $scope.Export = function (data, file_name) {
        var a = document.createElement("a");
        document.body.appendChild(a);
        a.style = "display: none";
        var blob = new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        var objectUrl = URL.createObjectURL(blob);
        a.href = objectUrl;
        a.download = file_name;
        a.click();
        window.URL.revokeObjectURL(objectUrl);
        // return window.open(objectUrl);
    }

})