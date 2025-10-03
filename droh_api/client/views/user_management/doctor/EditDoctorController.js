/**
 * Created by Admin on 5/26/2017.
 */
/**
 * Created by Admin on 5/25/2017.
 */
angular.module("myApp").controller("EditDoctorController",function ($scope,$http,$filter,$location,$routeParams,md5,UserService,$mdDialog,$timeout,$cookies,$timeout,SpecialityService,imageService) {
    $scope.imgAvatar = '';
    $scope.myImage='';
    $scope.myCroppedImage='';
    $scope.years = [];
    $scope.specialities = [];
    $scope.images_diploma = [];
    $scope.selection_specialities = [];
    $scope.isModifyPassword =  false;


    $scope.id = $routeParams.id;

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

        var optionQuery = "showPassword=true"
        UserService.FindUserByID($scope.id,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu bác sĩ.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg[0]){
                $scope.doctor = result.data.one_health_msg[0];
                if ($scope.doctor.doctor_profile && $scope.doctor.doctor_profile.diploma_img && $scope.doctor.doctor_profile.diploma_img.length > 0){
                    for (var i = 0;i < $scope.doctor.doctor_profile.diploma_img.length;i++){
                        var imgUrL =   {
                            id :  $scope.doctor.doctor_profile.diploma_img[i]._id,
                            url : $scope.doctor.doctor_profile.diploma_img[i].url,
                            deletable : true
                        }

                        $scope.images_diploma.push(imgUrL);

                    }
                }

                if ($scope.doctor.doctor_profile && $scope.doctor.doctor_profile.specialities && $scope.doctor.doctor_profile.specialities.length > 0){
                    for (var i = 0;i < $scope.doctor.doctor_profile.specialities.length;i++){
                        $scope.selection_specialities.push($scope.doctor.doctor_profile.specialities[i]._id)
                    }
                }

                if ($scope.doctor.birthday){
                    $scope.doctor.birthday =  $filter('date')($scope.doctor.birthday, "MM/dd/yyyy");
                }

                if( $scope.doctor.avatar && $scope.doctor.avatar.url){
                    $scope.doctor.avatar.url = $scope.doctor.avatar.url + "?"+(new Date).getTime();
                }
            }

        },optionQuery)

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


    $scope.AddImage = function (event) {
        $timeout(function() {
           angular.element('#imgDiploma').trigger('click');
        }, 50);
    }

    var imgDiplomaChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewDiploma = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.images_diploma.push(imgBase64)
                        console.log($scope.images_diploma);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgDiploma')).on('change',imgDiplomaChange);

    $scope.SpecialityCheckClick = function (specialities) {
        var index_select = $scope.selection_specialities.indexOf(specialities._id)
        if(index_select > -1){
            $scope.selection_specialities.splice(index_select, 1);
        }else {
            $scope.selection_specialities.push(specialities._id);
        }
        console.log($scope.selection_specialities)
    }

    $scope.ModifiyPassword = function () {
        $scope.isModifyPassword = true;
    }

    $scope.EditDcotor = function (evt,doctor) {
        evt.preventDefault();
        var datetimepicker = $("#datebirthday");
        $scope.doctor.birthday = new Date(datetimepicker.val());
        doctor.doctor_profile.specialities = $scope.selection_specialities;
        if( $scope.isModifyPassword){
            doctor.password = md5.createHash(doctor.password);
        }

        if ( doctor.avatar && doctor.avatar._id){
            doctor.avatar.id = doctor.avatar._id;
        }
        var chkDoctorPriority = $('#chkDoctorPriority');
        if(chkDoctorPriority.prop('checked')){
            doctor.priority = (new Date()).getTime();
        }else {
            doctor.priority = 1;
        }




        if (doctor.doctor_profile.diploma_img ){
            console.log("original diploma img : %s",doctor.doctor_profile.diploma_img.length)
            console.log("original add img : %s",$scope.images_diploma.length)
            var img_diploma = []
            if ($scope.images_diploma.length == 0){
                doctor.doctor_profile.diploma_img = img_diploma;
            }else{
                for ( var i =0; i < doctor.doctor_profile.diploma_img.length;i++){
                    for (var j =0;j < $scope.images_diploma.length;j++){
                        if (doctor.doctor_profile.diploma_img[i]._id  == $scope.images_diploma[j].id){
                            console.log(doctor.doctor_profile.diploma_img[i]._id )
                            img_diploma.push(doctor.doctor_profile.diploma_img[i]._id);
                            $scope.images_diploma.splice(j,1);
                            break;
                        }
                    }
                }
                doctor.doctor_profile.diploma_img = img_diploma;
            }
            console.log(img_diploma);
            console.log("diploma img : %s",doctor.doctor_profile.diploma_img.length)
            console.log("diploma img  add : %s", $scope.images_diploma.length)

        }


        UserService.UpdateByID($scope.id,doctor,function (err,result) {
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
})