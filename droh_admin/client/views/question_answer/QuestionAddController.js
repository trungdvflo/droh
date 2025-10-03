/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("QuestionAddController",function ($scope,$cookies,$http,$location,$routeParams,$timeout,UserService,imageService,SpecialityService,QuestionService,$mdDialog) {
    // Load default
    $scope.status = 1;
    $scope.submit = false;
    $scope.images = []
    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

    $scope.sessionUser = $cookies.get("user")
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

    var imgChange=function(evt) {
        console.log(evt.currentTarget.files[0])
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
                        $scope.images.push(imgBase64)
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };

    angular.element(document.querySelector('#imgQuestion')).on('change',imgChange);

    $scope.Init = function () {
        //Load Spectialities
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

            $scope.specialities = result.data.one_health_msg;

        })
    }

    $scope.ChangeSpeciality = function () {
        console.log($scope.speciality_select);
        if ($scope.speciality_select._id){
            UserService.FindDoctorBySpeciality($scope.speciality_select._id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu bác sĩ theo chuyên khoa.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.doctors = result.data.one_health_msg;
                console.log($scope.doctors)
            })
        }
    }

    $scope.AddImage = function (event) {
        event.preventDefault();
        $timeout(function() {
            angular.element('#imgQuestion').trigger('click');
        }, 50);
    }

    $scope.Add = function () {
        $scope.submit = true;
        console.log("Valid Form: "+ $scope.mainForm.$valid)
        if ($scope.mainForm.$valid){
            $scope.question.answer = $scope.answer;
            $scope.question.status = $scope.status;
            $scope.question.sender = $scope.sessionUser;
            if ($scope.status == 2){
                $scope.question.distributor = $scope.sessionUser;
                $scope.question.replier = $scope.doctor;
                if ($scope.speciality_select){
                    $scope.question.speciality = $scope.speciality_select._id
                }

            }else if($scope.status == 3){
                $scope.question.distributor = $scope.sessionUser;
                $scope.question.replier = $scope.sessionUser;
                if ($scope.speciality_select){
                    $scope.question.speciality = $scope.speciality_select._id
                }
            }

            console.log(JSON.stringify($scope.question));
            QuestionService.Create($scope.question,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu bác sĩ theo chuyên khoa.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                var newQuestion = result.data.one_health_msg;
                if (newQuestion._id){
                    for(var i =0; i < $scope.images.length;i++){
                        console.log("image question %s", i + 1);
                        $timeout(imageService.CreateImgQuestion($scope.images[i].url,newQuestion._id,function (err,result) {
                            if(err){
                                console.log(err);
                                return
                            }
                        }), 1000);
                    }
                }
                // Create Img
                $location.path("question-list")
            })
        }
    }
})
