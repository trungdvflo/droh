angular.module("myApp").controller("TakeBloodOrderListController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService, TakebloodService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var GET_LIST_ORDER = "/takeblood/order";
    var REPORT_TOTAL = "/takeblood/order/total";
    var CALLBACK_TASK = "/takeblood/callback/task/:id";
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

    $scope.listStatus = [{
            value: "Chưa xác nhận",
            key: 'draft'
        },
        {
            value: "Đã hết hạn",
            key: 'expired'
        },
        // {
        //     value: "Đã xác nhận HIS, chờ XN Dr.OH",
        //     key: 'wait_regis',
        //     disabled: true
        // },
        {
            value: "Đã gọi điện XN, chờ XN Dr.OH",
            key: 'call_regis'
        },
        {
            value: "Đã xác nhận Dr.OH",
            key: 'registed'
        },
        {
            value: "Đã đăng ký Locus",
            key: 'reg_locus'
        },
        {
            value: "Huỷ",
            key: 'cancel'
        },
        {
            value: "Hoàn thành",
            key: 'done'
        },
        // {
        //     key: 'Huỷ từ his',
        //     value: 'his_cancel',
        //     disabled: true
        // }, 
        {
            value : "Tất cả",
            key : ""
        }
    ]
    $scope.init = function(){
        $scope.dateFrom = moment().subtract(7,'d').format($scope.format_date);
        $scope.dateTo   = moment().format($scope.format_date);
        $scope.batchDate = "";
        $scope.order_status = "";
        $scope.paymentType = ""  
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
        $scope.list = [];
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }

        var dateFrom = angular.element("#dateFrom").val() ? angular.element("#dateFrom").val() : $scope.dateFrom;
        var dateTo = angular.element("#dateTo").val() ? angular.element("#dateTo").val() : $scope.dateTo;
        var batchDate = angular.element("#batchDate").val() ? angular.element("#batchDate").val() : $scope.batchDate;
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom,   $scope.format_date )).toISOString();
        if (dateTo && dateTo != "")
            params.to = new Date(moment(dateTo,$scope.format_date ).add(1439, 'minutes')).toISOString()

        if (!params.from) {
            params.from = new Date(moment().format($scope.format_date ))
        }
        if(batchDate && batchDate !=""){
            params.batch_date = new Date(moment(batchDate,   $scope.format_date )).toISOString();
        }

        if (!params.to) {
            var toDate = moment(moment().format($scope.format_date ),$scope.format_date ).add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.username_confirm && $scope.username_confirm.trim != "")
          params.username_confirm = $scope.username_confirm;
        if ($scope.username && $scope.username.trim() != "")
          params.username = $scope.username;
        if ($scope.order_status && $scope.order_status != "")
          params.order_status = $scope.order_status;
        if ($scope.paymentType && $scope.paymentType != "")
          params.payment = $scope.paymentType;
        if ($scope.code && $scope.code !="")
          params.code = $scope.code 
        if($scope.inv_code)
          params.inv_code =$scope.inv_code;
        if ($scope.service_code)
          params.service_code = $scope.service_code;

        if ($scope.shipper)
          params.shipper = $scope.shipper;

        $http({
            url : GET_LIST_ORDER,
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
                $scope.list.forEach(item =>{
                    let symbol = "";
                    let strInvCode = "";
                    if (item.invoice && item.invoice.refund_code && item.invoice.refund_code.length > 0 ){
                        for(let i=0;i < item.invoice.refund_code.length;i++){
                            strInvCode += symbol + item.invoice.refund_code;
                            symbol = ","
                        }
                    }
                    item.invoice.str_refund_code =  strInvCode;
        
                })
                CallPage($scope.report.count, $scope.limit)
            }
          
        });

        //Get Report
        if(getReport) $scope.GetReport(params);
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
                {
                    key: "Đã hết hạn",
                    value: 'expired'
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

                    if(!confirm("Bạn có chắc chắn muốn thay đổi trạng thái đơn hàng")){
                        return false;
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
                        if (!success.data.result || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            if (data) {
                                scope.close();
                            }
                        }
                    })
                }

                scope.SaveExam = function () {
                    if(!confirm("Bạn có chắc chắn muốn thay đổi thông tin bệnh nhân")){
                        return false;
                    }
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

    $scope.ShowOrderDetaiPopup = function (code) {
        //code = "SV62004783";
        TakebloodService.ShowOrderDetail(code);
    }

    $scope.btnAdd = function() {
        $location.path("/takeblood-order-create");
    }

    $scope.GetTaskCallback = function(id, item){
        if(item.takeblood_info.locus_status =="COMPLETED" || item.takeblood_info.locus_status =="CANCELLED"){
            return alert("Trạng thái đã huỷ hoặc hoàn thành");
        }
        if(!confirm("Bạn có chắc chắn muốn cập nhật lại trạng thái nhiệm vụ " + item.code)) 
            return false;
        $http({
            url : CALLBACK_TASK.replace(":id", id),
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

})
