/**
 * Created by Admin on 5/17/2017.
 * Update on 20/07/2019
 */
angular.module("myApp").controller("ShipperAddController",function (
        $scope,
        md5,
        $location,
        UserService,
        imageService,
        GroupUserService,
        DistrictService,
        ProvinceService, 
        $mdDialog,
        TakebloodService
    ) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.staff = {
        status: 1, 
        shipper_info:{
            vehicle:{ }, 
            start_time: "07:00", 
            end_time: "17:00",
            vehicle_name:"",
            license_plate:""
        },
        sex: 1,
        birthday:""
    };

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
    $scope.wr.selectedDate = [
        { alias: "MONDAY", title: "Thứ 2"},
        { alias: "TUESDAY", title: "Thứ 3"},
        { alias: "WENESDAY", title: "Thứ 4"},
        { alias: "THURSDAY", title: "Thứ 5"},
        { alias: "FRIDAY", title: "Thứ 6"},
        { alias: "SATURDAY", title: "Thứ 7"},
        { alias: "SUNDAY", title: "Chủ nhật"},
    ];
    $scope.wr.dateOfWeek = [
        { alias: "MONDAY", title: "Thứ 2"},
        { alias: "TUESDAY", title: "Thứ 3"},
        { alias: "WENESDAY", title: "Thứ 4"},
        { alias: "THURSDAY", title: "Thứ 5"},
        { alias: "FRIDAY", title: "Thứ 6"},
        { alias: "SATURDAY", title: "Thứ 7"},
        { alias: "SUNDAY", title: "Chủ nhật"},
    ];

    function getProvince() {
        ProvinceService.assignProvinceDistrictWardToControl('.province')//, null, null, ward_id, null)
    }
        
    GroupUserService.SearchOption({ type : 4},function (err,result) {
        if(err || !result.data || !result.data.result || result.data.result == "false"){
            $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Thêm shipper xảy ra lỗi.')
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

        for (var i = 0; i < $scope.list_vehicle.length; i++) {
            var vehicle = $scope.list_vehicle[i];
            if(vehicle.default){
                $scope.staff.shipper_info.vehicle = vehicle;
            }
        }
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

        for (var i = 0; i < $scope.list_team.length; i++) {
            var team = $scope.list_team[i];
            if(team.default){
                $scope.staff.shipper_info.team = team;
            }
        }
    });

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
    });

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

        if(!$scope.staff.sex){
            return $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Vui lòng chọn giới tính.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        }

        if(!$scope.staff.birthday){
            return $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Vui lòng xem lại thông tin ngày sinh.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        }

        if(!$scope.staff.province || !$scope.staff.district || !$scope.staff.ward){
            return $mdDialog.show ($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Vui lòng xem lại thông tin địa chỉ.')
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
        
        UserService.Create($scope.staff, "SHIPPER",function (err, result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                var msg = "Thêm shipper có lỗi";
                if(result.data.error){
                    msg = result.data.error.message;
                }
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent(msg)
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.id = result.data.one_health_msg._id
            //-------------- Upload image ---------------
            if ($scope.imgAvatar != ''){
                imageService.Create($scope.imgAvatar, 1, $scope.id,function (err,result) {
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

                    $location.path("/shipper-list");
                })
            }else{
                $location.path("/shipper-list");
            }
            //-----------------------------------------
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

    //------------------------- Google Map V3 -------------------
    var geocoder = new google.maps.Geocoder;
    var startMap = "startMap";
    var endMap   = "endMap";
    $scope.staff.shipper_info.start_location = {
        address: '32/2, Thống nhất, Gò vấp, Hồ Chí Minh.',
        lat: '10.832960',
        lng: '106.664639',
        accuracy:0
    }

    $scope.staff.shipper_info.end_location = {
        address: '32/2, Thống nhất, Gò vấp, Hồ Chí Minh.',
        lat: '10.832960',
        lng: '106.664639',
        accuracy:0
    }
       
    
    initMap(startMap, $scope.staff.shipper_info.start_location);
    initMap(endMap, $scope.staff.shipper_info.end_location, "END");


   function initMap(element, location, type = "START") {
        console.log(location);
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
        var address      = $scope.staff.shipper_info.start_location.address;
        var InfoWindow   = new google.maps.InfoWindow();
        var Latlngbounds = new google.maps.LatLngBounds();

        if(type == "END"){
            address = $scope.staff.shipper_info.end_location.address;
        }

        geocoder.geocode({'address': address}, function(results, status) {
          if (status === 'OK') {
            resultsMap.setCenter(results[0].geometry.location);
            var marker = new google.maps.Marker({
              map: resultsMap,
              position: results[0].geometry.location
            });

            if(type == "START"){
                $scope.staff.shipper_info.start_location = {
                    address: address,
                    lat: results[0].geometry.location.lat(),
                    lng: results[0].geometry.location.lng(),
                    accuracy:0
                }
            }

            if(type == "END"){
                $scope.staff.shipper_info.end_location = {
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

    // function initMap (element, location, type = "START"){
   //      var InfoWindow = new google.maps.InfoWindow();
   //      var Latlngbounds = new google.maps.LatLngBounds();
   //      var Marker = {
   //          //"title": 'Bệnh viện Hồng Đức',
   //          "lat": location.lat,
   //          "lng": location.lng,
   //          "description": location.address
   //      }

   //      //Setting the Map options.
   //      var MapOptions = {
   //          zoom: 1,
   //          center: new google.maps.LatLng(Marker.lat, Marker.lng),
   //          mapTypeId: google.maps.MapTypeId.ROADMAP
   //      };

   //      //Initializing the InfoWindow, Map and LatLngBounds objects.
   //      var Map = new google.maps.Map(document.getElementById(element), MapOptions);

   //      //Looping through the Array and adding Marker.
   //      var data = Marker;
   //      var myLatlng = new google.maps.LatLng(data.lat, data.lng);

   //      //Initializing the Marker object.
   //      var marker = new google.maps.Marker({
   //          position: myLatlng,
   //          map: Map,
   //          //title: data.title,
   //          animation:"DROP",
   //          draggable: true,
   //      });

   //      //Adding InfoWindow to the Marker.
   //      (function (marker, data) {
   //          google.maps.event.addListener(marker, "click", function (e) {
   //              InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
   //              InfoWindow.open(Map, marker);
   //          });

   //          google.maps.event.addListener(marker, "dragend", function (e) {
   //              console.log(marker);
   //              console.log(e.latLng.lat());
   //              console.log(e.latLng.lng());

   //               geocoder.geocode({'location':e.latLng}, function(results, status) {
   //                  if (status === google.maps.GeocoderStatus.OK) {
   //                    if (results[1]) {
   //                      console.log(results[1]);
   //                      InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + results[1].formatted_address + "</div>");
   //                      InfoWindow.open($scope.Map, marker);

   //                      //Update location
   //                      if(type == "START"){
   //                          $scope.staff.shipper_info.start_location = {
   //                              address: results[1].formatted_address,
   //                              lat: e.latLng.lat(),
   //                              lng: e.latLng.lng(),
   //                              accuracy:0
   //                          }
   //                      }

   //                      if(type == "END"){
   //                          $scope.staff.shipper_info.end_location = {
   //                              address: results[1].formatted_address,
   //                              lat: e.latLng.lat(),
   //                              lng: e.latLng.lng(),
   //                              accuracy:0
   //                          }
   //                      }
   //                      console.log($scope.staff.shipper_info);
   //                    }
   //                  }
   //                });
                
   //          });
   //      })(marker, data);

   //      InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
   //      InfoWindow.open(Map, marker);

   //      //Plotting the Marker on the Map.
   //      Latlngbounds.extend(marker.position);

   //      //Adjusting the Map for best display.
   //      Map.setCenter(Latlngbounds.getCenter());
   //      Map.fitBounds(Latlngbounds);
   //      Map.setZoom(1)
   //  }
})










