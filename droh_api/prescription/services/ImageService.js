/**
 * @author phamhien
 * @since 2018/11
 * @name ImageService
 * @version 1.0
 *  */
const gm = require("gm").subClass({
  imageMagick: true
});
const Q = require("q");
const path = require("path");
const Image = require("../models/ImagePres");
const fs = require("fs");

const readImageSize = element => {
  let defered = Q.defer();
  let file = path.join(__dirname, "../storage/", element.filename);
  gm(file).size(function(err, size) {
    let result = {
      path: element.filename,
      width: (size && size.width) || "",
      height: (size && size.height) || ""
    };
    defered.resolve(result);
  });
  return defered.promise;
};

const ImageService = {
  ReadSizeImages: (files,user) => {
    let promises = [];
    let defered = Q.defer();
    let results = [];
    console.log("user",user)
    let owner = user || {};
    files.forEach(function(element) {
      let promise = readImageSize(element).then(function(obj) {
        obj.user = owner._id;
        results.push(obj);
        return Q(true);
      });
      promises.push(promise);
    });

    Q.all(promises).then(function() {
      defered.resolve(results);
    });

    return defered.promise;
  },
  add: obj => {
    console.log("====== ImageService.create, obj =======");
    console.log(obj);
    Image.create(obj);
  },
  remove: async query => {
    console.log("====== ImageService.find, query =======");
    console.log(query);
    let removed = await Image.findOneAndRemove(query);
    if (removed) {
      let file = path.join(__dirname, "../storage/", query.path);
      fs.unlink(file);
    }
    return removed;
  }
};
module.exports = ImageService;
