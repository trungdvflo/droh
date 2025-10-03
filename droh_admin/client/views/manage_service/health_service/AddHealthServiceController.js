/**
 * Created by Admin on 5/9/2017.
 */
var FIND_SERVICE_CLS = "/services/v3/list";
var API_LIST_GROUP ='/api/user/groups';
angular.module("myApp").controller("AddHealthServiceController",function ($scope,$http,commonService,$window,$location,$cookies,$timeout,imageService,ConfigService,HealthService,GroupHealthService,ProvinceService,DistrictService,$routeParams,$mdDialog) {
    $scope.user = $cookies.get("user");
    $scope.myHtml = "<h2>Nhập mô tả dịch vụ!</h2>";
    $scope.addNewBanner = false;
    $scope.addNewService = false;
    $scope.serviceType = 1;
    $scope.selection_district = [];
    $scope.listCategoryType = [
        {
            key : "normal",
            value : "Dịch vụ thường"
        },
        {
            key : 'examination',
            value : "Gói dịch vụ"
        },
        {
            key : 'out_hospital',
            value : "Ngoại viện"
        }
    ]
    $scope.categoryTypeSelected = 'normal';
    $scope.selection_areas =[];
    $scope.areas = [];
    $scope.clickSubmit = false;
    $scope.servicesCLS = [];
    $scope.listServiceSelected = [];
    $scope.content = ''
    $scope.examinationServices = [];
    $scope.paymentAllowSelect = 'all';
    $scope.listPaymentAllow = [
        {
            key : 'all',
            value : 'Trả trước và sau'
        },
        {
            key : 'prepay',
            value  : 'Chỉ trả trước'
        },
        {
            key : 'postpaid',
            value : 'Chỉ trả sau'
        }
    ]
    $scope.groupApplyOnly = 'all';
    $scope.listApply = [
        {
            key : 'all',
            value : 'Tất cả'
        },
        {
            key : 'male',
            value : 'Chỉ dành cho nam'
        },
        {
            key : 'female',
            value : 'Chỉ dành cho nữ'
        },
        {
            key : 'child',
            value : 'Chỉ dành cho trẻ em'
        }
    ]
    $scope.groups = [
        {
            _id : "",
            name: "Chọn nhóm người dùng",
        }
    ]
    $scope.showTypes = [
        {
            key : 'Tất cả',
            value : 'all'
        },
        {
            key : "Số điện thoại",
            value : "phone_list"
        },
        {
            key : "Nhóm người dùng",
            value : "group_user"
        },
        {
            key : "Chỉ hiển thị trên web",
            value : "web"
        }
    ]
    $scope.phones = [];
    $scope.froalaOptions = {
        height: 300,
        htmlAllowedAttrs : ['accept', 'accept-charset', 'accesskey', 'action',
            'align', 'alt', 'async', 'autocomplete', 'autofocus', 'autoplay',
            'autosave', 'background', 'bgcolor', 'border', 'charset', 'cellpadding',
            'cellspacing', 'checked', 'cite', 'class', 'color', 'cols', 'colspan',
            'content', 'contenteditable', 'contextmenu', 'controls', 'coords',
            'data', 'data-.*', 'datetime', 'default', 'defer', 'dir', 'dirname',
            'disabled', 'download', 'draggable', 'dropzone', 'enctype', 'for', 'form',
            'formaction', 'headers', 'height', 'hidden', 'high', 'href', 'hreflang',
            'http-equiv', 'icon', 'id', 'ismap', 'itemprop', 'keytype', 'kind', 'label',
            'lang', 'language', 'list', 'loop', 'low', 'max', 'maxlength', 'media', 'method',
            'min', 'multiple', 'name', 'novalidate', 'open', 'optimum', 'pattern', 'ping',
            'placeholder', 'poster', 'preload', 'pubdate', 'radiogroup', 'readonly', 'rel',
            'required', 'reversed', 'rows', 'rowspan', 'sandbox', 'scope', 'scoped', 'scrolling',
            'seamless', 'selected', 'shape', 'size', 'sizes', 'span', 'src', 'srcdoc', 'srclang',
            'srcset', 'start', 'step', 'summary', 'spellcheck', 'style', 'tabindex', 'target', 'title',
            'type', 'translate', 'usemap', 'value', 'valign', 'width', 'wrap']
    }
    $scope.servicesAutocomplete = [];
    var options = {}
    // inside your app controller
    $scope.banner_img = [];
    $scope.service_img = [];

    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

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

    // gallery methods
    $scope.methodBanner = {};
    $scope.methods = {};

// so you will bind openGallery method to a button on page
// to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function(){
        $scope.methodBanner.open();
    };

// Similar to above function
    $scope.closeGallery = function(){
        $scope.methodBanner.close();
    };

    $scope.nextImg = function(){
        $scope.methodBanner.next();
    };

    $scope.prevImg = function(){
        $scope.methodBanner.prev();
    };

    $scope.delete = function(img, cb){
        cb();
    }


    $scope.openImageGallery = function() {
        imageService.openGallery();
    }

    $scope.AddImageBanner = function (event) {
        $timeout(function() {
            angular.element('#imgBanner').trigger('click');
        }, 50);
    }

    $scope.AddImageService= function (event) {
        $timeout(function() {
            angular.element('#imgService').trigger('click');
        }, 50);
    }

    var imgBannerChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewBanner = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.banner_img = [];
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.banner_img.push(imgBase64)
                        console.log($scope.banner_img);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgBanner')).on('change',imgBannerChange);

    var imgServiceChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewService = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.service_img = []
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.service_img.push(imgBase64)
                        console.log($scope.service_img);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgService')).on('change',imgServiceChange);
    var Init = function () {
        LoadGroup() 
        GroupHealthService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.listGroupService = result.data.one_health_msg;
        })

        // Load Province
        ProvinceService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.listProvince = result.data.one_health_msg;
        })
    }

    Init();

    // Drop down  Province Change Event
    $scope.ProvinceChange= function () {
        var provinceSelected = $scope.provinceSelected;
        console.log("provinceSelected")
        console.log(provinceSelected)
        if (provinceSelected && provinceSelected != ""){
            // Load District
            DistrictService.FindByProvince(provinceSelected,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.listDistrict = result.data.one_health_msg;
            })
        }
    }
    // Event when click checkbox district.
    $scope.DistrictCheckClick = function (district) {
        var selection_areas = $scope.selection_areas;
        var provinceSelected = $scope.provinceSelected;
        var isExist = false;
        for(var i=0;i < selection_areas.length;i++){
            if (selection_areas[i].province){
                if(selection_areas[i].province == provinceSelected ){
                    if(!selection_areas[i].districts){
                        selection_areas[i].districts = [];
                    }
                    $scope.selection_areas[i].districts.push(district);
                    isExist = true;
                    break;
                }
            }
        }

        if(!isExist){
            $scope.selection_areas.push({
                province : $scope.provinceSelected,
                districts : [
                    district
                ]
            })
        }
    }
    
    $scope.Preview = function () {
        var divRevertContent = $('.editorcontent').htmlarea('html');
        var url  = "/createPreviewHtml";

        var data = {
            content : divRevertContent
        }
        
        commonService.sendDataWithPermission('manage_service.health_service.add', data, url, 'POST', function(){
            $timeout(function() {
                // Check if popup blocker is enabled by verifying the height of the new poup
                $window.open("/previewHtml","_blank")
            }, 1000);
        });
    }

    $scope.LeaveEditor = function () {
    /*    var divRevertContent = angular.element('#divRevertContent');
        divRevertContent.html("")
        var divBindHml = angular.element('<div id="divContent" ta-bind="text" ng-model="content" ta-readonly="disabled"></div>');
        divRevertContent.append(divBindHml);
        $compile(divBindHml)($scope);*/
    }


    function error(msg){
        $mdDialog.show ($mdDialog.alert()
        .clickOutsideToClose(true)
        .title('Lỗi')
        .textContent(msg)
        .ariaLabel('Lỗi')
        .ok('Đóng'));
    }

    $scope.Save = function (evt) {
        evt.preventDefault();
        $scope.clickSubmit = true;
      /*  var divRevertContent = angular.element("#divRevertContent");*/
        var divRevertContent = $('.editorcontent').htmlarea('html');
        if($scope.mainForm.$valid  &&  $scope.service_img.length > 0 && $scope.banner_img.length > 0 && $scope.groupServiceSelected && $scope.groupServiceSelected != ""){
            var newHealthService = {
                title : $scope.serviceTitle,
                price : $scope.servicePrice,
                html : divRevertContent,
                content : divRevertContent,
                group : $scope.groupServiceSelected,
                provider : {},
                area : $scope.area_support,
                categoryType : $scope.categoryTypeSelected || 'normal',
                services : $scope.categoryTypeSelected == 'examination' || $scope.categoryTypeSelected == 'out_hospital' 
                            ? $scope.examinationServices : [],
                originPrice : $scope.servicePriceOrigin || 0,
                payment_only : $scope.paymentAllowSelect ? $scope.paymentAllowSelect : 'all',
                only : $scope.groupApplyOnly ? $scope.groupApplyOnly : 'all',
                show_type : $scope.selectShowType || 'all',
                diagnose: $scope.inputDiagnose || "",
                source : $scope.selectedSource || 'hong_duc'
            }

            if (newHealthService.show_type == 'phone_list')
                newHealthService.phones = $scope.phones;

            if($scope.categoryTypeSelected == 'examination' && (!$scope.examinationServices  || $scope.examinationServices.length == 0)){
                return error("Bạn phải chọn ít nhất một dịch vụ cận lâm sàn")
            }
            
            if($scope.serviceType){
                newHealthService.type = parseInt($scope.serviceType)
            }

            if($scope.providerName){
                newHealthService.provider.name = $scope.providerName;
            }

            if($scope.providerAddress){
                newHealthService.provider.address = $scope.providerAddress
            }

            if (!$scope.statusSelected || $scope.statusSelected == ""){
                newHealthService.status = -1;
            }else{
                newHealthService.status = $scope.statusSelected;
            }

            var selection_areas = $scope.selection_areas;
            for (var i=0; i < selection_areas.length;i++){
                for (var j =0; j < selection_areas[i].districts.length;j++){
                    var area = {
                        province : selection_areas[i].province,
                        district : selection_areas[i].districts[j].district_id,
                        ward : ""
                    }

                    $scope.areas.push(area);
                }
            }

            newHealthService.areas = $scope.areas;
            if(!$scope.isHisServicePack)
                $scope.isHisServicePack = false;
            newHealthService.his_service_pack = $scope.isHisServicePack;
            if ($scope.isHisServicePack){
                newHealthService.his_service_pack_code = $scope.hisServicePackCode;
            }

            if ($scope.selectedGroup && $scope.selectedGroup != ""){
                newHealthService.group_user = $scope.selectedGroup
            }
            HealthService.Create(newHealthService,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                var serivceId = result.data.one_health_msg._id
                if ($scope.banner_img.length > 0){

                    imageService.CreateImgBannerHealthService($scope.banner_img[0].url,serivceId,function (err,result) {
                        if(err){
                            console.log(err);
                            return
                        }
                    })
                }

                if ($scope.service_img.length > 0){
                    imageService.CreateImgHealthService($scope.service_img[0].url,serivceId,function (err,result) {
                        if(err){
                            console.log(err);
                            return
                        }
                    })
                }

                $location.path("/health_service");
            })
        }
    }

    $scope.CategoryChange = function(){
        if($scope.categoryTypeSelected == "examination" || $scope.categoryTypeSelected == "out_hospital")
            $scope.openAddService()
    }

    //popup
    $scope.openAddService = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/health_service/popup_add_service.html',
            locals: {
                data:{
                    selectedServices : $scope.examinationServices,
                    selectedSource: $scope.selectedSource
                }
            },
            controller: function ($scope, locals, $localStorage, $http) {
                $scope.servicesCLS = [];
                $scope.edit = {};
                $scope.limit = 4;
                $scope.close = function (e) {
                    $scope.selectedServices = locals.data.selectedServices || [];
                    $mdDialog.hide()
                };

                $scope.FindService = function(){
                    var text = $scope.serviceFind;
                    $scope.GetService(text,1);
                }

                $scope.init = function(){
                    $scope.checkPrimary = {};
                    $scope.searchServices = [];
                    $scope.selectedServices = locals.data.selectedServices || [];
                }

                $scope.GetService = function(text,page){
                    page = page || 1;
                    $scope.current_page = page;
                    $http({
                        url  : FIND_SERVICE_CLS,
                        method : "GET",
                        params : {
                            search : text || '',
                            limit : $scope.limit,
                            page : page,
                            source: locals.data.selectedSource || 'hong_duc'
                        }
                    }).then(success =>{
                        var data = success.data;
                        if(data.result && data.result == "true"){
                            $scope.searchServices = data.one_health_msg.list;
                            CallPage(data.one_health_msg.count,$scope.limit);
                        } 
                    })
                }

                $scope.Search = function (evt, page) {
                    if(evt)
                        evt.preventDefault()
                    //$scope.current_page = page
                    var text = $scope.serviceFind;
                    $scope.GetService(text,page);
                }

                function CallPage(total,limit){
                    $scope.total_page = Math.ceil(total/limit);
                    $scope.paging = commonService.pagination($scope.total_page, limit, 2, $scope.current_page || 1)
                    console.log($scope.paging);
                }

                

                $scope.AddService = function(item){
                    var selectedSevices = $scope.selectedServices;
                    var exist = false;
                    selectedSevices.forEach(service =>{
                        if(item.service_id == service.service_id)
                            exist = true;
                    })

                    if(!exist){
                        $scope.selectedServices.push(item)
                        $scope.searchServices.splice($scope.searchServices.indexOf(item),1);
                    }else{
                        alert("Cận lâm sàn đã tồn tại")
                    }
                }

                $scope.DropSelectedService = function(item){
                    $scope.selectedServices.splice($scope.selectedServices.indexOf(item),1);
                }

                $scope.EditSelectedService = function(item){
                    $scope.edit[item.service_id] = false;
                }

                $scope.Checked=function (item){
                    if(item.type == "primary"){
                        $scope.checkPrimary[item.service_id] = 'primary'
                        return true;
                    }

                    $scope.checkPrimary[item.service_id] = 'option'
                    return false
                }

                $scope.CheckTypeChange = function(item,selfModel){
                    // Valid 
                    if (CheckPrimaryService(selfModel))
                        item.type = selfModel;
                    else{
                        alert("Chỉ có thể có một dịch vụ chính");
                        item.type = "option"
                    }
                }

                function CheckPrimaryService(type){
                    if(type == "primary"){
                        var selectedServices = $scope.selectedServices;
                        var hasPrimary = false;
                        selectedServices.forEach(service =>{
                            if(service.type == "primary")
                                hasPrimary = true;
                        })
                        if(hasPrimary)
                            return false; 
                    }

                    return true;
                }

                $scope.SaveService = function(){
                    console.log($scope.selectedServices)
                    var selectedServices = $scope.selectedServices;
                    var totalPrice = 0;
                    selectedServices.forEach(service =>{
                        totalPrice += service.normal_price;
                    })
                    $scope.$parent.examinationServices = $scope.selectedServices
                    $scope.$parent.servicePrice = totalPrice;
                    $mdDialog.hide()
                }
            }
        });
        mdModal.finally(function () {
            
        })
    };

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

    $scope.CheckPrice =function(){
        if ($scope.categoryTypeSelected == 'examination'){}
        var totalPrice = 0;
        selectedServices= $scope.examinationServices 
        selectedServices.forEach(service =>{
            totalPrice += service.normal_price;
        })
        if ($scope.servicePrice < totalPrice){
            alert('Giá thanh toán không được nhỏ hơn giá gốc')
            $scope.servicePrice = totalPrice;
        }
    }

    function LoadGroup (){
        var params = {
            active : true
        }
        $scope.groups = [
            {
                _id : "",
                name : "Chọn nhóm người dùng"
            }
        ]
        $http({
            url : commonService.PREFIX_SERVER_URL + API_LIST_GROUP,
            method : 'GET',
            params : params
        }).then(suc =>{
            if (suc && suc.data && suc.data.result == 'true'){
                if (suc.data.one_health_msg.result){
                    suc.data.one_health_msg.result.forEach(item =>{
                        $scope.groups.push({
                            _id : item._id,
                            name : item.name
                        })
                    })
                }
  
            }
        })
    }
});
