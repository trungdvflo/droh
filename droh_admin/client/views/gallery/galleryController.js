angular.module("myApp").controller("galleryController",
    function ($scope, commonService, $mdDialog, imageService, galleryService) {
        var root = 'gallery'
        $scope.images = []
        $scope.rootFolder = '../../images/'
        $scope.currentFolder = root
        $scope.routes = []
        $scope.imgUrl = imageService.getImageUrl()
        $scope.selected = []
        $scope.folder_name = ''
        $scope.liveshow = {
            currentImage: null,
            currentImageIndex: null,
            shownext: true,
            showprevious: true
        }
        
        $scope.parentFolder = ''
        $scope.$watch('currentFolder', function(newValue, oldValue) {
            $scope.parentFolder = newValue.indexOf('/')==-1 ? false : true
            $scope.routes = galleryService.getFolderLinks($scope.currentFolder)
        })
        
        $scope.$watch('liveshow.currentImageIndex', function(newValue, oldValue) {
            var $image = $('.img_cell.is-image').eq(newValue)
            $scope.liveshow.currentImage = $image.find('img').attr('src')
            $scope.liveshow.shownext = ( newValue == ($('.img_cell.is-image').length - 1) ) ? false : true
            $scope.liveshow.showprevious = ( newValue == 0 ) ? false : true
        })
        
        function Init() {
            getFolder($scope.currentFolder)
            $('.choose_img').bind('click', function() {
                $('.myfile').trigger('click')
            })
        }
        
        $scope.createFolder = function() {
            commonService.sendRequestWithPermission('gallery.createfolder', {name: $scope.folder_name, folder:$scope.currentFolder}, 'gallery/createfolder', 'POST', function (result) {
                $(".create-folder").modal('hide');
                getFolder($scope.currentFolder)
            })
        }
        
        $scope.chooseItem = function($event) {
            var $item = $($event.target).parent()
            var name = $item.attr('name')
            //if($item.find('.img_folder').length==1) 
            //    return
            if($item.is('.ischecked')) {
                $item.removeClass('ischecked')
                $scope.selected = $scope.selected.filter(function(obj){
                    return obj != name
                })
            } else {
                $item.addClass('ischecked')
                $scope.selected.push(name)
            }
        }
        
        $scope.chooseFolder = function($event) {
            var $image = $($event.target)
            var $item = $image.parent()
            var name = $item.attr('name')
            // Get folder
            if($item.find('.img_folder').length==1) 
                return getFolder($scope.currentFolder + '/' + name)
            // View image
            var index = $('.img_cell.is-image').index( $item )
            $scope.liveshow.currentImageIndex = index
            $scope.liveshow.currentImage = $image.find('img').attr('src')
            $(".image-origin-dialog").modal()
        }
        
        $scope.removeItems = function() {
            var confirm = $mdDialog.confirm()
                .title('Xác nhận')
                .textContent('Bạn có chắc rằng muốn xóa ?')
                .ariaLabel('Xác nhận')
                .ok('Đồng ý')
                .cancel('Không')
            $mdDialog.show(confirm).then(function() {
                commonService.sendRequestWithPermission('gallery.remove', {images : $scope.selected, folder: $scope.currentFolder}, 'gallery/remove', 'POST', function (result) {
                    if(result.data.one_health_msg.deleted) {
                        var arr = [];
                        for(var i=0; i<$scope.images.length; i++) {
                            if( $.inArray( $scope.images[i], $scope.selected ) == -1)
                                arr.push($scope.images[i])
                        }
                        $scope.images = arr
                        $scope.selected = []
                    }
                    $scope.selected = []
                })
            },function() {
                console.log("bạn đã hủy bỏ")
            })
        }
        
        $scope.doUpload = function() {
            var files = $('.myfile')[0].files
            var arr = []
            for (var i=0; i<files.length; i++) {
                commonService.imageToBase64(files[i], function(data) {
                    arr.push(data);
                    if(arr.length==files.length) {
                        commonService.sendRequestWithPermission(
                            'images.upload',
                            { one_health_msg :  { images: arr, folder: $scope.currentFolder  }  }, 
                            'gallery/upload', 'POST', function (result) {
                                var files = result.data.one_health_msg.files
                                if(files.length) {
                                    for (var i=0; i<files.length; i++) {
                                        $scope.images.push(files[i])
                                    }
                                    $('.myfile').val([])
                                    $('.btn-upload').attr('disabled', 'disabled')
                                }
                        })
                    }
                })
            }
        }
        
        $scope.gotoRoot = function(root) {
            getFolder(root)
        }
        
        // liveshow
        $scope.showPreviousImage = function() {
            $scope.liveshow.currentImageIndex = $scope.liveshow.currentImageIndex - 1
        }
        
        $scope.showNextImage = function(root) {
            $scope.liveshow.currentImageIndex = $scope.liveshow.currentImageIndex + 1
        }
        
        //==========================
        function getFolder(folder) {
            galleryService.getImageFolder(folder, function(obj){
                $scope.images = obj.images
                $scope.currentFolder = obj.folder
            })
        }
        
        Init()
})
