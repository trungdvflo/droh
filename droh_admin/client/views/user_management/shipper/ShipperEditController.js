/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("ShipperEditController",function (
        $scope,
        $filter,
        md5,
        $location,
        $routeParams,
        UserService,
        imageService,
        GroupUserService,
        ProvinceService,
        DistrictService,
        TakebloodService,
        $mdDialog
    ) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    
    $scope.id = $routeParams.id;
    var myModal = $("#myModal");
    $scope.isModifyPassword = false;
    $scope.staff = {}
    $scope.shipper_title = [
      {
        alias: "DOCTOR",
        title: "Bác sĩ"
      },
      {
        alias: "NURSE",
        title:"Điều dưỡng"
      },
      {
        alias:"TEST_TECHNICIAN",
        title:"KTV xét nghiệm"
      },
      {
        alias: "MEDICO",
        title:"Y sĩ"
      },
      {
        alias: "STAFF",
        title:"Nhân viên y tế"
      }
    ];

    $scope.vm ={};
    $scope.vm.selectedOption = '';
    $scope.vm.searchText = '';
    $scope.vm.selectedSkill = [];
    $scope.vm.listSkill = [];

    $scope.wr = {};
    $scope.wr.selectedOption = '';
    $scope.wr.searchText = '';
    $scope.wr.selectedDate = [];
    $scope.wr.dateOfWeek = [
        { alias: "MONDAY", title: "Thứ 2"},
        { alias: "TUESDAY", title: "Thứ 3"},
        { alias: "WENESDAY", title: "Thứ 4"},
        { alias: "THURSDAY", title: "Thứ 5"},
        { alias: "FRIDAY", title: "Thứ 6"},
        { alias: "SATURDAY", title: "Thứ 7"},
        { alias: "SUNDAY", title: "Chủ nhật"},
    ];
    
    //----------- Change Image --------------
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
    //----------- End change image --------
    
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

        TakebloodService.GetListVehicle(function (err, result){
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Không tìm thấy danh sách phương tiện.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }
            $scope.list_vehicle = result.data.one_health_msg;
        });

        TakebloodService.GetListTeam({status: "ACTIVE"}, function (err, result){
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Không tìm thấy danh sách nhóm nhân viên lấy máu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }
            $scope.list_team = result.data.one_health_msg;
        });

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

            $scope.staff = $scope.staffDetail;
            $scope.staff.username = parseInt($scope.staff.username);
            getProvince()
            
            if ($scope.staff.birthday){
                $scope.staff.birthday =  $filter('date')($scope.staff.birthday, "dd/MM/yyyy");
            }

            if( $scope.staff.avatar && $scope.staff.avatar.url){
                $scope.staff.avatar.url = $scope.staff.avatar.url + "?"+(new Date).getTime();
                //$scope.imgAvatar = $scope.staff.avatar.url;
            }

            //Start-End location shipper
            var startMap = "startMap";
            var endMap   = "endMap";
               
            if($scope.staff.shipper_info.operationShift){
                initMap(startMap, $scope.staff.shipper_info.operationShift.startLocation);
                initMap(endMap, $scope.staff.shipper_info.operationShift.endLocation, "END");
            }

            TakebloodService.GetListSkill({}, function (err, result){
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Không tìm thấy danh sách quận/huyện.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }
                $scope.vm.listSkill = result.data.one_health_msg;

                for (var i = 0; i < $scope.staff.shipper_info.skills.length; i++) {
                    let skill = $scope.staff.shipper_info.skills[i];
                        skill = $scope.vm.listSkill.filter(function(a){ return a.tag == skill })[0];
                    if(skill){
                        $scope.vm.selectedSkill.push(skill);
                    }
                }
            });

            //Date of week
            for (var i = 0; i < $scope.staff.shipper_info.date_of_week.length; i++) {
                let dateOfWeek = $scope.staff.shipper_info.date_of_week[i];
                    dateOfWeek = $scope.wr.dateOfWeek.filter(function(a){ return a.alias == dateOfWeek })[0];
                if(dateOfWeek){
                    $scope.wr.selectedDate.push(dateOfWeek);
                }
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

            if(!$scope.staff.shipper_info.title || $scope.staff.shipper_info.title == ""){
                return $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Chức danh cho nhân viên lấy máu là bắt buộc.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            }

            if(!$scope.vm.selectedSkill || $scope.vm.selectedSkill.length == 0){
                return $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Vui lòng chọn khu vực làm việc.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            }


            $scope.staff.shipper_info.skills = [];
            for (var i = 0; i < $scope.vm.selectedSkill.length; i++) {
                $scope.staff.shipper_info.skills.push($scope.vm.selectedSkill[i].tag);
            }

            $scope.staff.shipper_info.date_of_week = [];
            for (var i = 0; i < $scope.wr.selectedDate.length; i++) {
                $scope.staff.shipper_info.date_of_week.push($scope.wr.selectedDate[i].alias);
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
                        $location.path("/shipper-list")
                    })
                }else {
                    $location.path("/shipper-list")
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

    $scope.RegLocus = function (evt) {
        try{
            evt.preventDefault();
            UserService.RegLocusShipper( $scope.id,function (err,result) {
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
                
                $location.path("/shipper-list");
            })
            
        }catch (ex){
            console.log(ex);
        }
    }

    //------------------------- Google Map V3 -------------------
    var geocoder = new google.maps.Geocoder;
    // function initMap (element, location, type = "START"){
    //     var InfoWindow = new google.maps.InfoWindow();
    //     var Latlngbounds = new google.maps.LatLngBounds();
    //     var Marker = {
    //         //"title": 'Bệnh viện Hồng Đức',
    //         "lat": location.lat,
    //         "lng": location.lng,
    //         "description": location.address
    //     }

    //     //Setting the Map options.
    //     var MapOptions = {
    //         center: new google.maps.LatLng(Marker.lat, Marker.lng),
    //         zoom: 9,
    //         mapTypeId: google.maps.MapTypeId.ROADMAP
    //     };

    //     //Initializing the InfoWindow, Map and LatLngBounds objects.
    //     var Map = new google.maps.Map(document.getElementById(element), MapOptions);

    //     //Looping through the Array and adding Marker.
    //     var data = Marker;
    //     var myLatlng = new google.maps.LatLng(data.lat, data.lng);

    //     //Initializing the Marker object.
    //     var marker = new google.maps.Marker({
    //         position: myLatlng,
    //         map: Map,
    //         //title: data.title,
    //         animation:"DROP",
    //         draggable: true,
    //     });

    //     //Adding InfoWindow to the Marker.
    //     (function (marker, data) {
    //         google.maps.event.addListener(marker, "click", function (e) {
    //             InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
    //             InfoWindow.open(Map, marker);
    //         });

    //         google.maps.event.addListener(marker, "dragend", function (e) {
    //             console.log(marker);
    //             console.log(e.latLng.lat());
    //             console.log(e.latLng.lng());

    //              geocoder.geocode({'location':e.latLng}, function(results, status) {
    //                 if (status === google.maps.GeocoderStatus.OK) {
    //                   if (results[1]) {
    //                     console.log(results[1]);
    //                     InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + results[1].formatted_address + "</div>");
    //                     InfoWindow.open($scope.Map, marker);

    //                     //Update location
    //                     if(type == "START"){
    //                         $scope.staff.shipper_info.operationShift.startLocation = {
    //                             address: results[1].formatted_address,
    //                             lat: e.latLng.lat(),
    //                             lng: e.latLng.lng(),
    //                             accuracy:0
    //                         }
    //                     }

    //                     if(type == "END"){
    //                         $scope.staff.shipper_info.operationShift.endLocation = {
    //                             address: results[1].formatted_address,
    //                             lat: e.latLng.lat(),
    //                             lng: e.latLng.lng(),
    //                             accuracy:0
    //                         }
    //                     }
    //                     console.log($scope.staff.shipper_info);
    //                   }
    //                 }
    //               });
                
    //         });
    //     })(marker, data);

    //     InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
    //     InfoWindow.open(Map, marker);

    //     //Plotting the Marker on the Map.
    //     Latlngbounds.extend(marker.position);

    //     //Adjusting the Map for best display.
    //     Map.setCenter(Latlngbounds.getCenter());
    //     Map.fitBounds(Latlngbounds);
    //     Map.setZoom(1)
    // }

    function initMap(element, location, type = "START") {
        var map = new google.maps.Map(document.getElementById(element), {
          zoom: 15,
          center: {lat: parseFloat(location.lat), lng: parseFloat(location.lng)}
        });
        var geocoder = new google.maps.Geocoder();

        document.getElementById(type).addEventListener('click', function() {
          geocodeAddress(geocoder, map, type);
        });
        geocodeAddress(geocoder, map, type);
    }

    function geocodeAddress(geocoder, resultsMap, type) {
        var address      = $scope.staff.shipper_info.operationShift.startLocation.address;
        var InfoWindow   = new google.maps.InfoWindow();
        var Latlngbounds = new google.maps.LatLngBounds();

        if(type == "END"){
            address = $scope.staff.shipper_info.operationShift.endLocation.address;
        }

        geocoder.geocode({'address': address}, function(results, status) {
          if (status === 'OK') {
            resultsMap.setCenter(results[0].geometry.location);
            var marker = new google.maps.Marker({
              map: resultsMap,
              position: results[0].geometry.location
            });

            if(type == "START"){
                $scope.staff.shipper_info.operationShift.startLocation = {
                    address: address,
                    lat: results[0].geometry.location.lat(),
                    lng: results[0].geometry.location.lng(),
                    accuracy:0
                }
            }

            if(type == "END"){
                $scope.staff.shipper_info.operationShift.endLocation = {
                    address: address,
                    lat: results[0].geometry.location.lat(),
                    lng: results[0].geometry.location.lng(),
                    accuracy:0
                }
            }

            InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + results[0].formatted_address + "</div>");
            InfoWindow.open(resultsMap, marker);
          } else {
            alert('Geocode was not successful for the following reason: ' + status);
          }
        });
    }
    //------------------------------------------
    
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