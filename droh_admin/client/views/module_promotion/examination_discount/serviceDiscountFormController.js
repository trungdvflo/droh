// var serviceDiscountFormController = angular.module("myApp").controller("serviceDiscountFormController",function($scope, $mdDialog,id,edit){
//     $scope.id = id;
//     $scope.edit = edit
// })
var GET_DETAIL = "/api/examination_discount/:id";
var UPDATE_SERVICE = "/api/examination_discount/:id";
var ADD_SERVICE = "/api/examination_discount"
var GET_LIST_EXAMNATION = "/healthService";
var GET_DETAIL_EXAMNATION = "/healthService/:id";
var GET_PROMOTION = "/api/promotion/list";
angular.module('myApp').controller('serviceDiscountFormController', function serviceDiscountFormController($scope, $rootScope, $mdDialog, $location, commonService, $http,$filter) {
    var serverAPI = commonService.PREFIX_SERVER_URL;
    $scope.formatDate = 'MM/dd/yyyy';
    // dev
    //serverAPI = "http://localhost:3000"
    $scope.title = "popup"
    $scope.closeOpenedDialog = closeOpenedDialog;
    $scope.services_ref = []
    $scope.services_discount = []
    $scope.services_exclude = []
    $scope.service_discount = {}
    $scope.phones = [];
    $scope.filter = {}

    $scope.id = $rootScope.id;
    $scope.edit = $rootScope.edit;

    function closeOpenedDialog() {
        $rootScope.id = null;
        $scope.edit = false;
        $mdDialog.hide();
    }

    $scope.close = closeOpenedDialog

    $scope.init = function () {
       
        $scope.categories = [
            {
                key: "Không",
                value: "default"
            },
            {
                key: "Số lượng đăng kí",
                value: "quantity"
            },
            {
                key: "Tùy chọn",
                value: "special"
            },
            {
                key : "Chọn tất cả",
                value : "select_all"
            }
        ];
        //$scope.selectedCategory = $scope.categories[0];
        $scope.applyTypes = [
            {
                key: "Tất cả",
                value: "all"
            },
            {
                key: "Tùy chọn",
                value: "custom"
            },
        ]
        //$scope.selectedApplyType = $scope.applyTypes[0];
        $scope.promotionTypes = [
            {
                key: "Phần trăm",
                value: "percent"
            },
            {
                key: "Số tiền",
                value: "amount"
            }
        ]

        $scope.categoryPromos = [
            {
                key : "Mọi nguời",
                value : "all"
            },
            {
                key : "Chương trình khuyến mãi",
                value : "special"
            },
            {
                key : "Danh sách số điện thoại",
                value : "phone_list"
            }
        ]
        //$scope.selectedPromoType = $scope.promotionTypes[1];
        // setTimeout(()=>{ Init()},200);
        Init();
    };

    $scope.searchExamination = function (searchText) {
        //alert("SEarch")
        return $http({
            url: serverAPI + GET_LIST_EXAMNATION,
            params: {
                search: searchText
            },
            method: "GET"
        }).then(success => {
            data = commonService.Success(success);
            return data;
        })

    };

    $scope.searchPromotion = function(searchTextPromo){
        return $http({
            url : serverAPI + GET_PROMOTION,
            params : {
                query : encodeURI(JSON.stringify({ title : { $regex :  searchTextPromo } }) )
            },
            method : 'GET'
        }).then(success =>{
            data = commonService.Success(success);
            //alert(JSON.stringify(data));
            return data.result;
        })
        
    }

    $scope.getDetailExam = function(){  
        if ($scope.selectedServiceExamination)
            return $http({
                url: GET_DETAIL_EXAMNATION.replace(":id",$scope.selectedServiceExamination._id),
                method: "GET"
            }).then(success => {
                data = commonService.Success(success);
                if (data)
                    $scope.examination_services = data.length >0 ? data[0].services : [];
                return data;
            })
    }

    $scope.save = Save

    $scope.addServiceRef = function () {
        if ($scope.selectedServiceRef)
            $scope.services_ref.push($scope.selectedServiceRef);
    }

    $scope.addServiceApply = function () {
        if ($scope.selectedServiceApply)
            $scope.services_discount.push($scope.selectedServiceApply);
    }

    $scope.addsServiceDeny = function () {
        //alert($scope.selectedServiceDeny)
        if ($scope.selectedServiceDeny)
            $scope.services_exclude.push($scope.selectedServiceDeny);
    }

    $scope.addPhone = function(){
        if($scope.inputPhone && $scope.inputPhone.trim() != '' &&  $scope.phones.indexOf($scope.inputPhone) == -1){
            $scope.phones.push($scope.inputPhone)
            $scope.inputPhone = ""
        }
    }

    $scope.chooseFile = function () {
        $('input[type=file]').click();
    };

    $scope.importFile = function (result) {
        if (result) {
            console.log("result import === ", result);
            if (result.data) {
                result.data.map(function (item) {
                    if (item['phone']){
                        if (item['phone'].indexOf('+84') > -1 && item['phone'].indexOf('+84') < 3)
                            item['phone'] = item['phone'].replace('+84','0')
                        if (item['phone'][0] !== '0')
                            item['phone'] = '0' + item['phone']

                        if ($scope.phones.indexOf(item['phone']) == -1)
                            $scope.phones.push(item['phone'])
                    }
                });
            }
        }
    };

    function Save() {
         
        $scope.service_discount.start_time =angular.element("#dateStart").data("DateTimePicker").date() ? angular.element("#dateStart").data("DateTimePicker").date() : ($scope.service_discount.start_time || new Date());
        //console.log("date expire ",angular.element("#dateExpire").data("DateTimePicker").date())
        $scope.service_discount.expire_time = angular.element("#dateExpire").data("DateTimePicker").date() ? angular.element("#dateExpire").data("DateTimePicker").date() : ($scope.service_discount.expire_time || new Date());
        // alert( $scope.service_discount.start_time)
        // alert( $scope.service_discount.expire_time)
        var servicePolicy = $scope.service_discount;
        servicePolicy.service_examination = $scope.selectedServiceExamination._id;
        servicePolicy.category = $scope.selectedCategory.value || $scope.selectedCategory;
        servicePolicy.apply = { apply_type: $scope.selectedApplyType.value  || $scope.selectedApplyType};
        servicePolicy.discount_type = $scope.selectedPromoType.value || $scope.selectedPromoType
        servicePolicy.promo_category = $scope.selectedPromoCategory;
        if (servicePolicy.promo_category == 'special')
            servicePolicy.promotion = $scope.selectedPromotion._id;
        servicePolicy.service_ids_ref = []
        if ($scope.services_ref && $scope.services_ref.length > 0)
            $scope.services_ref.forEach((service) => {
                servicePolicy.service_ids_ref.push(service.service_id)
            })
        servicePolicy.apply.service_ids_discount = []
        if ($scope.services_discount && $scope.services_discount.length > 0)
            $scope.services_discount.forEach((service) => {
                servicePolicy.apply.service_ids_discount.push(service.service_id)
            })
        servicePolicy.apply.service_ids_exclude = []
        if ($scope.services_exclude && $scope.services_exclude.length > 0)
            $scope.services_exclude.forEach((service) => {
                servicePolicy.apply.service_ids_exclude.push(service.service_id)
            })

        if (servicePolicy.category == 'select_all'){
            servicePolicy.apply.apply_type = "all";
            servicePolicy.apply.service_ids_exclude = []
            servicePolicy.apply.service_ids_discount = []
        }

        if (servicePolicy.promo_category == "phone_list"){
            servicePolicy.phones = $scope.phones;
        }

        if (!$scope.service_discount._id){
            // alert("add " + JSON.stringify(servicePolicy))
            $http({
                url: serverAPI + ADD_SERVICE,
                method: "POST",
                data: {
                    one_health_msg: servicePolicy
                }
            }).then(success => {
                var data = commonService.Success(success);
                if (data)
                    closeOpenedDialog();

            })
        }else{
            alert("edit " +  JSON.stringify(servicePolicy))
            var url = serverAPI + UPDATE_SERVICE.replace(":id", servicePolicy._id);
            delete servicePolicy._id 
            $http({
                url: serverAPI + UPDATE_SERVICE.replace(":id",$scope.id),
                method: "PUT",
                data: {
                    one_health_msg: servicePolicy
                }
            }).then(success => {
                var data = commonService.Success(success);
                if (data)
                    closeOpenedDialog();

            })
        }
    }

    function Init() {
        $scope.filter.limit = 3
        $scope.selectedCategory =  "default"; 
        $scope.selectedApplyType =  "all";
        $scope.selectedPromoType = "amount";
        $scope.selectedPromoCategory = "all";
        $scope.service_discount = {
            value : 0,
            start_time : new Date(),
            expire_time : new Date(),
            count_reg_service : 0
        }
        if ($scope.id) {
            commonService.checkSearchURL($scope);
            var url = serverAPI + GET_DETAIL.replace(":id", $rootScope.id);
            $http({
                url: url,
                method: "GET",
                params: {
                    service_list: true,
                    show_promo : true
                }
            }).then(function success(success) {
                data = commonService.Success(success);
                if (data) {
                    // Test 
                    $scope.examination_services = data.service_examination.services;
                    $scope.services = data.service_examination.services;
                    $scope.serviceDiscount = data;

                    $scope.service_discount = {
                        _id : data._id,
                        title: data.title,
                        category: data.category,
                        active: data.active || false,
                        start_time: data.start_time,
                        expire_time: data.expire_time,
                        phones : data.phones,
                        service_examination: data.service_examination._id || data.service_examination,
                        service_ids_ref: data.service_ids_ref,
                        count_reg_service: data.count_reg_service || 0,
                        promo_category : data.promo_category,
                        promotion : (data.promotion && data.promotion._id) ? data.promotion._id : data.promotion,
                        apply: {
                            apply_type: data.apply.apply_type,
                            service_ids_discount: data.apply.service_ids_discount,
                            service_ids_exclude: data.apply.service_ids_exclude
                        },
                        discount_type: data.discount_type,
                        value: data.value,
                    }
                    // Bind Selected
                    $scope.selectedCategory =  $scope.service_discount.category 
                    $scope.selectedApplyType =  $scope.service_discount.apply.apply_type
                    $scope.selectedPromoType = $scope.service_discount.discount_type 
                    $scope.services_ref = data.services_ref;
                    $scope.services_discount = data.services_discount;
                    $scope.services_exclude = data.services_exclude;
                    $scope.selectedServiceExamination = data.service_examination;
                    $scope.selectedPromoCategory = $scope.service_discount.promo_category; 
                    $scope.selectedPromotion = data.promotion;

                    //console.log()
                    
                    if ($scope.service_discount.start_time) {
                        console.log(new Date($scope.service_discount.start_time))
                        angular.element("#dateStart").data("DateTimePicker").useCurrent();
                        angular.element("#dateStart").data("DateTimePicker").defaultDate();
                        angular.element("#dateStart").val($filter('date')($scope.service_discount.start_time,'dd/MM/yyyy')); 
                    }
                   
                    
                    if ($scope.service_discount.expire_time){
                        console.log(new Date($scope.service_discount.expire_time))
                        angular.element("#dateExpire").data("DateTimePicker").useCurrent();
                        angular.element("#dateExpire").data("DateTimePicker").defaultDate();
                        angular.element("#dateExpire").val($filter('date')($scope.service_discount.expire_time,'dd/MM/yyyy'))
                    }

                    $scope.phones = data.phones
                   
                }
            })
        }
    }

});
