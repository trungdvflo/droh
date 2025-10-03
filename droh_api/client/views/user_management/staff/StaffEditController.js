/**
 * Created by Admin on 5/16/2017.
 */
angular.module("myApp").controller("StaffEditController",function ($scope,$filter,$http,md5,$location,$routeParams,UserService,imageService,GroupUserService,$mdDialog) {
    $scope.id = $routeParams.id;
    var myModal = $("#myModal");
    var modalTitle = myModal.find('.modal-title');
    var modalBody = myModal.find('.modal-body');
    $scope.isModifyPassword = false;

    var Load = function () {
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
                "avatar",
                "status",
                "group"
            ]

            $scope.staff = GetStaffForEdit($scope.staffDetail,feilds)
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
            staff.avatar = undefined;
            staff.birthday = new Date(datetimepicker.val());
            if ($scope.staff.status != 2){
                $scope.staff.status = 3
            }
            console.log( $scope.staff.status)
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

                $location.path("/staff-list");
            })

            var uploadAvatar = $("#uploadAvatar");
            console.log(uploadAvatar);
            console.log(uploadAvatar.prop('files'));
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
        }catch (ex){
            console.log(ex);
        }
    }

})