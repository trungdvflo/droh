var SEARCH_PROFILE = "/profiles"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD = "/wards";
var DELETE_PROFILE = "/profiles/:id";
var UPDATE_PROFILE = "/profiles/:id";
angular.module("myApp").controller("PaymentController", function ($scope, $http,$filter, $location, $routeParams, $timeout, $cookies, $mdDialog, commonService) {
    $scope.init = function(){
        $scope.provinces = []
        $scope.phone = "0904531347";
        
    }

    $scope.searchPhone = function(phone){
        $http({
            url : SEARCH_PROFILE,
            method : 'GET',
            params : {
                phone : phone
            }
        }).then(function(success){
            var data = commonService.Success(success);
            if(data)
                if (data.profiles && data.profiles.length > 0)
                    return $scope.profiles = data.profiles;
                        
            commonService.ShowALert("Không có dữ liệu");

        })
    }

    $scope.showDetailInv = function(id){
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/payment/popup_detail_invoice.html',
            locals : {
                inv_id : id
            },
            controller: function(scope,locals){
                scope.close = function(){
                    $mdDialog.hide();
                }
            }
        })
    }

    $scope.ProfileSelected = function(profile){
        $scope.showEditProfile = true;
    }  
    
    $scope.EditProfile = function(profile){
        var mdModal  = $mdDialog.show({
            templateUrl: 'client/views/payment/popup_profile.html',
            locals : {
                phone : $scope.phone,
                profile : profile
            },
            controller: function(scope,locals){
                
                scope.profile = locals.profile;
                scope.phone = locals.phone;
                scope.close = function(){
                    $mdDialog.hide();
                }

                scope.init = function (){
                    scope.msgDanger = scope.msgSuccess = ""
                    scope.rdSex = scope.rdHisSex = 'male'
                    var profile = scope.profile;
                    scope.selectedProvince = profile.location.province;
                    scope.selectedDistrict = profile.location.district;
                    scope.selectedWard = profile.location.ward;
                    scope.profileName = profile.last_name.trim() + ' ' + scope.profile.first_name;
                    scope.inputAddress = profile.location.address;
                    scope.profileBirthday = profile.birthday;
                    scope.rdSex = profile.sex;
                    scope.profileBirthday = $filter('date')(profile.birthday, 'MM/dd/yyyy')
                    scope.his_profile = profile.his_profile;
                    scope.his_profile.birthday = moment(scope.his_profile.birthday).format('MM/DD/YYYY');
                    scope.rdHisSex = scope.his_profile.sex;
                }

                scope.save = function(){
                    var profileUpdate = {
                        name : scope.profileName,
                        sex : scope.rdSex,
                        birthday : new Date(scope.profileBirthday),
                        location : {
                            address : scope.inputAddress,
                            province : scope.selectedProvince,
                            district : scope.selectedDistrict,
                            ward : scope.selectedWard
                        } 
                    }

                    if (scope.his_profile){
                        profileUpdate.his_profile = scope.his_profile; 
                        profileUpdate.his_profile.birthday = moment(profileUpdate.his_profile.birthday).format('YYYY/MM/DD HH:mm');
                        profileUpdate.his_profile.sex = scope.rdHisSex;
                    }

                    // Save 
                    $http({
                        url : UPDATE_PROFILE.replace(":id",scope.profile._id),
                        method : 'PUT',
                        data : {
                            one_health_msg : profileUpdate
                        },
                        json : true
                    }).then(success =>{
                        var data = commonService.Success(success);
                        if(data){
                           return scope.msgSuccess = "Lưu thành công"            
                        }
                            
                        scope.msgDanger = "Có lỗi lưu dữ liệu"
                        
                            
                    })
                    alert(JSON.stringify(profileUpdate));
                }

                scope.searchProvince = function(text){
                    //alert(text);
                    var params = {
                        search: text
                    }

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

                scope.SearchDistrict = function(text){
                    //alert(text);
                    var params = {
                        search: text
                    }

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

                scope.SearchWard = function(text){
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
            }
        }).finally(function(){
            $scope.searchPhone($scope.phone);
        })
    }

    $scope.DeleteProfile = function(profile){
        var confirm = $mdDialog.confirm()
        .title(`Xác nhận`)
        .textContent(`Bạn có chắc mún xóa profile ${profile.last_name} ${profile.first_name} ?`)
        .targetEvent(event)
        .ok('Yes')
        .cancel('No');

        $mdDialog.show(confirm).then(function() {
            $http({
                url : DELETE_PROFILE.replace(":id",profile._id),
                method : 'DELETE'
            }).then(function(success){
                data = commonService.Success(success);
                if (data){
                    var profiles = $scope.profiles;
                    $scope.profiles.splice(profiles.indexOf(profile),1);
                }
            })
        }, function() {
            // No thing
        });
    }
  
})
