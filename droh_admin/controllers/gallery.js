//  PermissionController
var Helper = require('../helper/helper')
var Error = require('../helper/error')
var logger = require('../helper/logger')

var repoCommon = require('../service/common')
var repoGallery = require('../service/gallery')

var logController = {
    funcName : "",
    fileName : "permission",
    type : "Controller"
}
var Validator = require('../helper/validator')
var logObj = ""
var nconf = require('nconf')
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'})
    
var galleryController = {
    rootFoder: nconf.get("image").gallery,
    get(request, response) {
        var folder = request.param('folder')
        return repoGallery.getFolder(folder, result => {
            Helper.ResponseFormat(response, true, result)
        })
    },
    getSubFolder(request, response) {
        var folder = request.param('folder')
        var subfolder = request.param('subfolder')
        return repoGallery.getSubFolder(subfolder, result => {
            Helper.ResponseFormat(response, true, result)
        })
    },
    remove(request, response) {
        var images = request.body.images
        var folder = request.body.folder
        return repoGallery.remove(images, folder, result => {
            Helper.ResponseFormat(response, true, result)
        })
    },
    createFolder(request, response) {
        var folderName = request.body.folder + '/' + request.body.name 
        return repoGallery.createFolder(folderName, result => {
            Helper.ResponseFormat(response, true, result)
        })
    },
    upload(request, response) {
        var filenames = request.body.one_health_msg.images
        var folder = request.body.one_health_msg.folder
        var arr = []
        var prefix = ''
        for(var i=0; i<filenames.length; i++) {
            arr.push(filenames[i].filename)
            var filename = galleryController.rootFoder + folder + '/' + prefix + filenames[i].filename
            repoGallery.upload(filenames[i], filename, result => {
                var files = filenames.filter(() => {
                    return result != filename
                })
                if(files.length==0)
                    Helper.ResponseFormat(response, true, { files: arr })
            })
        }
    }
}

module.exports = galleryController