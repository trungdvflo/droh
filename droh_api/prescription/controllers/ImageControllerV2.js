/**
 * @author phamphu
 * @since 2019/04
 * @name ImageController
 * @version 2.0
 *  */

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ConstPres = require("../presc.const");
const Helper = require("../../helper/helper");
const jimp = require("jimp");
const request = require("request");
const storage = multer.diskStorage({
  destination: function(req, file, callback) {
    let pathImg = ConstPres.PATH_IMG;
    const folder = path.join(pathImg);
    callback(null, folder);
  },
  filename: function(req, file, callback) {
    callback(null, "pres_" + new Date().getTime() + path.extname(file.originalname));
  }
});

const getTextDataFromImage = imagePath => {
  const imageName = `droh_pre_image_${new Date().getTime()}`;
  return new Promise((resolve, reject) => {
    return request(
      {
        method: "POST",
        url: ConstPres.SCAN_IMAGE_URL + "?prescription_name=" + imageName,
        formData: {
          prescription: fs.createReadStream(imagePath)
        }
      },
      (err, res, body) => {
        if (err) {
          console.error("[getTextDataFromImage] err", err);
          return resolve(null);
        }
        console.log("[getTextDataFromImage] body", body);
        resolve(body);
      }
    );
  });
};

const ImageController = {
  scanImage: async (req, res, next) => {
    try {
      let name = req.params.name;
      let pathImg = ConstPres.PATH_IMG;
      let readFile = path.join(pathImg, name);
      if (!fs.existsSync(readFile)) {
        return Helper.ResponseFormat(
          res,
          false,
          {},
          {
            errorCode: "ImageNotFound",
            description: "Không tìm thấy ảnh !"
          }
        );
      }
      let scanInfo = await getTextDataFromImage(readFile);
      if (typeof scanInfo === "string") {
        scanInfo = JSON.parse(scanInfo);
      }
      return Helper.ResponseFormat(res, true, scanInfo);
    } catch (error) {
      console.error("[scanImage]", error);
      Helper.ResponseFormat(res, false, {}, error);
    }
  },
  getImage: async (req, res, next) => {
    let name = req.params.name;
    let pathImg = ConstPres.PATH_IMG;
    let readFile = path.join(pathImg, name);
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
      if (ext !== ".png" && ext !== ".jpg" && ext !== ".jpeg") return callback("Format file can not upload", false); //format images

      callback(null, true);
    }
  }),
  rotateImage: async (req, res, next) => {
    try {
      const deg = req.query.deg ? parseInt(req.query.deg) : 90;
      let name = req.params.name;
      let pathImg = ConstPres.PATH_IMG;
      let filePath = path.join(pathImg, name);
      if (!fs.existsSync(filePath)) {
        return next("Hình ảnh không tồn tại");
      }

      const targetImage = await jimp.read(filePath);
      targetImage.rotate(deg).write(`${filePath}`);
      return Helper.ResponseFormat(res, true, {});
    } catch (error) {
      console.error("[rotateImage]", error.message);
      Helper.ResponseFormat(res, false, {}, error);
    }
  }
};

module.exports = ImageController;
