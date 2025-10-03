/**
 * Created by Admin on 5/9/2017.
 */
var START_SERVICE = "/order/stat"
var LIST_SERIES_EXAM = '/series_exam';
var CREATE_SERISE_EXAM = "/series_exam";
var DETAIL_SERIAL = "/series_exam/:id";
var REMOVE_ORDER_FROM_SERIAL = "/series_exam/remove_order";
var REG_HIS = '/profiles/:id/patient_code';
var DEV_DELETE_ORDER = '/import/order/';
var CANCEL_ORDER = "/order/:id/cancel";
var SEARCH_SERVICE = "/healthService"
angular.module("myApp").controller("OrderListController", function ($scope, $localStorage, $http, $location, $cookies, ConfigService, OrderService, commonService, $routeParams, $mdDialog) {
    $scope.user = $cookies.get("user");
    $scope.format_date = "DD/MM/YYYY";
    $scope.limit = 25;
    $scope.stat_info = {
        draft: 0,
        wait_regis: 0,
        registed: 0,
        service_count: 0,
        total: 0
    }

    $scope.sources = [
        {
            value: "",
            name: "Tất cả"
        },
        {
            value: "drkhoa",
            name: "Dr.Khoa"
        },
        {
            value: "hong_duc",
            name: "Hồng Đức"
        }
    ]
    $scope.date_end = $scope.date_start = moment().format($scope.format_date);
    $scope.listSelected = [];
    $scope.listSearchType = [
        {
            key: "Từ Khóa",
            value: 'keyword'
        },
        {
            key: "Mã Bệnh nhân",
            value: 'patient_code'
        },
        {
            key: "Mã Dr.Khoa",
            value: 'drkhoa_code'
        },
        {
            key: 'Tài khoản',
            value: 'phone'
        },
        {
            key: 'Mã gói khám',
            value: 'service_code'
        },
        {
            key: "Mã đợt khám",
            value: "serial_code"
        }
    ]
    $scope.listStatus = [
        {
            key: "Chờ xác nhận",
            value: 1
        },
        {
            key: "Đã liên hệ",
            value: "staff_called"
        },
        {
            key: "Đã xác nhận",
            value: 2
        },
        {
            key: "Chờ Đk HIS",
            value: "wait_regis"
        },
        {
            key: "Đã Đk HIS",
            value: "registed"
        },
        {
            key: "Bệnh nhân hủy",
            value: 3
        },
        {
            key: "Hủy từ web",
            value: 4
        }, {
            key: "Hoàn thành",
            value: 5
        },
        {
            key: 'Huỷ từ his',
            value: 6
        }
    ]
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.typeSearchText = "keyword";
    $scope.pages = []
    $scope.currentLoadTime = (new Date).getTime();
    $scope.debug = $cookies.get('debug');
    var options = {
        "page": 1
    }
    $scope.selectSource = ""

    function StatStatus() {
        var params = {}
        if ($scope.date_start && $scope.date_start != "") {

            //search_option.date_start = $scope.date_start;
            var date_start = new Date(moment($scope.date_start, $scope.format_date)).setHours(0, 0, 0);
            params.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end && $scope.date_end != "") {
            // search_option.date_end = $scope.date_end;
            var date_end = new Date(moment($scope.date_end, $scope.format_date)).setHours(23, 59, 59);
            params.to = new Date(date_end).toISOString();
        }


        if ($scope.statusSelected) {
            switch ($scope.statusSelected) {
                case 'wait_regis':
                    params.order_status = $scope.statusSelected;
                    break
                case 'registed':
                    params.order_status = $scope.statusSelected;
                    break;
                case 'staff_called':
                    params.order_status = $scope.statusSelected;
                    break;
                default:
                    params.status = $scope.statusSelected;
            }
        }


        if ($scope.search_value && $scope.search_value.toString().trim() != "") {
            //options.search = $scope.search_value;
            var selectType = $scope.typeSearchText;
            switch (selectType) {
                case 'keyword':
                    params.search = $scope.search_value
                    break;
                case 'phone':
                    params.phone = $scope.search_value;
                    break;
                case 'patient_code':
                    params.patient_code = $scope.search_value;
                    break;
                case 'serial_code':
                    params.serial_code = $scope.search_value;
                    break;
                case 'drkhoa_code':
                    options.drkhoa_code = $scope.search_value;
                    break;
            }
        }


        $http({
            url: START_SERVICE,
            methods: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            if (data) {
                console.log("data ", data);
                $scope.stat_info.draft = data.draft;
                $scope.stat_info.wait_regis = data.wait_regis;
                $scope.stat_info.registed = data.registed;
                $scope.stat_info.service_count = data.service_count || 0;
                $scope.stat_info.total = data.total
            }

        })
    }
    var Init = function () {

        $scope.checkAll = false;
        $scope.listSelected = [];
        StatStatus()
        OrderService.GetList(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            $scope.listOrder = result.data.one_health_msg;
        }, options)

        OrderService.GetPageCount(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.pages) {
                $scope.total_page = result.data.one_health_msg.pages
                var pages = [];
                for (var i = 1; i <= result.data.one_health_msg.pages; i++) {
                    pages.push(i);
                }

                $scope.pages = pages
            }
        }, options)
    }

    Init();

    $scope.Edit = function (order) {
        $location.path("/order-edit/" + order._id)
    }

    $scope.ShowDetail = function (order) {
        $location.path("/order-detail/" + order._id)
    }

    $scope.StatusChange = function () {
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages = []
        options.page = 1;
        options.status = $scope.statusSelected;
        Init();
    }

    $scope.Search = function () {
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages = []
        options = {
            "page": 1
        }

        if ($scope.date_start && $scope.date_start != "") {
            //search_option.date_start = $scope.date_start;
            var date_start = new Date(moment($scope.date_start, $scope.format_date)).setHours(0, 0, 0);
            options.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end && $scope.date_end != "") {
            // search_option.date_end = $scope.date_end;
            var date_end = new Date(moment($scope.date_end, $scope.format_date)).setHours(23, 59, 59);
            options.to = new Date(date_end).toISOString();
        }

        if ($scope.selectSource && $scope.selectSource)
            options.source = $scope.selectSource

        options.status = $scope.statusSelected;

        if ($scope.search_value && $scope.search_value.toString().trim() != "") {
            //options.search = $scope.search_value;
            var selectType = $scope.typeSearchText;
            switch (selectType) {
                case 'keyword':
                    options.search = $scope.search_value
                    break;
                case 'phone':
                    options.phone = $scope.search_value;
                    break;
                case 'patient_code':
                    options.patient_code = $scope.search_value;
                    break;
                case 'serial_code':
                    options.serial_code = $scope.search_value;
                    break;
                case 'drkhoa_code':
                    options.drkhoa_code = $scope.search_value;
                    break;
            }
        }

        if ($scope.selectedHealthService) {
            options.service = $scope.selectedHealthService._id
        }



        Init()
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
        Init();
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


    $scope.ShowDetaiPopup = function (order) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/popup_detail.html',
            locals: {
                id: order._id
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.disabledEditPaid = false;
                //alert(scope.root)
                var id = locals.id
                var DETAIL_ORDER = "/order/:id"
                var SEARCH_PROVINCE = "/provinces";
                var SEARCH_DISTRICT = "/districts";
                var SEARCH_WARD = "/wards";
                var SEARCH_EXAM = "/healthService"
                var FIND_SERVICE_CLS = "/services/v1/list";
                var PUT_ORDER = "/order/:id";
                var DETAIL_EXAM = "/healthService/:id";
                var CHECK_PROMOTION = "/order/price_register";
                var LIST_SERIES_EXAM = '/series_exam';
                scope.viewAll = false;
                scope.listStatus = [{
                    key: "Chờ xác nhận",
                    value: 1,
                    alias: "wait_regis"
                },
                {
                    key: "Đã liên hệ",
                    value: "staff_called",
                    alias: 1
                },
                {
                    key: "Đã xác nhận",
                    value: 2,
                    alias: "registed"
                },
                {
                    key: "Bệnh nhân hủy",
                    value: 3,
                    alias: "cancel"
                },
                {
                    key: "Hủy từ web",
                    value: 4,
                    alias: "cancel"
                }, {
                    key: "Hoàn thành",
                    value: 5,
                    alias: "done"
                },
                {
                    key: 'Huỷ từ his',
                    value: 6,
                    disabled: true,
                    alias: "cancel"
                }
                ]

                scope.relation = [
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

                function Init() {
                    scope.editProfile = true;
                    Detail(id);
                }

                function Detail(id) {
                    $http({
                        url: DETAIL_ORDER.replace(":id", id)
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            if (data.length > 0)
                                scope.order = data[0];
                            var order = scope.order;
                            if (order.invoice && order.invoice.payment == 'prepay')
                                scope.disabledEditService = true;
                            scope.selectedStatus = order.order_status == 'staff_called' ? order.order_status : order.status
                            scope.profile = order.profile
                            scope.profile.name = scope.profile.last_name + ' ' + scope.profile.first_name;
                            scope.selectedRelation = scope.profile.relationship;
                            scope.profile.phone = scope.profile.phone || scope.profile.phones[0];
                            scope.selectedProvince = scope.profile.location.province;
                            scope.selectedDistrict = scope.profile.location.district;
                            scope.selectedWard = scope.profile.location.ward;
                            scope.profileBirthday = moment(scope.profile.birthday).format('DD/MM/YYYY');
                            if (scope.order.serial_exam) {
                                scope.selectedSerial = scope.order.serial_exam._id;
                                if (!scope.root && (scope.order.serial_exam.status == 'registed' || scope.order.serial_exam.status == 'cancel' || scope.order.serial_exam.locked))
                                    scope.preventEditSerial = true;


                            } else {
                                scope.selectedSerial = "";
                            }

                            if (!scope.root && (scope.order.order_status == 'wait_regis' || scope.order.order_status == 'registed' || scope.order.order_status == 'cancel')) {
                                scope.editProfile = false;
                            }



                            CalCount()

                            if (order.status == 2 || order.status == 4 || order.status == 3)
                                scope.hide = true;
                            if (scope.order.invoice.status == 'paid') {
                                scope.chkPaid = true;
                                scope.disabledEditPaid = true;
                            }
                            //alert(scope.selectedStatus)
                            if (order.categoryType == 'examination')
                                scope.ReloadService();
                            else if (order.categoryType == 'request_paraclinical')
                                scope.order.service = { title: "Chỉ định từ bác sĩ" }

                            $http({
                                url: LIST_SERIES_EXAM,
                                method: 'GET',
                                params: {
                                    status: 'draft',
                                    locked: false,
                                    select_id: scope.selectedSerial
                                }
                            }).then(suc => {
                                var data = commonService.Success(suc);
                                if (data) {
                                    scope.listSeries = [];
                                    scope.listSeries.push({
                                        _id: "",
                                        name: "Chọn đợt khám"
                                    })
                                    scope.listSeries = scope.listSeries.concat(data.list);
                                }
                            })
                        }
                    })
                }

                function CalCount() {
                    scope.countPara = 0
                    scope.total = 0;
                    scope.order.paraclinicals.forEach(item => {
                        console.log(item.delete)
                        if (!item.delete) {
                            scope.countPara++
                            scope.total += item.inv_item.amount_total;
                        }
                    });
                }

                function CheckPromotion() {
                    var servicesReg = [];
                    scope.order.paraclinicals.forEach(item => {
                        if (!item.delete)
                            servicesReg.push(item.services[0].service_id)
                    })

                    var params = {
                        services_reg: JSON.stringify(servicesReg),
                        app_service_id: scope.exam._id,
                        payment: 'postpaid',
                        user: scope.order.user._id
                    }

                    if (scope.order.invoice.promotion)
                        params.promotion = scope.order.invoice.promotion._id;
                    $http({
                        url: commonService.PREFIX_SERVER_URL + CHECK_PROMOTION,
                        method: "GET",
                        params: params
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            console.log(data);
                            data.services.forEach(item => {
                                for (var i = 0; i < scope.order.paraclinicals.length; i++) {
                                    if (!scope.order.paraclinicals[i].delete && scope.order.paraclinicals[i].services[0].service_id == item.service_id) {

                                        scope.order.paraclinicals.edit = true;
                                        scope.order.paraclinicals[i].inv_item.amount_origin = item.normal_price;
                                        scope.order.paraclinicals[i].inv_item.amount_discount = item.discount ? item.discount : 0;
                                        scope.order.paraclinicals[i].inv_item.amount_total = scope.order.paraclinicals[i].inv_item.amount_origin - (scope.order.paraclinicals[i].inv_item.amount_discount || 0)

                                    }

                                    if (!scope.order.paraclinicals[i].delete && !scope.order.paraclinicals[i].add)
                                        scope.order.paraclinicals[i].edit = true;
                                }
                            })
                            CalCount();
                            console.log(JSON.stringify(scope.order.paraclinicals))
                        }
                    })
                }

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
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

                scope.SearchService = function (text) {
                    var params = {
                        search: text || '',
                        limit: 50,
                        page: 1
                    }

                    return $http({
                        url: FIND_SERVICE_CLS,
                        method: "GET",
                        params: params
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            return data.list
                        }
                    })
                }

                scope.Reset = function () {
                    scope.hideSearchService = false;
                    scope.add = scope.edit = false;
                    scope.selectedSearchService = false;
                    scope.selectedParaclinical = null;
                    scope.serviceDicount = 0;
                }

                scope.EditService = function (item) {
                    scope.edit = true;
                    scope.hideSearchService = true;
                    scope.selectedSearchService = item.services[0];
                    scope.selectedParaclinical = item;
                    scope.serviceDicount = item.inv_item.amount_discount || 0;
                    console.log("json ", JSON.stringify(scope.selectedParaclinical))
                }

                // scope.AddService = function () {
                //     scope.addExam = true;
                //     scope.ReloadService();
                // }

                scope.ReloadService = function () {
                    $http({
                        url: DETAIL_EXAM.replace(":id", scope.order.service._id || scope.order.service),
                        method: "GET"
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            scope.exam = data[0] || data;
                            var bookedCode = []

                            scope.order.paraclinicals.forEach(item => {
                                if (!item.delete) {
                                    //alert(JSON.stringify(item.services[0]))
                                    bookedCode.push(item.services[0].code)
                                }
                            })

                            //alert(scope.order.paraclinicals.length)
                            scope.bookedCode = bookedCode;
                            // alert(JSON.stringify(scope.bookedCode));
                            if (scope.bookedCode.length == scope.exam.services.length) {
                                //alert('check all')
                                scope.chkAllService = true;
                            } else {
                                scope.chkAllService = false;
                            }
                            // scope.exam.services.forEach((item, index) => {
                            //     if (bookedCode.indexOf(item.code) > -1) {
                            //         scope.exam.services.splice(index, 1);
                            //     }
                            // })
                        }
                    })

                }

                scope.CheckService = function (index, checked, checkAll) {
                    var service = scope.exam.services[index];
                    if (checked) {
                        if (scope.bookedCode.indexOf(scope.exam.services[index].code) == -1) {
                            var inv_item = {
                                amount_origin: service.normal_price,
                            }
                            inv_item.amount_discount = scope.serviceDicount ? scope.serviceDicount : 0;
                            inv_item.amount_total = inv_item.amount_origin - (inv_item.amount_discount || 0)

                            var newParaclinicalTemp = {
                                _id: (new Date).getDate(),
                                add: true,
                                send_patient: false,
                                paraclinical_status: 'draft',
                                services: [service],
                                inv_item: inv_item
                            }

                            var add = true;
                            // Check if delete change to edit
                            for (var i = 0; i < scope.order.paraclinicals.length; i++) {
                                var paraclinical = scope.order.paraclinicals[i];
                                //alert(paraclinical.services[0].service_id)
                                //alert(paraclinical.delete)
                                if (paraclinical.services[0].service_id == service.service_id) {
                                    if (paraclinical.delete) {
                                        scope.order.paraclinicals[i].services[0] = service;
                                        scope.order.paraclinicals[i].inv_item.amount_discount = inv_item.amount_discount;
                                        scope.order.paraclinicals[i].amount_total = inv_item.amount_total;
                                        scope.order.paraclinicals[i].edit = true;
                                        scope.order.paraclinicals[i].delete = false;
                                        scope.order.paraclinicals[i].add = false;
                                        add = false;
                                    }
                                }

                                if (!paraclinical.delete && !paraclinical.add)
                                    scope.order.paraclinicals[i].edit = true;

                            }

                            if (add)
                                scope.order.paraclinicals.push(newParaclinicalTemp);
                            if (scope.bookedCode.indexOf(service.code) == -1)
                                scope.bookedCode.push(service.code)
                            scope.Reset();
                        }
                    } else {
                        var deleted = true;
                        if (scope.bookedCode.length == 1) {
                            scope.ReloadService();
                            return alert(`Bạn phải chọn ít nhất một dịch vụ.`);
                        }
                        //var deleted = confirm(`Bạn có chắc muốn xóa dịch vụ '${service.vi_name}'`);

                        if (deleted) {
                            // scope.order.paraclinicals[scope.order.paraclinicals.indexOf(item)].delete = true;
                            scope.order.paraclinicals.forEach((item, i) => {
                                if (!scope.order.paraclinicals[i].delete && item.services[0].service_id == service.service_id) {
                                    if (scope.order.paraclinicals[i].add) {
                                        //alert(1)
                                        scope.order.paraclinicals.splice(i, 1);
                                    } else {
                                        scope.order.paraclinicals[i].delete = true
                                    }
                                    scope.bookedCode.splice(scope.bookedCode.indexOf(service.code), 1);
                                }
                            })
                            // CalCount()
                        } else {
                            ele.target.checked = true;
                        }

                    }

                    if (!checkAll) {
                        if (scope.bookedCode.length == scope.exam.services.length) {
                            //alert('check all')
                            scope.chkAllService = true;
                        } else {
                            scope.chkAllService = false;
                        }
                    }

                    if (!checkAll) {
                        //alert(1)
                        CalCount()
                        CheckPromotion();
                    }

                }

                scope.CheckAllService = function (ele) {
                    if (ele.target.checked) {
                        //scope.chkAllService = true;
                        for (var index = 0; index < scope.exam.services.length; index++) {
                            if (scope.bookedCode.indexOf(scope.exam.services[index].code) == -1)
                                scope.CheckService(index, true, true);
                        }
                    } else {
                        //scope.chkAllService = false;
                        for (var index = 0; index < scope.exam.services.length; index++) {
                            if (index == 0) {
                                //alert(1)
                                //alert(scope.bookedCode);
                                //alert(scope.bookedCode.indexOf(scope.exam.services[index].code));
                                if (scope.bookedCode.indexOf(scope.exam.services[index].code) == -1)
                                    scope.CheckService(index, true, true);
                            } else
                                scope.CheckService(index, false, true);
                        }
                    }
                    scope.ReloadService();
                    CalCount()
                    CheckPromotion();
                }

                scope.CancelServiceFrm = function (item) {
                    //alert(item)
                    var deleted = confirm(`Bạn có chắc muốn xóa dịch vụ '${item.services[0].vi_name}'`);
                    if (deleted) {
                        scope.order.paraclinicals[scope.order.paraclinicals.indexOf(item)].delete = true;
                        CalCount()
                    }
                }

                scope.CloseEditFrm = function () {
                    scope.Reset();
                }

                scope.SaveService = function () {
                    var add = scope.add ? true : false;
                    if (add) {
                        // Add 
                        var serivce = scope.selectedSearchService
                        var inv_item = {
                            amount_origin: serivce.normal_price,
                        }
                        inv_item.amount_discount = scope.serviceDicount ? scope.serviceDicount : 0;
                        inv_item.amount_total = inv_item.amount_origin - (inv_item.amount_discount || 0)

                        var newParaclinicalTemp = {
                            _id: (new Date).getDate(),
                            add: true,
                            send_patient: false,
                            paraclinical_status: 'draft',
                            services: [serivce],
                            inv_item: inv_item
                        }


                        scope.order.paraclinicals.push(newParaclinicalTemp);
                        scope.Reset()
                    } else {
                        // Edit 
                        var serivce = scope.selectedSearchService
                        var inv_item = {
                            amount_origin: serivce.normal_price,
                        }
                        inv_item.amount_discount = scope.serviceDicount ? scope.serviceDicount : 0;
                        inv_item.amount_total = inv_item.amount_origin - (inv_item.amount_discount || 0)
                        var index = scope.order.paraclinicals.findIndex(item => item._id == scope.selectedParaclinical._id);
                        var selected = scope.selectedParaclinical;
                        selected.edit = true;
                        selected.services[0] = serivce;
                        selected.inv_item.amount_origin = inv_item.amount_origin;
                        selected.inv_item.amount_discount = inv_item.amount_discount;
                        selected.inv_item.amount_total = inv_item.amount_total
                        scope.order.paraclinicals[index] = selected
                        scope.Reset()
                    }

                    CalCount()
                }

                scope.SaveExam = function () {
                    var profile = scope.profile;
                    //alert(scope.chkPaid);
                    if (scope.selectedStatus != 2) {
                        scope.chkPaid = false;
                    }

                    if (scope.selectedStatus == 2 && !scope.chkPaid) {
                        return scope.errMessage = "Bạn cần phải xác nhận thu tiền."
                    }
                    var dateBirthday = angular.element("#dateBirthday").val();
                    //alert(moment(dateBirthday, 'DD/MM/YYYY').utc())
                    //dateBirthday 
                    // dateBirthday = moment(dateBirthday, 'DD/MM/YYYY').utc()
                    //alert(moment(dateBirthday,'DD/MM/YYYY').set('hour', 17))
                    profile.birthday = commonService.formatTime(dateBirthday, 'DD/MM/YYYY')
                    profile.relationship = scope.selectedRelation;
                    profile.location.district = scope.selectedDistrict;
                    profile.location.ward = scope.selectedWard;
                    profile.location.province = scope.selectedProvince;

                    var updateData = {
                        profile: profile,
                        status: scope.selectedStatus,
                        paraclinicals: scope.order.paraclinicals,
                        serial: scope.selectedSerial ? scope.selectedSerial : null
                    }

                    if (scope.selectedStatus == "staff_called") {
                        updateData.status = 1;
                        updateData.order_status = 'staff_called';
                    }

                    if (scope.chkPaid) {
                        updateData.paid = true;
                    }

                    //alert(JSON.stringify(updateData));

                    $http({
                        url: PUT_ORDER.replace(":id", id),
                        method: "PUT",
                        data: {
                            one_health_msg: updateData
                        }
                    }).then(success => {
                        var data = commonService.Success(success, true);


                        if (success.data.result == 'false') {
                            var error = success.data.error
                            switch (error.name) {
                                case 'InvalidFormat':
                                    scope.errMessage = "Dữ liệu update không đúng!"
                                    break;
                                case 'IDInvalid':
                                    scope.errMessage = "Không tìm thấy dịch vụ!"
                                    break;
                                case 'NotAllow':
                                    scope.errMessage = "Không thể cập nhật trạng thái này!";
                                    break;
                                case 'PatientCodeInvalid':
                                    scope.errMessage = "Phải có mã bệnh nhân!";
                                    break;
                                default:
                                    scope.errMessage = "Lỗi không thể cập nhật dữ liệu!"
                            }

                        } else {
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                scope.createAgain = function (order) {
                    OrderService.CreateAgain(order._id, function () {
                        scope.close()
                    })
                }

                scope.searchParaclinical = function (para) {
                    $location.path("/paraclinical-edit/" + para._id);
                    scope.close();
                }

                scope.regHis = function (source) {
                    var profile = scope.profile;
                    var dateBirthday = angular.element("#dateBirthday").val();

                    profile.birthday = commonService.formatTime(dateBirthday, 'DD/MM/YYYY');
                    profile.relationship = scope.selectedRelation;
                    profile.location.district = scope.selectedDistrict;
                    profile.location.ward = scope.selectedWard;
                    profile.location.province = scope.selectedProvince;

                    var data = {
                        one_health_msg: {
                            profile: profile,
                            source: source
                        }
                    }
                    $http({
                        url: REG_HIS.replace(':id', scope.profile._id),
                        data: data,
                        method: 'POST',
                        params: {
                            source: 'hongduc'
                        },
                        json: true
                    }).then(suc => {
                        if (suc && suc.data && suc.data.result == "true")
                            Detail(id);
                        //scope.errMessageRegProfile = "Đăng kí thành công."
                        else
                            scope.errMessageRegProfile = "Không thể đăng kí HIS."

                    })
                }
            }

        }).finally(() => {
            Init();
        })
    }

    $scope.ShowPopupRefund = function (order) {
        var mdModal = $mdDialog.show({
            templateUrl: '/client/views/manage_service/order_service/popup_cancel_order.html',
            locals: {
                id: order._id
            },
            controller: function (scope, locals) {
                scope.root = $localStorage.isRoot;
                scope.disabledEditPaid = false;
                scope.listPara = []
                //alert(scope.root)
                var id = locals.id
                var DETAIL_ORDER = "/order/:id"
                var SEARCH_PROVINCE = "/provinces";
                var SEARCH_DISTRICT = "/districts";
                var SEARCH_WARD = "/wards";
                var SEARCH_EXAM = "/healthService"
                var FIND_SERVICE_CLS = "/services/v1/list";
                var PUT_ORDER = "/order/:id";
                var DETAIL_EXAM = "/healthService/:id";
                var CHECK_PROMOTION = "/order/price_register";
                var LIST_SERIES_EXAM = '/series_exam';
                scope.viewAll = false;
                scope.listStatus = [{
                    key: "Chờ xác nhận",
                    value: 1,
                    alias: "wait_regis"
                },
                {
                    key: "Đã liên hệ",
                    value: "staff_called",
                    alias: 1
                },
                {
                    key: "Đã xác nhận",
                    value: 2,
                    alias: "registed"
                },
                {
                    key: "Bệnh nhân hủy",
                    value: 3,
                    alias: "cancel"
                },
                {
                    key: "Hủy từ web",
                    value: 4,
                    alias: "cancel"
                }, {
                    key: "Hoàn thành",
                    value: 5,
                    alias: "done"
                },
                {
                    key: 'Huỷ từ his',
                    value: 6,
                    disabled: true,
                    alias: "cancel"
                }
                ]

                scope.relation = [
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

                function Init() {
                    scope.editProfile = true;
                    Detail(id);
                }

                function Detail(id) {
                    $http({
                        url: DETAIL_ORDER.replace(":id", id)
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            if (data.length > 0)
                                scope.order = data[0];
                            var order = scope.order;
                            if (order.invoice && order.invoice.payment == 'prepay')
                                scope.disabledEditService = true;
                            scope.selectedStatus = order.order_status == 'staff_called' ? order.order_status : order.status
                            scope.profile = order.profile
                            scope.profile.name = scope.profile.last_name + ' ' + scope.profile.first_name;
                            scope.selectedRelation = scope.profile.relationship;
                            scope.profile.phone = scope.profile.phone || scope.profile.phones[0];
                            scope.selectedProvince = scope.profile.location.province;
                            scope.selectedDistrict = scope.profile.location.district;
                            scope.selectedWard = scope.profile.location.ward;
                            scope.profileBirthday = moment(scope.profile.birthday).format('DD/MM/YYYY');
                            if (scope.order.serial_exam) {
                                scope.selectedSerial = scope.order.serial_exam._id;
                                if (!scope.root && (scope.order.serial_exam.status == 'registed' || scope.order.serial_exam.status == 'cancel' || scope.order.serial_exam.locked))
                                    scope.preventEditSerial = true;


                            } else {
                                scope.selectedSerial = "";
                            }

                            if (!scope.root && (scope.order.order_status == 'wait_regis' || scope.order.order_status == 'registed' || scope.order.order_status == 'cancel')) {
                                scope.editProfile = false;
                            }



                            CalCount()

                            if (order.status == 2 || order.status == 4 || order.status == 3)
                                scope.hide = true;
                            if (scope.order.invoice.status == 'paid') {
                                scope.chkPaid = true;
                                scope.disabledEditPaid = true;
                            }
                            //alert(scope.selectedStatus)
                            if (order.categoryType == 'examination')
                                scope.ReloadService();
                            else if (order.categoryType == 'request_paraclinical')
                                scope.order.service = { title: "Chỉ định từ bác sĩ" }

                            $http({
                                url: LIST_SERIES_EXAM,
                                method: 'GET',
                                params: {
                                    status: 'draft',
                                    locked: false,
                                    select_id: scope.selectedSerial
                                }
                            }).then(suc => {
                                var data = commonService.Success(suc);
                                if (data) {
                                    scope.listSeries = [];
                                    scope.listSeries.push({
                                        _id: "",
                                        name: "Chọn đợt khám"
                                    })
                                    scope.listSeries = scope.listSeries.concat(data.list);
                                }
                            })
                        }
                    })
                }

                function CalCount() {
                    scope.countPara = 0
                    scope.total = 0;
                    scope.order.paraclinicals.forEach(item => {
                        console.log(item.delete)
                        if (!item.delete) {
                            scope.countPara++
                            scope.total += item.inv_item.amount_total;
                        }
                    });
                }

                function CheckPromotion() {
                    var servicesReg = [];
                    scope.order.paraclinicals.forEach(item => {
                        if (!item.delete)
                            servicesReg.push(item.services[0].service_id)
                    })

                    var params = {
                        services_reg: JSON.stringify(servicesReg),
                        app_service_id: scope.exam._id,
                        payment: 'postpaid',
                        user: scope.order.user._id
                    }

                    if (scope.order.invoice.promotion)
                        params.promotion = scope.order.invoice.promotion._id;
                    $http({
                        url: commonService.PREFIX_SERVER_URL + CHECK_PROMOTION,
                        method: "GET",
                        params: params
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            console.log(data);
                            data.services.forEach(item => {
                                for (var i = 0; i < scope.order.paraclinicals.length; i++) {
                                    if (!scope.order.paraclinicals[i].delete && scope.order.paraclinicals[i].services[0].service_id == item.service_id) {

                                        scope.order.paraclinicals.edit = true;
                                        scope.order.paraclinicals[i].inv_item.amount_origin = item.normal_price;
                                        scope.order.paraclinicals[i].inv_item.amount_discount = item.discount ? item.discount : 0;
                                        scope.order.paraclinicals[i].inv_item.amount_total = scope.order.paraclinicals[i].inv_item.amount_origin - (scope.order.paraclinicals[i].inv_item.amount_discount || 0)

                                    }

                                    if (!scope.order.paraclinicals[i].delete && !scope.order.paraclinicals[i].add)
                                        scope.order.paraclinicals[i].edit = true;
                                }
                            })
                            CalCount();
                            console.log(JSON.stringify(scope.order.paraclinicals))
                        }
                    })
                }

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    Init()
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

                scope.SearchService = function (text) {
                    var params = {
                        search: text || '',
                        limit: 50,
                        page: 1
                    }

                    return $http({
                        url: FIND_SERVICE_CLS,
                        method: "GET",
                        params: params
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            return data.list
                        }
                    })
                }

                scope.Reset = function () {
                    scope.hideSearchService = false;
                    scope.add = scope.edit = false;
                    scope.selectedSearchService = false;
                    scope.selectedParaclinical = null;
                    scope.serviceDicount = 0;
                }

                scope.CheckParaAction = function (checked, paraId) {
                    console.log(checked, paraId, scope.chkAllPara)


                    if (checked) {

                        if (scope.listPara.indexOf(paraId) == -1)
                            scope.listPara.push(paraId)
                    } else {
                        scope.listPara.slice(scope.listPara.indexOf(paraId), 1)
                    }

                    console.log(scope.listPara)
                }



                // scope.AddService = function () {
                //     scope.addExam = true;
                //     scope.ReloadService();
                // }

                scope.ReloadService = function () {
                    $http({
                        url: DETAIL_EXAM.replace(":id", scope.order.service._id || scope.order.service),
                        method: "GET"
                    }).then(success => {
                        var data = commonService.Success(success);
                        if (data) {
                            scope.exam = data[0] || data;
                            var bookedCode = []

                            scope.order.paraclinicals.forEach(item => {
                                if (!item.delete) {
                                    //alert(JSON.stringify(item.services[0]))
                                    bookedCode.push(item.services[0].code)
                                }
                            })

                            //alert(scope.order.paraclinicals.length)
                            scope.bookedCode = bookedCode;
                            // alert(JSON.stringify(scope.bookedCode));
                            if (scope.bookedCode.length == scope.exam.services.length) {
                                //alert('check all')
                                scope.chkAllService = true;
                            } else {
                                scope.chkAllService = false;
                            }
                            // scope.exam.services.forEach((item, index) => {
                            //     if (bookedCode.indexOf(item.code) > -1) {
                            //         scope.exam.services.splice(index, 1);
                            //     }
                            // })
                        }
                    })

                }

                scope.Cancel = function () {
                    // data = {
                    //     list_para : [ '<id>','<id>' ],
                    //     cancel_all : true // if true will cancel all
                    // }
                    $http({
                        url: CANCEL_ORDER.replace(":id", scope.order._id),
                        method: 'PUT',
                        data: {
                            one_health_msg: {
                                list_para: scope.listPara,
                                cancel_all: scope.chkAllPara || false
                            }
                        }
                    }).then(success => {
                        console.log(success)
                        var data = commonService.Success(success, true);

                        if (success.data.result == 'false') {
                            var error = success.data.error
                            switch (error.name) {
                                case 'InvalidFormat':
                                    scope.errMessage = "Dữ liệu update không đúng!"
                                    break;
                                case 'IDInvalid':
                                    scope.errMessage = "Không tìm thấy dịch vụ!"
                                    break;
                                case 'NotAllow':
                                    scope.errMessage = "Không thể cập nhật trạng thái này!";
                                    break;
                                case 'PatientCodeInvalid':
                                    scope.errMessage = "Phải có mã bệnh nhân!";
                                    break;
                                default:
                                    scope.errMessage = error.message;
                            }

                        } else {
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }




            }

        }).finally(() => {
            Init();
        })
    }

    $scope.SelectedChange = function () {
        if ($scope.listSelected.length > 0) {
            if ($scope.selectedAction == 'addExam') {
                var listchkRemove = [];
                var listCodes = [];
                var listIds = []

                $scope.listSelected.forEach(item => {
                    if (item.serial_exam) {
                        listchkRemove.push(item._id);
                    } else {
                        listCodes.push(item.code);
                        listIds.push(item._id);
                    }
                })

                $scope.listSelected = $scope.listSelected.filter(item => listchkRemove.indexOf(item._id) == -1);


                if (listchkRemove.length > 0) {
                    listchkRemove.forEach(item => {
                        angular.element("#" + item).prop("checked", false);
                    })
                }
                $scope.listSelected.forEach(item => {
                    if (!item.serial_exam || item.serial_exam.status == 'registed' || item.serial_exam.status == 'cancel' || item.serial_exam.locked) {
                        listchkRemove.push(item._id);
                    } else {
                        listCodes.push(item.code);
                        listIds.push(item._id);
                    }
                })

                if ($scope.listSelected.length == 0) {
                    var alert = $mdDialog.alert({
                        title: 'Thông báo',
                        textContent: 'Dịch vụ bạn chọn không phù hợp vui lòng kiểm tra lại.',
                        ok: 'Đóng'
                    });

                    return $mdDialog
                        .show(alert)
                        .finally(function () {
                            alert = undefined;
                        });
                }

                popupSerial();
            } else if ($scope.selectedAction == 'deleteExam') {
                var listchkRemove = [];
                var listCodes = [];
                var listIds = []
                $scope.listSelected.forEach(item => {
                    if (!item.serial_exam || item.serial_exam.status == 'registed' || item.serial_exam.status == 'cancel' || item.serial_exam.locked) {
                        listchkRemove.push(item._id);
                    } else {
                        listCodes.push(item.code);
                        listIds.push(item._id);
                    }
                })

                $scope.listSelected = $scope.listSelected.filter(item => listchkRemove.indexOf(item._id) == -1);


                if (listchkRemove.length > 0) {
                    listchkRemove.forEach(item => {
                        angular.element("#" + item).prop("checked", false);
                    })
                }

                var confirm = $mdDialog.confirm()
                    .title(`Xác nhận`)
                    .textContent(`Bạn có chắc mún xóa '${listCodes}' khỏi đợt khám`)
                    .targetEvent(event)
                    .ok('Yes')
                    .cancel('No');

                $mdDialog.show(confirm).then(function () {
                    $http({
                        url: REMOVE_ORDER_FROM_SERIAL,
                        method: 'PUT',
                        data: {
                            one_health_msg: {
                                list: listIds
                            }
                        }
                    }).then(function (success) {
                        data = commonService.Success(success);
                        if (data) {
                            // Success here
                            Init()
                        }
                    })
                }, function () {
                    // No thing
                });

            }
        }
    }

    $scope.CheckedChange = function (checked, order) {
        if (!checked) {
            if ($scope.listSelected.indexOf(order) > -1)
                $scope.listSelected = $scope.listSelected.slice(listSelected.indexOf(order), 1);
        } else {
            if ($scope.listSelected.indexOf(order) == -1)
                $scope.listSelected.push(order);
        }


    }

    $scope.CheckAll = function (checked) {
        if (checked) {
            var listOrder = $scope.listOrder.filter(item => {
                return (item.order_status == 'draft' || item.order_status == 'wait_regis')
            })
            $scope.listSelected = listOrder;
            $scope.checkAll = true
        } else {
            $scope.listSelected = [];
            $scope.checkAll = false;
        }

    }

    $scope.disableChk = function (order) {
        if (order.order_status == 'draft' || order.order_status == 'wait_regis')
            return false;

        return true;
    }

    $scope.ShowAction = function () {
        $scope.selectedAction = "";
        if ($scope.listSelected.length > 0) {
            return true
        }

        return false;
    }

    $scope.Delete = function (order) {
        let promt = confirm('Bạn có chắc chắn muốn xoá đơn hàng dịch vụ này không?');
        if (!promt) return false;
        return $http({
            url: DEV_DELETE_ORDER + order._id,
            data: { one_health_msg: {} },
            method: "DELETE"
        }).then(function (success) {
            var respData = success.data;
            if (respData.result == "false") {
                return alert(respData.error.message);
            }
            alert("Xoá đơn hàng dịch vụ thành công");
            Init();
        }, function (err) {
            console.log('err', err)
            error('Có lỗi xảy ra, vui lòng thử lại')
        });
    }

    $scope.searchHealthService = function (text) {
        var params = {
            limit: 25,
        }

        if (text && text != "")
            params.search = text;
        params.listCategoryType = ["normal", "examination"];
        return $http({
            url: SEARCH_SERVICE,
            method: 'GET',
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            console.log(JSON.stringify(data));
            return data.list;
        })
    }

    function addClick() {
        $location.path("/order-create");
    }

    function popupSerial() {
        $mdDialog.show({
            templateUrl: 'client/views/manage_service/order_service/popup_serial.html',
            locals: {
                listSelected: $scope.listSelected
            },
            controller: function (scope, locals) {
                console.error("listOrder ", locals.listSelected)
                scope.listSelected = locals.listSelected;
                scope.order_count = scope.listSelected.length;
                scope.order_total = 0;
                scope.listSelected.forEach(item => {
                    scope.order_total += item.invoice.totalCredit;
                })
                scope.listStatus = [
                    {
                        key: "draft",
                        name: "Chờ xác nhận"
                    },
                    {
                        key: "wait_regis",
                        name: "Chờ đăng kí"
                    },
                    {
                        key: "registed",
                        name: "Đã đăng kí"
                    },
                    {
                        key: "cancel",
                        name: "Đã hủy"
                    }
                ]

                scope.init = function () {
                    $http({
                        url: LIST_SERIES_EXAM,
                        params: {
                            status: 'draft',
                            locked: false
                        },
                    }).then(suc => {
                        var data = commonService.Success(suc);
                        if (data) {
                            scope.listSeries = data.list;
                        }
                    })
                }

                scope.SelectSerialChange = function () {
                    var selectedItem = null;
                    scope.listSeries.forEach(item => {
                        if (scope.selectedSerial == item._id)
                            selectedItem = item;
                    })

                    if (selectedItem) {
                        scope.selectedStatus = selectedItem.status;
                        if (selectedItem.locked)
                            scope.preventSave = true;
                        if (selectedItem.locked)
                            serial_locked = true;

                        if (scope.selectedStatus == 'wait_regis') {
                            scope.listStatus.forEach(item => {
                                if (item.key == 'draft')
                                    item.disable = true;
                                else
                                    item.disable = false;
                            })
                        }

                    }
                }

                scope.save = function () {
                    if (scope.addUI) {
                        if (!scope.inputNameSerial || scope.inputNameSerial.trim() == "")
                            return scope.errorHandle = {
                                type: 'error',
                                message: 'Vui lòng nhập tên đợt khám.'
                            }
                        // ADD
                        $http({
                            url: CREATE_SERISE_EXAM,
                            method: 'POST',
                            data: {
                                one_health_msg: {
                                    name: scope.inputNameSerial
                                }
                            }
                        }).then(success => {
                            var data = commonService.Success(success);
                            if (data) {
                                scope.addUI = false;
                            }

                            if (!success.data || !success.data.result || !success.data.result == "false") {
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: 'Đã có lổi xảy ra vui lòng kiểm tra lại.'
                                }
                            }
                        })
                    } else {
                        //Edit 
                        var dataUpdate = {
                            status: scope.selectedStatus,
                            locked: scope.serial_locked,
                            list: []
                        }
                        scope.listSelected.forEach(item => {
                            if (dataUpdate.list.indexOf(item.code) == -1)
                                dataUpdate.list.push(item.code)
                        })
                        $http({
                            url: DETAIL_SERIAL.replace(':id', scope.selectedSerial),
                            method: 'PUT',
                            data: {
                                one_health_msg: dataUpdate
                            }
                        }).then(suc => {
                            var data = commonService.Success(suc);
                            if (!suc.data || !suc.data.result || !suc.data.result == "false") {
                                return scope.errorHandle = {
                                    type: 'error',
                                    message: "Đã có lỗi xảy ra vui lòng kiểm tra lại"
                                }
                            }

                            scope.close();
                        })
                    }
                }

                scope.close = function () {
                    $mdDialog.hide()
                }
            }
        }).finally(function () {
            Init();
        })
    }

    $scope.btnAdd = { text: 'Đăng kí', click: addClick }

    // $scope.btnAdd = { text : 'Đăng kí' , click : addClick }
});
