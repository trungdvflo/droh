/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("StaffEditController",function ($scope,$filter,md5,$location,$routeParams,UserService,imageService,GroupUserService,ProvinceService,DistrictService,$mdDialog) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    
    $scope.id = $routeParams.id;
    var myModal = $("#myModal");
    $scope.isModifyPassword = false;
    $scope.staff = {}
    
    $scope.ChangeAvatar = function () {
        if ( $scope.myCroppedImage != ''){
            $scope.imgAvatar = $scope.myCroppedImage;
        }
    }
    
    var handleFileSelect=function(evt) {
        var file=evt.currentTarget.files[0];
        var reader = new FileReader();
        reader.onload = function (evt) {
            $scope.$apply(function($scope){
                $scope.myImage=evt.target.result;
            });
        };
        reader.readAsDataURL(file);
    }
    angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);
    
    var Load = function () {
        function getProvince() {
            var province_id = $scope.staff.province ? $scope.staff.province.province_id : null
            var district_id = $scope.staff.district ? $scope.staff.district.district_id : null
            var ward_id = $scope.staff.ward ? $scope.staff.ward.ward_id : null
            ProvinceService.assignProvinceDistrictWardToControl('.province', province_id, district_id, ward_id, null)
        }
        
        GroupUserService.SearchOption({type : 4},function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Thêm nhân viên xảy ra lỗi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }


            $scope.group_users = result.data.one_health_msg;
        })

        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu nhân viên.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.length == 0 ){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu nhân viên.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));;
                console.log(result);
                return;
            }

            $scope.staffDetail = result.data.one_health_msg[0];
            var feilds = [
                "username",
                "password",
                "first_name",
                "last_name",
                "email",
                "sex",
                "birthday",
                "address",
                "ward",
                "province",
                "district",
                "avatar",
                "status",
                "group"
            ]

            $scope.staff = GetStaffForEdit($scope.staffDetail,feilds)
            $scope.staff.username = parseInt($scope.staff.username);
            getProvince()
            
            if ($scope.staff.birthday){
                $scope.staff.birthday =  $filter('date')($scope.staff.birthday, "dd/MM/yyyy");
            }

            if( $scope.staff.avatar && $scope.staff.avatar.url){
                $scope.staff.avatar.url = $scope.staff.avatar.url + "?"+(new Date).getTime();
            }
            
        },"showPassword=true")
    }

    Load();

    var GetStaffForEdit = function (staffInfo,listFeild) {
        var staffEdit  = {};
        if (listFeild &&  listFeild.length > 0){
            for (var i =0;i < listFeild.length;i++){
                if (staffInfo[listFeild[i]]){
                    staffEdit[listFeild[i]] =staffInfo[listFeild[i]];
                }
            }
        }
        return staffEdit;
    }

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }


    $scope.SaveStaffData = function (evt) {
        try{
            evt.preventDefault();
            var datetimepicker = $("#datebirthday");
            var staff = $scope.staff
            if (staff.group){
                staff.connection = [
                   staff.group
                ]
            }
            staff.avatar = undefined;
            staff.birthday = new Date(datetimepicker.val());
            if ($scope.staff.status != 2){
                $scope.staff.status = 3
            }
            //console.log( $scope.staff.status)
            if( $scope.isModifyPassword) {
                $scope.staff.password = md5.createHash($scope.staff.password);
            }
            UserService.UpdateByID( $scope.id,staff,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi cập nhật thông tin nhân viên.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                if (result.data.result == "false" ){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent(result.data.result.error.description)
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    return;
                }
                
                var staffInfo = result.data.one_health_msg
                if (!staffInfo || !staffInfo._id){
                    return
                }

                //$location.path("/staff-list");
                // Upload Avatar
                if ($scope.imgAvatar != '') {
                    imageService.Create($scope.imgAvatar, 1, staffInfo._id, function (err,result) {
                        if(err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show ($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi upload avatar.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if(err)
                                console.log(err)
                            return
                        }
                        $location.path("/staff-list")
                    })
                }else {
                    $location.path("/staff-list")
                }
                
                
                
            })
/*
            var uploadAvatar = $("#uploadAvatar");
            var file = uploadAvatar.prop('files')[0];
            var reader  = new FileReader();
            var base64image = null;

            reader.addEventListener("load", function () {
                base64image = reader.result;
                imageService.Create(base64image,1,$scope.id,function (err,result) {
                    if(err || !result.data || !result.data.result || result.data.result == "false"){
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent("Xảy ra lỗi trong quá trình cập nhật hình ảnh")
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                        if(err){
                            console.log(err);
                        }
                        return;
                    }

                })
            }, false);

            if (file) {
                reader.readAsDataURL(file);
            }
            
            */
            
        }catch (ex){
            console.log(ex);
        }
    }
    
    function assignEvent() {
        $('.province').select2({data:null}).on('change', function() {
            var province = $(this).select2('data');
            if(province.length==0)
                return 
            $scope.staff.province = {
                code : "",
                "en_name" : province[0].text || '',
                "vi_name" : province[0].text || '',
                province_id : province[0].id
            }
            $('.ward').select2({data:null}).val(null).trigger('change.select2')
            var $me = $(this);
            DistrictService.setDistrictDataByProvince($me.val(), $me.attr('district'))
        })

        $('.district').select2({data:null}).on('change', function() {
            var district = $(this).select2('data');
            if(district.length) {
                $scope.staff.district = {
                    code : "",
                    en_name : district[0].text,
                    vi_name : district[0].text,
                    district_id : district[0].id
                }
            } else {
                $scope.staff.district = {
                    code : "",
                    en_name : "",
                    vi_name : "",
                    district_id : ""
                }
            }
            var $me = $(this);
            DistrictService.setWardDataByDistrict($me.val(), $me.attr('ward'))
        })
        
        $('.ward').select2({data:null}).on('change', function() {
            var ward = $(this).select2('data');
            if(ward.length) {
                $scope.staff.ward = {
                    code : "",
                    en_name : ward[0].text,
                    vi_name : ward[0].text,
                    ward_id : ward[0].id
                }
            } else {
                $scope.staff.ward = {
                    code : "",
                    en_name : "",
                    vi_name : "",
                    ward_id : ""
                }
            }
        })
        
    }
    assignEvent()

})