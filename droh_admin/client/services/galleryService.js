/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").factory('galleryService', function(commonService) {
    
    var getImageFolder = function(folder, callback) {
        commonService.sendRequestWithPermission('gallery.folder', {folder:folder}, 'gallery', 'GET', function (result) {
            var data = result.data && result.data.one_health_msg || []
            var images = []
            var imagefolders = []
            for(var i in data) {
                if(data[i].indexOf('.')==-1) {
                    imagefolders.push(data[i])
                } else {
                    images.push(data[i])
                }
            }
            if(typeof callback!='function')
                return
            callback({
                images : imagefolders.concat(images),
                folder : folder
            })
        })
    }
    
    function getFolderLinks(route) {
        function getMatchIndices(regex, str) {
            var result = [];
            var match;
            regex = new RegExp(regex);
            while (match = regex.exec(str))
               result.push(match.index);
            return result;
        }
        var pos = getMatchIndices(/\//g, route )
        pos.push(route.length)
        var texts = route.split('/')
        var result = []
        for(var i in pos) {
            result.push({
                text: texts[i],
                link:  route.substr(0, pos[i])
            })
        }
        return result
    }
    
    return {
        getImageFolder: getImageFolder,
        getFolderLinks: getFolderLinks
    }
})