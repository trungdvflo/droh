angular.module("myApp").directive('webeditor', function ($rootScope, $timeout, $window) {
    return {
        restrict: 'E',
        require: '^ngModel',
        scope: {
            myeditorname: '@',
            myeditorcontent: '@'
        },
        templateUrl: '../views/teamplate/directives/editor.html',
        controller: ['$scope', function($scope) {
            $rootScope.editor = {};
            function Init() {
                function createPlugin() {
                    $(".jhtmlarea-editor").htmlarea({
                        toolbar: [
                            ["html","bold", "italic", "underline", "strikethrough", "|", "forecolor", "p", "h1", "h2", "h3", "h4", "h5", "h6",
                             "justifyleft", "justifycenter", "justifyright", "orderedList", "unorderedList", "superscript", "subscript", "horizontalrule",
                            "link", "unlink", "|",
                            {
                                // This is how to add a completely custom Toolbar Button
                                css: "glyphicon glyphicon-facetime-video",
                                text: "video",
                                action: function(btn) {
                                    // 'btn' = jQuery object that represents the <A> "anchor" tag for the Toolbar Button
                                    $rootScope.editor.selectedTab = 'videoLink';// class of tab content
                                    $rootScope.editor.editor = this;
                                    $('.myEditorplugin').modal();
                                }
                            },
                            {
                                // This is how to add a completely custom Toolbar Button
                                css: "glyphicon glyphicon-picture",
                                text: "image",
                                action: function(btn) {
                                    $rootScope.editor.selectedTab = 'gallery';// class of tab content
                                    $rootScope.editor.editor = this;
                                    $('.myEditorplugin').modal();
                                }
                            }]
                        ],
                        toolbarText: $.extend({}, $window.jHtmlArea.defaultOptions.toolbarText, {
                            "bold": "fett",
                            "italic": "kursiv",
                            "underline": "unterstreichen"
                        }),
                        loaded: function() {
                            var me = this;
                            $timeout(function() {
                                me.html($scope.myeditorcontent)
                            }, 300)
                        }
                    });
                }
                createPlugin();
            }
            $timeout(Init, 500)
        }]
    }
}).directive('webeditorplugin', function ($rootScope, $timeout, commonService, imageService, galleryService) {
    return {
        restrict: 'E',
        require: '^ngModel',
        scope: {},
        templateUrl: '../views/teamplate/directives/editor_plugin.html',
        controller: ['$scope', function($scope) {
            $scope.images = []
            $scope.rootFolder = '../../images/'
            $scope.currentFolder = 'gallery'
            $scope.selected = []
            $scope.baseUrl = ''
            $scope.videoLink = ''
            $scope.videoLinkWidth = 'auto'
            $scope.videoLinkHeight = 'auto'
            $scope.imageLink = ''
            $scope.embed_content = ''
            $scope.imgUrl = imageService.getImageUrl()

            $rootScope.editor = {
                selectedTab: '',
                editor: null
            }
            var $myEditorplugin = $('.modal.myEditorplugin')

            $scope.$watch('videoLinkWidth', function () {
                if ($scope.videoLinkWidth == 0)
                    $scope.videoLinkWidth = 'auto'
            })
            $scope.$watch('videoLinkHeight', function () {
                if ($scope.videoLinkHeight == 0)
                    $scope.videoLinkHeight = 'auto'
            })
            $scope.parentFolder = ''
            $scope.$watch('currentFolder', function(newValue, oldValue) {
                $scope.parentFolder = newValue.indexOf('/')==-1 ? false : true
                $scope.routes = galleryService.getFolderLinks($scope.currentFolder)
            })

            function getFolder(folder) {
                galleryService.getImageFolder(folder, function(obj){
                    $scope.images = obj.images
                    $scope.currentFolder = obj.folder
                })
            }
            
            function Init() {
                $myEditorplugin = $('.modal.myEditorplugin')
                function resetMediaForm() {
                    $timeout(function () {
                        $scope.selected = []
                        $scope.videoLink = ''
                        $scope.imageLink = ''
                        $scope.embed_content = ''
                        $scope.videoLinkWidth = 'auto'
                        $scope.videoLinkHeight = 'auto'
                    }, 11)
                    $myEditorplugin.find('.img_cell.ischecked').removeClass('ischecked')
                    $myEditorplugin.find('.active').removeClass('active')
                }
                function assignEvent() {
                    $myEditorplugin.find('ul.tab-item .modal-tab-item').bind('click', function () {
                        if ($(this).is('.active'))
                            return
                        var $tab = $($(this).attr('href'))
                        $myEditorplugin.find('ul.tab-item .modal-tab-item').removeClass('active')
                        $myEditorplugin.find('.tab-content').removeClass('active')
                        $(this).addClass('active')
                        $tab.addClass('active')
                    })
                    $myEditorplugin.on('hidden.bs.modal', function () {
                        resetMediaForm();
                    }).on('shown.bs.modal', function () {
                        if ($rootScope.editor.selectedTab != '')
                            $myEditorplugin.find('ul.tab-item .modal-tab-item[href=".' + $rootScope.editor.selectedTab + '"]').trigger('click')
                    })
                }

                getFolder($scope.currentFolder)
                assignEvent()
            }
            function insertContent(content) {
                $rootScope.editor.editor.pasteHTML(content)
                $myEditorplugin.modal('hide')
            }
            $scope.chooseItem = function($event) {
                var $item = $($event.target).parent()
                var name = $item.attr('name')
                if($item.find('.img_folder').length==1) 
                    return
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
                var $item = $($event.target).parent()
                var name = $item.attr('name')
                if($item.find('.img_folder').length!=1) 
                    return
                getFolder($scope.currentFolder + '/' + name)
            }
            $scope.insertImage = function () {
                var str = ''
                for (var i = 0; i < $scope.selected.length; i++) {
                    str = '<img src="' + $scope.imgUrl + $scope.currentFolder+ '/' + $scope.selected[i] + '" />'
                    insertContent(str)
                }
            }
            $scope.insertVideoLink = function () {
                var link = $scope.videoLink
                var str = '<iframe src="' + link + '" width="' + $scope.videoLinkWidth + '" height="' + $scope.videoLinkHeight + '" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>'
                return insertContent(str)
            }
            $scope.insertEmbebVideo = function () {
                return insertContent($scope.embed_content)
            }
            $scope.insertImageLink = function () {
                return insertContent('<img src="' + $scope.imageLink + '" />')
            }
            
            $scope.gotoRoot = function(root) {
                getFolder(root)
            }

            $timeout(Init, 99)
        }]
    }
})