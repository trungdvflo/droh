/**
 * Created by Admin on 5/25/2017.
 */
angular.module("myApp").controller("AddDoctorController",function ($scope, $location, UserService, $mdDialog, md5, $timeout, SpecialityService, imageService, ProvinceService, DistrictService) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = []
    $scope.doctor = {}
    
    for (var i =100;i > 0; i--){
         var beginYear = (new Date).getFullYear();
        $scope.years.push(beginYear - i);
    }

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
    };
    angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);

    var Init = function () {
        function getProvince() {
            ProvinceService.assignProvinceDistrictWardToControl('.province')//, null, null, ward_id, null)
        }
        // Load speciality
        SpecialityService.GetAll(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu chuyên khoa.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if ( result.data.one_health_msg &&  result.data.one_health_msg.length > 0 ){
                $scope.specialities = result.data.one_health_msg;
            }
        })
        getProvince()
    }

    Init();

    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

    // gallery methods
    $scope.methods = {};

// so you will bind openGallery method to a button on page
// to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function(){
        $scope.methods.open();
    };

// Similar to above function
    $scope.closeGallery = function(){
        $scope.methods.close();
    };

    $scope.nextImg = function(){
        $scope.methods.next();
    };

    $scope.prevImg = function(){
        $scope.methods.prev();
    };

    $scope.delete = function(img, cb){
        cb();
    }

    var imgDiplomaChange=function(evt) {
        var file=evt.currentTarget.files[0];
        var reader = new FileReader();
        reader.onload = function (evt) {
            try{
                $scope.$apply(function($scope){
                    var id = Math.floor(Math.random() * 9999999999) + 1;
                    var imgBase64 ={
                        id : id,
                        url : evt.target.result
                    }
                    $scope.images_diploma.push(imgBase64)
                });
            }catch (ex){

            }

        };
        reader.readAsDataURL(file);
    };
    angular.element(document.querySelector('#imgDiploma')).on('change',imgDiplomaChange);

    $scope.selection_specialities = [];

    $scope.SpecialityCheckClick = function (specialities) {
        var index_select = $scope.selection_specialities.indexOf(specialities._id)
        if(index_select > -1){
            $scope.selection_specialities.splice(index_select, 1);
        }else {
            $scope.selection_specialities.push(specialities._id);
        }
        console.log($scope.selection_specialities)
    }
    
    $scope.AddDoctor = function (evt,doctor) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        doctor.password = md5.createHash(doctor.password);
        $scope.doctor.birthday = new Date(datetimepicker.val());
        doctor.doctor_profile.specialities = $scope.selection_specialities;
        if (doctor.priority && doctor.priority > 1){
            doctor.priority = (new Date()).getTime();
        }

        UserService.Create(doctor,2,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi khi thêm bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            var doctorInfo =  result.data.one_health_msg;
            if (!doctorInfo || !doctorInfo._id){
                return;
            }
            // Upload Avatar
            if ($scope.imgAvatar != ''){
                imageService.Create($scope.imgAvatar,1,doctorInfo._id,function (err,result) {
                    if(err || !result.data || !result.data.result || result.data.result == "false"){
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi upload avatar.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                        if(err){
                            console.log(err);
                        }
                        return;
                    }

                    for(var i =0; i < $scope.images_diploma.length;i++){
                        console.log("diploma %s", i + 1);
                        $timeout(imageService.Create($scope.images_diploma[i].url,3,doctorInfo._id,function (err,result) {
                            if(err){
                                console.log(err);
                                return
                            }
                        }), 500);

                    }

                    $location.path("/doctor-list");
                })
            }else {
                for(var i =0; i < $scope.images_diploma.length;i++){
                    console.log("diploma %s", i + 1);
                    $timeout(imageService.Create($scope.images_diploma[i].url,3,doctorInfo._id,function (err,result) {
                        if(err){
                            console.log(err);
                            return
                        }
                    }), 500);

                }

                $location.path("/doctor-list");
            }

        })
    }
    
    function assignEvent() {
        $('.province').select2({data:null}).on('change', function() {
            var province = $(this).select2('data');
            if(province.length==0)
                return 
            $scope.doctor.province = {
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
                $scope.doctor.district = {
                    code : "",
                    en_name : district[0].text,
                    vi_name : district[0].text,
                    district_id : district[0].id
                }
            } else {
                $scope.doctor.district = {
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
                $scope.doctor.ward = {
                    code : "",
                    en_name : ward[0].text,
                    vi_name : ward[0].text,
                    ward_id : ward[0].id
                }
            } else {
                $scope.doctor.ward = {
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