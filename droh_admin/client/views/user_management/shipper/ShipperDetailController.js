/**
 * Created by Admin on 5/15/2017.
 */
angular.module("myApp").controller("ShipperDetailController",function ($scope,$http,$location,$routeParams,UserService,TakebloodService,$mdDialog) {
    $scope.id = $routeParams.id;
    var myModal = $("#myModal");
    var modalTitle = myModal.find('.modal-title');
    var modalBody = myModal.find('.modal-body');
    $scope.vm ={};
    $scope.vm.selectedOption = '';
    $scope.vm.searchText = '';
    $scope.vm.selectedSkill = [];
    $scope.vm.listSkill = [];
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
                .textContent('Không tìm thấy thông tin nhân viên')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
            console.log(result);
            return;
        }

        $scope.staff = result.data.one_health_msg[0];

        //Maps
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

    //------------------------- Google Map V3 -------------------
    var geocoder = new google.maps.Geocoder;
   function initMap (element, location, type = "START"){
        var InfoWindow = new google.maps.InfoWindow();
        var Latlngbounds = new google.maps.LatLngBounds();
        var Marker = {
            //"title": 'Bệnh viện Hồng Đức',
            "lat": location.lat,
            "lng": location.lng,
            "description": location.address
        }

        //Setting the Map options.
        var MapOptions = {
            center: new google.maps.LatLng(Marker.lat, Marker.lng),
            zoom: 9,
            mapTypeId: google.maps.MapTypeId.ROADMAP
        };

        //Initializing the InfoWindow, Map and LatLngBounds objects.
        var Map = new google.maps.Map(document.getElementById(element), MapOptions);

        //Looping through the Array and adding Marker.
        var data = Marker;
        var myLatlng = new google.maps.LatLng(data.lat, data.lng);

        //Initializing the Marker object.
        var marker = new google.maps.Marker({
            position: myLatlng,
            map: Map,
            //title: data.title,
        });

        InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
        InfoWindow.open(Map, marker);

        //Plotting the Marker on the Map.
        Latlngbounds.extend(marker.position);

        //Adjusting the Map for best display.
        Map.setCenter(Latlngbounds.getCenter());
        Map.fitBounds(Latlngbounds);
        Map.setZoom(1)
    }
    //------------------------- -------------------
})