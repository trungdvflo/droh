/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("AdminAddController",function ($scope,$rootScope,$filter,$http,$location,$routeParams,$timeout,md5,$cookies,GroupUserService,UserService,imageService,$mdDialog, commonService) {
    $scope.imgAvatar = '';
    $scope.clickSubmit = false;
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.images_diploma = [];
    $scope.patient = {};
    $scope.group_users = [];

    $scope.id = $routeParams.id;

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
        // Some thing when init
        /*Load Group User*/
        
        var data = {
            one_health_msg : {
                search : { type : 1 }
            }
        }
        
        //var data = { type : 1 };
        
        //commonService.sendDataWithPermission('user_management.list', data, "users/get-group", 'POST', function(result){
            //$scope.group_users = result.one_health_msg;
        //    console.log('$scope.group_users===========', result);
        //});
        
        commonService.sendRequestWithPermission('user_management.list', data, "users/get-group", 'POST', function (result) {
            $scope.group_users = result.data.one_health_msg;
        });
        
        /*
        var options = {
            
        }
        GroupUserService.SearchOption({ type : 1},function (err,result) {
            console.log('err-------------', err, result );
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.group_users = result.data.one_health_msg;
            }
            
            //console.log($scope.group_users);
        },options)*/
    }

    Init();

    $scope.Add = function (evt,admin) {
        console.log($scope.userForm.$valid);
        $scope.clickSubmit = true;
        evt.preventDefault();
        if ($scope.userForm.$valid){
            if($scope.groupSelected && $scope.groupSelected != ""){
                admin.group = $scope.groupSelected;
            }

            admin.password = md5.createHash(admin.password);
            UserService.Create(admin,1,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi khi thêm người quản trị.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                var adminInfo =  result.data.one_health_msg;
                if (!adminInfo || !adminInfo._id){
                    return;
                }
                // Upload Avatar
                if ($scope.imgAvatar != ''){
                    imageService.Create($scope.imgAvatar,1,adminInfo._id,function (err,result) {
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

                        $location.path("/admin-list");
                    })
                }else {
                    $location.path("/admin-list");
                }

            })
        }
    }
})