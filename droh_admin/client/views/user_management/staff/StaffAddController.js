/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").controller("StaffAddController",function ($scope,md5,$location,UserService,imageService,GroupUserService,DistrictService,ProvinceService, $mdDialog) {
    $scope.staff = {}
    
    function getProvince() {
        ProvinceService.assignProvinceDistrictWardToControl('.province')//, null, null, ward_id, null)
    }
        
    GroupUserService.SearchOption({ type : 4},function (err,result) {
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
    
    $scope.SaveStaffData = function (evt) {
        evt.preventDefault();
        var  datetimepicker = $("#datebirthday");
        $scope.staff.birthday = new Date(datetimepicker.val());
         if ($scope.staff.status != 2){
            $scope.staff.status = 3
        }
        $scope.staff.password = md5.createHash( $scope.staff.password);
        if ($scope.staff.group){
            $scope.staff.connection = [
                $scope.staff.group
            ]
        }
        UserService.Create($scope.staff,4,function (err,result) {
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

            $scope.id = result.data.one_health_msg._id

            var uploadAvatar = $("#uploadAvatar");
            console.log(uploadAvatar);
            console.log(uploadAvatar.prop('files'));
            var file = uploadAvatar.prop('files')[0];
            var reader  = new FileReader();
            var base64image = null;

            reader.addEventListener("load", function () {
                base64image = reader.result;
                imageService.Create(base64image,1,$scope.id,function (err,result) {
                    if(err || !result.data || !result.data.result || !result.data.result == "false"){
                        modalTitle.html("Upload avatar fail");
                        modalBody.html("Upload avatar problem");
                        myModal.modal('show');
                        if(err){
                            console.log(err);
                        }
                        return;
                    }

                    if (result.data.result == "false" ){
                        modalTitle.html("Upload avatar fail");
                        modalBody.html("Upload avatar problem");
                        if (result.data.result.error && result.data.result.error.description){
                            modalBody.html(result.data.result.error.description);
                        }
                        myModal.modal('show');
                        return;
                    }

                })
            }, false);

            if (file) {
                reader.readAsDataURL(file);
            }

            $location.path("/staff-list");
        })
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
    getProvince()
})