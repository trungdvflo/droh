const fs = require('fs')
const config = require('../config/config.json')
const rimraf = require('rimraf')

module.exports =  {
    rootFolder: config.image.gallery,
    getFolder(folder, callback) {
        fs.readdir(this.rootFolder + folder, (err, files) => {
            if (err)
                throw err
            callback(files)
        })
    },
    getSubFolder(subfolder, callback) {
        fs.readdir(this.rootFolder + subfolder, (err, files) => {
            if (err)
                throw err
            callback(files)
        })
    },
    remove(images, folder, callback) {
        var finished = 0;
        for(var i=0; i<images.length; i++) {
            var linkTo = this.rootFolder + folder + '/' + images[i]
            var stats = fs.statSync(linkTo);
            if( stats.isDirectory() ) {
                rimraf(linkTo, err => {
                    if (err) 
                        throw err;
                    finished = finished + 1
                    if(finished==images.length)
                        callback({deleted:finished})
                })
            } else {
                fs.unlink(linkTo, err => {
                    if (err) 
                        throw err;
                    finished = finished + 1
                    if(finished==images.length)
                        callback({deleted:finished})
                })
            }
        }
    },
    /*
     * 
     * @param {type} folder
     * @param {type} callback
     * @returns {Generator}
    */
    createFolder(folder, callback) {
        var folder = this.rootFolder + '/' + folder
        fs.exists(folder, exists => {
            if (exists) {
                callback(true)
                return
            }
            fs.mkdir(folder, err => {
                callback(true)
            })
        })
    },
    upload(fileObj, filename, callback) {
        fileObj = fileObj.base64.toString()
        var image = new Buffer(fileObj,'base64')
        fs.writeFile(filename, image, null, err => {
            if(typeof callback == 'function')
                callback(filename);
        })
    }
}