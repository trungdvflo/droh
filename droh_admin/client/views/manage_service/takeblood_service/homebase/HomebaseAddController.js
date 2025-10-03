angular.module("myApp").controller("HomebaseAddController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.format_date = "DD/MM/YYYY";
    var HOMEBASE_CREATE = "/takeblood/homebase";
    var LIST_TEAM = "/takeblood/team";
    $scope.homebase = {};
    
    $scope.init = function(){
        //Start-End location  
        $scope.homebase = {
            address: '32/2, Thống nhất, Gò vấp, Hồ Chí Minh.',
            lat: '10.832960',
            lng: '106.664639'
        }  
        $scope.GetListTeam();
        initMap("locationMap", $scope.homebase);
        $scope.homebase.status = "ENABLE";
    }

    $scope.listStatus = [{
            value: "Hoạt động",
            key: 'ENABLE'
        },
        {
            value: "Ẩn",
            key: 'DISABLE'
        },
        {
            value: "Xoá",
            key: 'DELETE'
        }
    ];

    $scope.GetListTeam = function(params){
        $http({
            url : LIST_TEAM,
            method : 'GET',
            params : {}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)
            //Result
            $scope.list_team = data;
            for (var i = 0; i < $scope.list_team.length; i++) {
                if($scope.list_team[i].default){
                    $scope.homebase.team = $scope.list_team[i]._id;
                }
            }
        })
    }

    $scope.Add = function(evt){
        evt.preventDefault();
        $http({
            url : HOMEBASE_CREATE,
            method : 'POST',
            data : $scope.homebase
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message);
            $location.path("/homebase");
            
        })
    }

    //------------------------- Google Map V3 -------------------
    var geocoder = new google.maps.Geocoder;
    function initMap (element, location){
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
            animation:"DROP",
            draggable: true,
        });

        //Adding InfoWindow to the Marker.
        (function (marker, data) {
            google.maps.event.addListener(marker, "click", function (e) {
                InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
                InfoWindow.open(Map, marker);
            });

            google.maps.event.addListener(marker, "dragend", function (e) {
                console.log(marker);
                console.log(e.latLng.lat());
                console.log(e.latLng.lng());

                 geocoder.geocode({'location':e.latLng}, function(results, status) {
                    if (status === google.maps.GeocoderStatus.OK) {
                      if (results[1]) {
                        console.log(results[1]);
                        InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + results[1].formatted_address + "</div>");
                        InfoWindow.open($scope.Map, marker);

                        //Update location
                        $scope.homebase.address = results[1].formatted_address;
                        $scope.homebase.lat = e.latLng.lat();
                        $scope.homebase.lng = e.latLng.lng();
                      }
                    }
                  });
                
            });
        })(marker, data);

        InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
        InfoWindow.open(Map, marker);

        //Plotting the Marker on the Map.
        Latlngbounds.extend(marker.position);

        //Adjusting the Map for best display.
        Map.setCenter(Latlngbounds.getCenter());
        Map.fitBounds(Latlngbounds);
        Map.setZoom(1)
    }
    //------------------------------------------
})
