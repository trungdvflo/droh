angular.module("myApp").directive('imagegallery', function ($rootScope, $timeout, imageService, galleryService) {
    return {
        restrict: 'E',
        require: '^ngModel',
        scope: {},
        templateUrl: '../views/teamplate/directives/gallery.html',
        controller: ['$scope', function($scope) {
            var root = 'gallery'
            $rootScope.gallery = {}
            $scope.images = []
            $scope.rootFolder = '../../images/'
            $scope.currentFolder = root
            $scope.selected = []
            $scope.baseUrl = ''
            $scope.imgUrl = imageService.getImageUrl()
            
            $scope.parentFolder = ''
            $scope.$watch('currentFolder', function(newValue, oldValue) {
                $scope.parentFolder = newValue.indexOf('/')==-1 ? false : true
            })
        
            var $gallery = $('.modal.imageGallery')
            
            function getFolder(folder) {
                galleryService.getImageFolder(folder, function(obj){
                    $scope.images = obj.images
                    $scope.currentFolder = obj.folder
                })
            }
                
            function Init() {
                $gallery = $('.modal.imageGallery')
                function resetMediaForm() {
                    $timeout(function () {
                        $scope.selected = []
                    }, 11)
                    $gallery.find('.img_cell.ischecked').removeClass('ischecked')
                    $gallery.find('.active').removeClass('active')
                }
                function assignEvent() {
                    $gallery.on('hidden.bs.modal', function () {
                        resetMediaForm()
                    })
                }

                getFolder($scope.currentFolder)
                assignEvent()
            }
            
            $scope.chooseItem = function ($event) {
                var $item = $($event.target).parent()
                var name = $item.attr('name')
                if($item.find('.img_folder').length==1) 
                    return
                if ($item.is('.ischecked')) {
                    $item.removeClass('ischecked')
                    $scope.selected = $scope.selected.filter(function (obj) {
                        return obj != name
                    })
                } else {
                    $item.addClass('ischecked')
                    $scope.selected.push(name)
                }
            }
            
            $scope.chooseFolder = function($event) {
                var $item = $($event.target).parent()
                var name = $item.attr('name')
                if($item.find('.img_folder').length!=1) 
                    return
                getFolder($scope.currentFolder + '/' + name)
            }
        
            $scope.confirmChosen = function () {
                $rootScope.gallery.selected = $scope.selected.map(function (obj) {
                    return $scope.imgUrl + $scope.currentFolder + '/' + obj
                })
                $gallery.modal('hide')
                console.log('selected', $rootScope.gallery.selected)
            }
            
            $scope.confirmAddChosen = function () {
                for(var i=0; i<$scope.selected.length; i++) {
                    var item = $scope.imgUrl + $scope.currentFolder + '/' + $scope.selected[i]
                    if($rootScope.gallery.selected.indexOf(item)==-1)
                        $rootScope.gallery.selected.push(item)
                }
                $gallery.modal('hide')
                console.log('selected', $rootScope.gallery.selected)
            }
            
            $scope.gotoRoot = function() {
                getFolder(root)
            }
            
            $timeout(Init, 99)
        }]
    }
})