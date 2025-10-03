/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").factory('imageService', function(commonService, ServerService,$window) {
    var Create = function (imgData,type,id,callback) {
        try{
            var data = {
                one_health_msg : {
                    image: {
                        data : imgData,
                        type : type,
                        user : {
                            id : id
                        }
                    }
                }
            }

            if (type == 2){ // question
                data.one_health_msg.image.question = {
                    id : id
                }
            }
            
            var url = '/images';
            commonService.sendDataWithPermission('images.add', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var CreateImgQuestion = function (imgData,id,callback) {
        try{
            try{
                var url = "/images/webAdmin/question"
                var data = {
                    one_health_msg : {
                        image: {
                            data : imgData,
                            question : {
                                id : id
                            }
                        }
                    }
                }
                commonService.sendDataWithPermission('images.add', data, url, 'POST', callback);
            }catch (ex){
                console.log(ex);
                callback(ex);
            }
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var CreateImgBannerHealthService = function (imgData,id,callback) {
        try{
            var url = "/images/healthService/"+id+"/banner"
            var data = {
                one_health_msg : {
                    data : imgData
                }
            }
            commonService.sendDataWithPermission('images.add', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var CreateImgHealthService= function (imgData,id,callback) {
        try{
            var url = "/images/healthService/"+id+"/img"
            var data = {
                one_health_msg : {
                    data : imgData
                }
            }
            commonService.sendDataWithPermission('images.add', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var CreateImgGift= function (imgData,id,callback) {
        try{
            var url = "/dice-game/gift/"+id+"/img"
            var data = {
                one_health_msg : {
                    data : imgData
                }
            }
            commonService.sendDataWithPermission('images.add', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }
    
    var openGallery = function() {
        var $gallery = $('.modal.imageGallery');
        if($gallery.length)
            $gallery.modal();
    }
    
    var getImageUrl = function() {
        var host = ServerService.IMG_GALERY;
        
        if (!host){
            if($window.location.hostname=='localhost')
                return $window.location.origin + '/images/'
            return $window.location.protocol+'//'+$window.location.hostname + '/images/';
        }
       
        return host
    }
    
    return {
        Create : Create,
        CreateImgQuestion : CreateImgQuestion,
        CreateImgBannerHealthService : CreateImgBannerHealthService,
        CreateImgHealthService : CreateImgHealthService,
        openGallery : openGallery,
        getImageUrl: getImageUrl,
        CreateImgGift
    }
})