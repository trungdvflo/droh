/**
 * @author phamhien
 * @since 2018/11
 * @name ImageController
 * @version 1.0
 *  */

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ImageService = require("../services/ImageService");
const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};
const storage = multer.diskStorage({
  destination: function(req, file, callback) {
    const folder = path.join(__dirname, "../storage/");
    callback(null, folder);
  },
  filename: function(req, file, callback) {
    callback(null, new Date().getTime() + path.extname(file.originalname));
  }
});

const ImageController = {
  getImage: (req, res, next) => {
    let name = req.params.name;
    let readFile = path.join(__dirname, "../storage/", name);
    if (!fs.existsSync(readFile)) {
      return next("Hình ảnh không tồn tại");
    }
    let dir = fs.createReadStream(readFile);
    dir.on("open", function() {
      // This just pipes the read stream to the response object (which goes to the client)
      dir.pipe(res);
    });

    // This catches any errors that happen while creating the readable stream (usually invalid names)
    dir.on("error", function(err) {
      res.end(err);
    });
  },
  upload: multer({
    storage: storage,
    fileFilter: function(req, file, callback) {
      var ext = path.extname(file.originalname);
      console.log("file", file, ext);
      //&& ext !== '.mov' && ext.toLowerCase() !== '.webm' && ext !== '.mkv'
      if (ext !== ".png" && ext !== ".jpg" && ext !== ".jpeg")
        return callback("Format file can not upload", false); //format images

      callback(null, true);
    }
  }),
  removeImage: async (req, res, next) => {
    try {
      let name = req.params.name;
      let result = await ImageService.remove({
        path: name,
        user: req.user._id
      });
      if (result) return successHandle(res);
      else return next("Có lỗi xảy ra vui lòng thử lại");
    } catch (error) {
      return next(error);
    }
  }
};

module.exports = ImageController;
