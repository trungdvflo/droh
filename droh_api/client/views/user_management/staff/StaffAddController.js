/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").controller("StaffAddController",function ($scope,$filter,$http,md5,$location,$routeParams,UserService,imageService,GroupUserService,$mdDialog) {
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
})