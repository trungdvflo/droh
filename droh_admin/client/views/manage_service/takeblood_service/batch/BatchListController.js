angular.module("myApp").controller("BatchListController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var GET_LIST_BATCH = "/takeblood/batch";
    var REPORT_TOTAL   = "/takeblood/batch/total";
    var CALLBACK_PLAN   = "/takeblood/callback/plan/:id";
    var CAPACITY       = 1;
    $scope.report = {
      count : 0,
      origin : 0,
      discount : 0,
      total : 0,
      cash_basic : 0
    }
    $scope.paymentTypes = [
      {
        name : "Trả trước",
        key : 'prepay'
      },
      {
        name : "Trả sau",
        key : "postpaid"
      },
      {
        name : "Tất cả",
        key : ""
      }
    ]

    [ 'NEW' , 'RECEIVED' , 'PLANNING', 'PLANNED', 'FROZEN', 'ASSIGNING'],

    $scope.listPlanStatus = [{
            value: "Mới",
            key: 'NEW'
        },
        {
            value: "Locus đã nhận/chờ planning",
            key: 'RECEIVED'
        },
        {
            value: "Đang planning",
            key: 'PLANNING'
        },
        {
            value: "Đã lên plan xong",
            key: 'PLANNED'
        },
        {
            value: "Plan đã bị khoá",
            key: 'FROZEN'
        },
        {
            value: "Đã assigned cho nhân viên",
            key: 'ASSIGNING'
        },
        {
            value : "Tất cả",
            key : ""
        }
    ];

    $scope.listStatus = [{
            value: "Mới",
            key: 'NEW'
        },
        {
            value: "Đã gửi locus",
            key: 'SENT'
        },
        {
            value: "Đã lên plan",
            key: 'PLANNED'
        },
        {
            value: "Hủy từ web",
            key: 'CANCEL'
        },
        {
            value : "Tất cả",
            key : ""
        }
    ]
    $scope.init = function(){
        $scope.dateFrom = moment().subtract(7,'d').format($scope.format_date);
        $scope.dateTo = moment().add(7, 'd').format($scope.format_date);

        console.log("$scope.dateFrom", $scope.dateFrom);
        console.log("$scope.dateTo", $scope.dateTo);
        $scope.paymentType = "";
        $scope.status = "";
        $scope.status_plan = "";
        $scope.Search(null,1, true);
    }

    $scope.GetReport = function(params){
        $http({
            url : REPORT_TOTAL,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.count){
                $scope.report = data;
                CallPage(data.count, $scope.limit)
            }
          
        })
    }
    
    $scope.Search = function(evt ,page , getReport = false){
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }

        var dateFrom = angular.element("#dateFrom").val() ? angular.element("#dateFrom").val() : $scope.dateFrom;
        var dateTo = angular.element("#dateTo").val() ? angular.element("#dateTo").val() : $scope.dateTo;
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom,   $scope.format_date )).toISOString();
        if (dateTo && dateTo != "")
            params.to = new Date(moment(dateTo,$scope.format_date ).add(1439, 'minutes')).toISOString()

        if (!params.from) {
            params.from = new Date(moment().format($scope.format_date ))
        }

        if (!params.to) {
            var toDate = moment(moment().format($scope.format_date ),$scope.format_date ).add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.status && $scope.status != "")
          params.status = $scope.status;

        if ($scope.status_plan && $scope.status_plan != "")
          params.status_plan = $scope.status_plan;

        if ($scope.code && $scope.code != "")
          params.code = $scope.code;



        $http({
            url : GET_LIST_BATCH,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.list){
                $scope.list = data.list || [];
                CallPage($scope.report.count, $scope.limit)
            }
          
        });

        //Get Report
        if(getReport) $scope.GetReport(params);
    }

    $scope.ShowFullDetailBatch = function (batch) {
        $location.path('/takeblood-plan-detail/' + batch.plan._id)
    };

    $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else
            $scope.selectedIndex = index;
    }

    $scope.ShowDetaiPopup = function (order) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/takeblood_service/order/popup_detail.html',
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
                var PUT_ORDER = "/order/:id";
                var DETAIL_EXAM = "/healthService/:id";
                var CHECK_PROMOTION = "/order/price_register";
                var LIST_SERIES_EXAM = '/series_exam';
                var UPDATE_ORDER_STATUS = "/takeblood/order/:id";
                scope.viewAll = false;
                scope.listStatus = [{
                    key: "Chưa xác nhận",
                    value: 'draft'
                },
                // {
                //     key: "Đã xác nhận HIS, chờ XN Dr.OH",
                //     value: 'wait_regis',
                //     disabled: true
                // },
                {
                    key: "Đã gọi điện XN, chờ XN Dr.OH",
                    value: 'call_regis'
                },
                {
                    key: "Đã xác nhận Dr.OH",
                    value: 'registed'
                },
                {
                    key: "Đã đăng ký Locus",
                    value: 'reg_locus'
                },
                {
                    key: "Huỷ",
                    value: 'cancel'
                },
                {
                    key: "Hoàn thành",
                    value: 'done'
                },
                // {
                //     key: 'Huỷ từ his',
                //     value: 'his_cancel',
                //     disabled: true
                // }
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
                            scope.selectedStatus = order.order_status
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


                            if (order.status == 2 || order.status == 4 || order.status == 3)
                                scope.hide = true;
                            if (scope.order.invoice.status == 'paid') {
                                scope.chkPaid = true;
                                scope.disabledEditPaid = true;
                            }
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


                scope.Reset = function () {
                    scope.hideSearchService = false;
                    scope.add = scope.edit = false;
                    scope.selectedSearchService = false;
                    scope.selectedParaclinical = null;
                    scope.serviceDicount = 0;
                }

                scope.CloseEditFrm = function () {
                    scope.Reset();
                }

                scope.createAgain = function (order) {
                    OrderService.CreateAgain(order._id, function () {
                        scope.close()
                    })
                }

                scope.regHis = function(){
                    var profile = scope.profile;
                    var dateBirthday = angular.element("#dateBirthday").val();
               
                    profile.birthday = commonService.formatTime(dateBirthday, 'DD/MM/YYYY');
                    profile.relationship = scope.selectedRelation;
                    profile.location.district = scope.selectedDistrict;
                    profile.location.ward = scope.selectedWard;
                    profile.location.province = scope.selectedProvince;

                    var data = {
                        one_health_msg : {
                            profile : profile
                        }
                    }
                    $http({
                        url : REG_HIS.replace(':id',scope.profile._id),
                        data : data,
                        method : 'POST',
                        params : {
                            source : 'hongduc'
                        },
                        json : true
                    }).then(suc =>{
                        if (suc && suc.data && suc.data.result == "true")
                            Detail(id);
                            //scope.errMessageRegProfile = "Đăng kí thành công."
                        else 
                            scope.errMessageRegProfile = "Không thể đăng kí HIS."
                        
                    })
                }
                scope.UpdateOrderStatus = function () {
                    let updateData = {
                        order_status: scope.selectedStatus
                    }
                    $http({
                        url: UPDATE_ORDER_STATUS.replace(":id", id),
                        method: "PUT",
                        data: {
                            one_health_msg: updateData
                        }
                    }).then(success => {
                        var data = commonService.Success(success,true);
                            scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                        if (success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                scope.SaveExam = function () {
                    var profile = scope.profile;
                    var dateBirthday = angular.element("#dateBirthday").val();
                    //alert(moment(dateBirthday, 'DD/MM/YYYY').utc())
                    //dateBirthday 
                    // dateBirthday = moment(dateBirthday, 'DD/MM/YYYY').utc()
                    //alert(moment(dateBirthday,'DD/MM/YYYY').set('hour', 17))
                    profile.birthday = commonService.formatTime(dateBirthday,'DD/MM/YYYY')
                    profile.relationship = scope.selectedRelation;
                    profile.location.district = scope.selectedDistrict;
                    profile.location.ward = scope.selectedWard;
                    profile.location.province = scope.selectedProvince;

                    var updateData = {
                        profile: profile
                    }

                    //alert(JSON.stringify(updateData));

                    $http({
                        url: PUT_ORDER.replace(":id", id),
                        method: "PUT",
                        data: {
                            one_health_msg: updateData
                        }
                    }).then(success => {
                        var data = commonService.Success(success,true);
                       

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

                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

            }

        }).finally(() => {
            $scope.Search(null,1, false);
        })
    }

    $scope.ShowConfirmPopup = function (batch) {
            var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/takeblood_service/batch/popup_sent_confirm.html',
            locals: {
                batch: batch
            },
            controller: function (scope, locals) {
                scope.batch = locals.batch;
                console.log("BATCH ====", scope.batch);
                scope.total_vehicle = 1;
                scope.list_shipper = [];
                scope.list_shipper_selected = [];

                var PUT_TO_LOCUS      = '/takeblood/batch/sent-locus/:id';
                var CREATE_PLAN       = '/takeblood/plan';
                var CREATE_BATCH_PLAN = '/takeblood/batch/create-plan/:id';
                var GET_LIST_SHIPPER_AVAILABLE = "/takeblood/shipper/list-available"; 

                scope.verify = {
                    status: true,
                    msg: ""
                }

                function Init() {
                    var batch_date = moment(scope.batch.batch_date).format('YYYY-MM-DD');
                    var  now = moment().format('YYYY-MM-DD');
                    var hour_now = moment().format("HH");
                    console.log(scope.batch);
                    console.log("batch_date", batch_date);
                    console.log("Hour now", hour_now);
                    console.log("now", now);
                    //var date_diff = now.diff(batch_date, 'days')
                    var date_diff = Math.floor(( Date.parse(batch_date) - Date.parse(now) ) / 86400000); //DateDiff(now, batch_date);
                    console.log("date_diff", date_diff);

                    if(hour_now < 16){
                        scope.verify ={
                            status: true,
                            msg: "Bạn chỉ có thể lên plan sau 16 giờ."
                        }
                    }

                    if(batch_date < now){
                        scope.verify ={
                            status: true,
                            msg: "Đã quá hạn lập plan"
                        }
                    }

                    if(date_diff > 1){
                        scope.verify ={
                            status: true,
                            msg: "Chỉ được lập plan trước 1 ngày, sau 16 giờ"
                        }
                    }

                    console.log("veryfy", scope.verify);

                    Detail(scope.batch);
                }

                function Detail(batch) {
                    let report = {
                        'total_draft': 0,
                        'total_confirm': 0,
                        'total_cancel': 0,
                        'total_done': 0
                    };

                    for (let i = 0; i < batch.tasks.length; i++) {
                        let task = batch.tasks[i];
                        if(task.status == 1){
                            report.total_draft ++;
                        }

                        if(task.status == 2){
                            report.total_confirm ++;
                        }

                        if(task.status == 3 || task.status == 4 || task.status == 6){
                            report.total_cancel ++;
                        }

                        if(task.status == 5){
                            report.total_done ++;
                        }
                    }
                    scope.batch.report = report;
                    scope.total_vehicle = Math.round(batch.report.total_confirm/CAPACITY);

                    //GET LIST SHIPPER
                    return $http({
                        url: GET_LIST_SHIPPER_AVAILABLE,
                        params: {batch_date: scope.batch.batch_date},
                        method: "GET"
                    }).then(success => {
                        var data = commonService.Success(success);
                        console.log("data ", data)
                        if (success.data.result == false || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                               scope.list_shipper = data; 
                            }
                        }
                    })
                }

                scope.close = function () {
                    $mdDialog.hide();
                }
                scope.init = function () {
                    Init();
                }

                scope.SentBatchToLocus = function (id){
                    let {total_draft, total_confirm, total_cancel, total_done} = batch.report;
                    
                    if(total_draft > 0){
                        scope.errMessage = 'Bạn cần xử lý ' + total_draft + ' đơn hàng cần xác nhận. '
                                            +'Nếu bạn vẫn muốn thực hiện các đơn hàng này sẽ không được lập kế hoạch lấy máu và chuyển trạng thái hết hạn';
                        // if(!confirm(scope.errMessage + ". Bạn có chắc chắn muốn thực hiện")){ return false };
                        return false;
                    }

                    if(total_cancel > 0){
                        scope.errMessage = 'Có ' + total_cancel + ' đơn hàng huỷ. Những đơn hàng này sẽ không được lập kế hoạch Planning lấy máu.';
                        if(!confirm(scope.errMessage)){ return false };
                    }

                    if(total_done > 0){
                        scope.errMessage = 'Có ' + total_done + ' đơn hàng đã hoàn thành. Những đơn hàng này sẽ không được lập kế hoạch Planning lấy máu.';
                        if(!confirm(scope.errMessage)){ return false };
                    }

                    if(total_confirm == 0){
                        scope.errMessage = 'Không có đơn hàng xác nhận để chuyển qua locus';
                        return false;
                    }


                    $http({
                        url: PUT_TO_LOCUS.replace(":id", id),
                        method: "PUT"
                    }).then(success => {
                        var data = commonService.Success(success,true);
                            scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                        if (success.data.result == false || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                 scope.CreateBatchAndPlan = function (id){
                    let {total_draft, total_confirm, total_cancel, total_done} = batch.report;
                    
                    if(total_draft > 0){
                        scope.errMessage = 'Bạn cần xử lý ' + total_draft + ' đơn hàng cần xác nhận.';
                        // if(!confirm(scope.errMessage + "Bạn có chắc chắn muốn thực hiện")){ return false };
                        return false;
                    }

                    if(total_cancel > 0){
                        scope.errMessage = 'Có ' + total_cancel + ' đơn hàng huỷ. Bạn có chắc chắn muốn thực hiện.';
                        if(!confirm(scope.errMessage)){ return false };
                    }

                    if(total_done > 0){
                        scope.errMessage = 'Có ' + total_done + ' đơn hàng đã hoàn thành. Bạn có chắc chắn muốn thực hiện.';
                        if(!confirm(scope.errMessage)){ return false };
                    }

                    if(total_confirm == 0){
                        scope.errMessage = 'Không có đơn hàng xác nhận để chuyển qua locus';
                        return false;
                    }

                    if(scope.list_shipper_selected.length == 0){
                        scope.errMessage = 'Vui lòng chọn danh sách nhân viên đi lấy máu';
                        return false;
                    }


                    $http({
                        url: CREATE_BATCH_PLAN.replace(":id", id),
                        method: "PUT",
                        data: {shipper_ids: scope.list_shipper_selected}
                    }).then(success => {
                        var data = commonService.Success(success,true);
                            scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                        if (success.data.result == false || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                scope.CreatePlan = function(batchId){
                    $http({
                        url: CREATE_PLAN,
                        method: "POST",
                        data: {batch_id: batchId, total_vehicle: 10}
                    }).then(success => {
                        var data = commonService.Success(success,true);
                            scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                        if (success.data.result == false || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                //Check all
                scope.checkAllShipper = function (evt) {
                    scope.list_shipper_selected = [];
                    if (evt.target.checked) {
                        scope.list_shipper.forEach(item => {
                            angular.element('#chk_' + item._id).prop('checked', true);
                            scope.list_shipper_selected.push(item._id);
                        })
                    } else {
                        scope.list_shipper.forEach(item => {
                            angular.element('#chk_' + item._id).prop('checked', false);
                        })
                    }
                    console.log(scope.list_shipper_selected);
                } 

                //Check One 
                scope.checkOneShipper = function (evt, index) {
                    scope.list_shipper_selected = [];

                    var item = scope.list_shipper[index];
                    scope.list_shipper[index].checked = !item.checked;

                    scope.list_shipper.forEach(item => {
                        if (angular.element('#chk_' + item._id).prop('checked')) {
                            scope.list_shipper_selected.push(item._id);
                        }
                    });
                    console.log(scope.list_shipper_selected);
                }
            }
        }).finally(() => {
            $scope.Search(null,1, false);
        })
    }

    $scope.ShowPopupChangeOrderBatch = function (code) {
        return $mdDialog.show({
            templateUrl: 'client/views/manage_service/takeblood_service/order/popup_change_batch.html',
            locals: {
                code: code
            },
            controller: function (scope, locals) {
                var CHECK_AND_GET_SCHEDULE_DATE = "/takeblood/order/times";
                var GET_BATCH_BY_DATE = "/takeblood/batch";
                var CHANGE_ORDER_BATCH = "/takeblood/order/change-batch";

                scope.pickup_time = {
                    date: moment().add(1, 'd'),
                    times: [],
                    time:""
                }

                scope.pickup_batch = {
                    current_batch: null,
                    new_batch: {
                        _id: "",
                        batch_name:"Tạo mới",
                        action:"CREATE"
                    },
                    batchs:[]
                };
                scope.current_hour = moment().format('HH:MM');

                scope.close = function () {
                    $mdDialog.hide();
                }

                scope.init = function () {
                    var code = locals.code;
                    var url = "/takeblood/order/get-by-code/" + code;
                    commonService.sendData({}, url, 'GET', function(error, result){
                        if(!result || !result.data){
                            alert("Lỗi kết nối.Không truy xuất được thông tin đơn hàng.");
                            return false;
                        }

                        if (!result.data.result || result.data.result == 'false') {
                            scope.errMessage = result.data.error.message || result.data.error.description;
                            return false;
                        }
        
                        scope.order    = result.data.one_health_msg.order;
                        scope.pickup_batch.current_batch = scope.order.takeblood_info.batch;
                        scope.pickup_time.time = scope.order.takeblood_info.time_appointment;

                        if(scope.order.takeblood_info.locus_status != "WAIT_REGIS" 
                            && scope.order.takeblood_info.locus_status != "CANCELLED"
                        ){
                            scope.errMessage = "Không thể thực hiện. Đơn hàng phải có trạng thái chờ locus xác nhận hoặc huỷ từ Locus";
                            return false;
                        }

                        if(scope.order.status == 5 || scope.order.status == 6){
                            scope.errMessage = "Đơn hàng đã hoàn thành. Vui lòng liên hệ IT để hỗ trợ.";
                            return false;
                        }

                        scope.checkSchedule();
                    });
                }

                scope.checkSchedule = function() {
                    scope.errorTimeHandle = null;
                    scope.pickup_time.times = [];
                    scope.is_current_day = moment().format('YYYY-MM-DD') == moment(scope.pickup_time.date).format('YYYY-MM-DD') ? true : false;
                     $http({
                        url: CHECK_AND_GET_SCHEDULE_DATE,
                        params: {appoint_date: scope.pickup_time.date},
                        method: "GET"
                    }).then(success => {
                        var data = commonService.Success(success);
                        if(!success.data.result || success.data.result =="false"){
                            return scope.errorTimeHandle = {
                                type: 'error',
                                message: success.data.error.message
                            }
                        }
                        scope.pickup_time.times = data;
                    })
                }

                scope.step2Click = function () {
                    if(scope.pickup_time.date == "" || !scope.pickup_time.date){
                        alert("Vui lòng chọn ngày lấy máu");
                        return false;
                    }

                    if(scope.pickup_time.time == "" || !scope.pickup_time.time){
                        alert("Vui lòng chọn giờ lấy máu");
                        return false;
                    }

                    console.log("pickup_batch.current_batch");
                    console.log(scope.pickup_batch);

                    // angular.element(document.querySelector("#normal")).removeClass("active");
                    // angular.element('#myselector').triggerHandler('click');
                    angular.element('ul.setup-panel li:eq(1)').removeClass('disabled');
                    angular.element('ul.setup-panel li a[href="#step-2"]').trigger('click');
                    angular.element('ul.setup-panel li').addClass('disabled');
                    //angular.element('#activate-step-2').remove();

                    $http({
                        url: GET_BATCH_BY_DATE,
                        params: {batch_date: new Date(moment(scope.pickup_time.date)).toISOString()},
                        method: "GET"
                    }).then(success => {
                        var data = commonService.Success(success);
                        if(!success.data.result || success.data.result =="false"){
                            return scope.errorTimeHandle = {
                                type: 'error',
                                message: success.data.error.message
                            }
                        }
                        scope.pickup_batch.batchs = data.list;
                        scope.pickup_batch.batchs.push({
                            _id: "",
                            batch_name:"Tạo mới",
                            action:"CREATE",
                            status:"NEW"
                        });
                    })
                }

                scope.step3Click = function () {
                    scope.pickup_time.date = new Date(moment(scope.pickup_time.date)).toISOString();
                    angular.element('ul.setup-panel li:eq(2)').removeClass('disabled');
                    angular.element('ul.setup-panel li a[href="#step-3"]').trigger('click');
                    angular.element('ul.setup-panel li').addClass('disabled');
                    //angular.element('#activate-step-3').remove();
                }

                scope.back2Click = function () {
                    angular.element('ul.setup-panel li:eq(1)').removeClass('disabled');
                    angular.element('ul.setup-panel li a[href="#step-2"]').trigger('click');
                    angular.element('ul.setup-panel li').addClass('disabled');
                }

                scope.back1Click = function () {
                    angular.element('ul.setup-panel li:eq(0)').removeClass('disabled');
                    angular.element('ul.setup-panel li a[href="#step-1"]').trigger('click');
                    angular.element('ul.setup-panel li').addClass('disabled');
                }

                scope.selectBatch = function (batch) {
                    scope.pickup_batch.new_batch = batch;
                }

                scope.changeBatchOrder = function(evt) {
                    evt.preventDefault();
                    scope.errMessage = "";
                    if(!scope.order._id || !scope.pickup_time.date || !scope.pickup_time.time){
                        scope.errMessage = "Không thể thực hiện. Kiểm tra lại thông tin đăng ký";
                        return false;
                    }
                    scope.pickup_time.date = moment(scope.pickup_time.date).format("YYYY-MM-DD");

                    if(scope.pickup_batch.new_batch._id 
                        && !scope.pickup_batch.new_batch.action
                        && scope.pickup_time.date != scope.pickup_batch.new_batch.batch_date){
                        console.log("scope.pickup_time.date", scope.pickup_time.date);
                        console.log("scope.pickup_batch.new_batch.batch_date", scope.pickup_batch.new_batch.batch_date);
                        scope.errMessage = "Không thể thực hiện. Ngày lấy máu và tập đơn mới không trùng khớp";
                        return false;
                    }
                    var data_change = {
                        order_id: scope.order._id,
                        batch: scope.pickup_batch.new_batch,
                        batch_date: scope.pickup_time.date,
                        time_appointment: scope.pickup_time.time
                    }

                    console.log("changeBatchOrder");
                    console.log(data_change);

                    $http({
                        url: CHANGE_ORDER_BATCH,
                        data: data_change,
                        method: "POST"
                    }).then(success => {
                        var data = commonService.Success(success);
                        if(!success.data.result || success.data.result =="false"){
                            return scope.errorHandle = {
                                type: 'error',
                                message: success.data.error.message
                            }
                        }
                        
                        document.getElementById('btnComplete').disabled = true;
                        return scope.successMessage = "Chuyển thành công. Mã tập mới: "+ data.code;
                    })
                }

                scope.chooseTime = function(time) {
                    scope.pickup_time.time = time;
                }

            }

        }).finally(() => {
            
        })
    }

    $scope.GetPlanCallback = function(id, batch_code){
        if(!confirm("Bạn có chắc chắn muốn cập nhật lại trạng thái tập: " + batch_code)) 
            return false;
        $http({
            url : CALLBACK_PLAN.replace(":id", id),
            method : 'GET',
            params : {}
        }).then(suc =>{
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')
            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)
            $scope.Search(null,1, false);
        })

    }
    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

    function DateDiff(date1, date2) {
        dt1 = new Date(date1);
        dt2 = new Date(date2);
        return Math.floor((Date.UTC(dt2.getFullYear(), dt2.getMonth(), dt2.getDate()) - Date.UTC(dt1.getFullYear(), dt1.getMonth(), dt1.getDate()) ) /(1000 * 60 * 60 * 24));
    }

})
