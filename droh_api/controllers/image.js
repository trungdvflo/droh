/**
 * Created by Admin on 3/29/2017.
 */
const sharp = require("sharp");
var Helper = require("../helper/helper");
var Error = require("../helper/error");
var ImageModel = require("../models/image");
var UserModel = require("../models/user");
var QuestionAnswerModel = require("../models/question_answer");
var promotionModel = require("../promotion_module/promotion/promotionModel");
var voucherModel = require("../promotion_module/voucher/voucherModel");
const voucherTypeModel = require("../promotion_module/voucher/voucherType");
const AdvertisementModel = require("../apis/advertisement/model");
var logger = require("../helper/logger");
var nconf = require("nconf");
var fs = require("fs");
var logController = {
  funcName: "",
  fileName: "image",
  type: "Controller"
};
var Validator = require("../helper/validator");
var logObj = "";
var Config = require("../config/config.json");
// load config
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });
// Load config image
var imageConf = nconf.get("image");
var separateFolder = "\\";
if (nconf.get("separateFolder")) {
  separateFolder = nconf.get("separateFolder");
}
var url = "localhost/";
var physical_path =
  "C:" +
  separateFolder +
  "inetpub" +
  separateFolder +
  "wwwroot" +
  separateFolder;

if (imageConf) {
  if (imageConf.url) {
    url = imageConf.url;
  }

  if (imageConf.physical_path) {
    physical_path = imageConf.physical_path;
  }
}

var ImageController = {
  GetAll: function(req, res) {
    logController.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetAll!!!", logObj);
    Helper.ConsoleLog("getAll - Image Controller", req.headers, req.body);
    try {
      ImageModel.GetAll(function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindOneByID: function(req, res) {
    logController.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindOneByID!!!", logObj);
    Helper.ConsoleLog("FindOneByID - Image Controller", req.headers, req.body);
    try {
      var id = req.param("id");
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("004", "ID invalid")
        );
        return;
      }

      ImageModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("I002", "image is not existed.")
          );
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  Create: function(req, res) {
    logController.funcName = "Create";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call Create!!!", logObj);
    Helper.ConsoleLog("Create - Image Controller", req.headers, req.body);
    try {
      // check valid data
      var body = Helper.RequestFormatBody(req);
      var image = body.one_health_msg.image;

      var valid = Validator.ValidImage(image, false);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      var filename = "test.png";
      var folder = "images";
      var data = image.data;
      data = data.replace("data:image/png;base64,", "");
      data = data.replace("data:image/jpeg;base64,", "");
      var bitmap = new Buffer(data, "base64");
      var urlImage = url + folder + filename;
      var pathImage = physical_path + folder + separateFolder + filename;
      // Check Exist folder

      if (!fs.existsSync(physical_path)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("006", "server not set up upload images.")
        );
        return;
      }
      // Check folder images
      if (!fs.existsSync(physical_path + folder)) {
        fs.mkdirSync(physical_path + folder);
      }
      // Upload image
      if (image.type == 1) {
        folder = "images";
        var subfolder = "profile";
        // Check folder profile
        if (
          !fs.existsSync(physical_path + folder + separateFolder + subfolder)
        ) {
          fs.mkdirSync(physical_path + folder + separateFolder + subfolder);
        }

        UserModel.GetOneByID(image.user.id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("U015", "user/phone is not existed.")
            );
            return;
          }

          filename = result[0].username + ".png";
          urlImage = url + folder + "/" + subfolder + "/" + filename;
          pathImage = physical_path + folder + separateFolder + subfolder + separateFolder + filename;

          fs.writeFileSync(pathImage, bitmap);
          image.url = folder + "/" + subfolder + "/" + filename + "?" + new Date().getTime();
          image.physical_path = folder + separateFolder + subfolder + separateFolder + filename;
          // Save into database
          ImageModel.Create(image, function(err, result) {
            if (err) { return Helper.ResponseFormat( res, false, {}, Error.GetError("002", "problem with data") ); }

            var imageInfo = result;
            imageInfo.url = url + imageInfo.url;
            imageInfo.physical_path = physical_path + imageInfo.physical_path;
            Helper.ConsoleLog(result);
            UserModel.FindAndUpdateByID(
              image.user.id,
              { avatar: result._id },
              function(err, result) {
                if (err) {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    Error.GetError("002", "problem with data")
                  );
                  return;
                }

                Helper.ResponseFormat(res, true, imageInfo);
              }
            );
          });
        });
      } else if (image.type == 2) {
        // upload image for question
        folder = "images";
        var subfolder = "question";
        // Check folder profile
        if (
          !fs.existsSync(physical_path + folder + separateFolder + subfolder)
        ) {
          fs.mkdirSync(physical_path + folder + separateFolder + subfolder);
        }

        QuestionAnswerModel.FindOneByID(image.question.id, function( err, result) {
          if (err) {return Helper.ResponseFormat( res, false,{}, Error.GetError("002", "problem with data") ); }

          if (result.length == 0) { return Helper.ResponseFormat( res, false, {}, Error.GetError("Q011", "Question is not existedd.") ); }

          var currentDate = Helper.GetCurrentDate();
          filename = result[0]._id + "_" + currentDate.getTime() + ".png";
          urlImage = url + folder + "/" + subfolder + "/" + filename;
          pathImage = physical_path + folder + separateFolder + subfolder + separateFolder + filename;
          fs.writeFileSync(pathImage, bitmap);
          image.url = folder + "/" + subfolder + "/" + filename + "?" + new Date().getTime();
          image.physical_path = folder + separateFolder + subfolder + separateFolder + filename;
          // Save into database
          var images = [];
          if (result[0].images) { images = result[0].images; }

          ImageModel.Create(image, function(err, result) {
            if (err) { return Helper.ResponseFormat(   res,   false,   {},   Error.GetError("002", "problem with data") ); }
            var imageCreate = result._id;
            images.push(imageCreate);
            console.log("Image createeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeed");
            // put image into question
            QuestionAnswerModel.UpdateQuestionByID( image.question.id, { images: images },
              function(err, result) {
                if (err) { return Helper.ResponseFormat( res, false, {}, Error.GetError("002", "problem with data") ); }
                console.log("QuestionAnswerModel updateeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeed");
                Helper.ResponseFormat(res, true, result);
              }
            );
          });
        });
      } else if (image.type == 3) {
        folder = "images";
        var subfolder = "diploma";
        // Check folder profile
        if (
          !fs.existsSync(physical_path + folder + separateFolder + subfolder)
        ) {
          fs.mkdirSync(physical_path + folder + separateFolder + subfolder);
        }

        UserModel.GetOneByID(image.user.id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("U015", "user/phone is not existed.")
            );
            return;
          }
          // just doctor to update diploma image
          if (result[0].type != 2) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("U018", "user is not doctor")
            );
            return;
          }

          filename = result[0].username + "_" + new Date().getTime() + ".png";
          urlImage = url + folder + "/" + subfolder + "/" + filename;
          pathImage =
            physical_path +
            folder +
            separateFolder +
            subfolder +
            separateFolder +
            filename;
          fs.writeFileSync(pathImage, bitmap);
          image.url =
            folder +
            "/" +
            subfolder +
            "/" +
            filename +
            "?" +
            new Date().getTime();
          image.physical_path =
            folder + separateFolder + subfolder + separateFolder + filename;
          // Save into database
          // Get old img
          var diploma_img = [];
          if (
            result[0].doctor_profile &&
            result[0].doctor_profile.diploma_img
          ) {
            diploma_img = result[0].doctor_profile.diploma_img;
            Helper.ConsoleLog("hello");
            Helper.ConsoleLog(diploma_img);
          }
          var doctor_profile = {};
          if (result[0].doctor_profile) {
            doctor_profile = result[0].doctor_profile;
          }

          ImageModel.Create(image, function(err, result) {
            if (err) {
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError("002", "problem with data")
              );
              return;
            }

            var imageInfo = result;
            imageInfo.url = url + imageInfo.url;
            imageInfo.physical_path = physical_path + imageInfo.physical_path;
            diploma_img.push(result._id);
            doctor_profile.diploma_img = diploma_img;
            Helper.ConsoleLog(result);
            Helper.ConsoleLog(diploma_img);
            var pushImg = {
              $push: { "doctor_profile.diploma_img": result._id }
            };
            UserModel.UpdateByOption({ _id: image.user.id }, pushImg, function(
              err,
              result
            ) {
              if (err) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("002", "problem with data")
                );
                return;
              }

              Helper.ResponseFormat(res, true, imageInfo);
            });
          });
        });
      } else if (image.type == 4) {
        req.params = req.params || {};
        req.params.id = req.user._id;
        req.body.one_health_msg = {
          imgData: image.data
        };
        ImageController.CreateImgPraticeCertificate(req, res);
      }
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  UpdateByID: function(req, res) {
    logController.funcName = "UpdateByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call UpdateByID!!!", logObj);
    Helper.ConsoleLog("UpdateByID - Image Controller", req.headers, req.body);
    try {
      var id = req.param("id");
      var body = Helper.RequestFormatBody(req);
      var image = body.one_health_msg.image;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("004", "ID invalid")
        );
        return;
      }

      var valid = Validator.ValidImage(image, true);

      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check exist image
      ImageModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("I002", "image is not existed.")
          );
          return;
        }

        var fullpath = result[0].physical_path;
        var data = image.data;
        data = data.replace("data:image/png;base64,", "");
        var bitmap = new Buffer(data, "base64");
        fs.writeFileSync(fullpath, bitmap);
        Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  DeleteByID: function(req, res) {
    logController.funcName = "DeleteByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call DeleteByID!!!", logObj);
    Helper.ConsoleLog("DeleteByID - Image Controller", req.headers, req.body);
    try {
      var id = req.param("id");
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("004", "ID invalid")
        );
        return;
      }

      ImageModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("I002", "image is not existed.")
          );
          return;
        }

        var path = result[0].physical_path;
        ImageModel.DeleteByID(id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          if (fs.existsSync(path)) {
            fs.unlinkSync(path);
          }

          Helper.ResponseFormat(res, true, {});
        });
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  CreateImage: async function(req, res) {
    logController.funcName = "CreateImage";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call CreateImage!!!", logObj);
    try {
      // check valid data
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg || {};

      console.log("data image", data);

      if (!data.image || !data.imgType) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      var filename = "",
        subfolder = "",
        folder = "images";
      var imgData = data.image.replace("data:image/png;base64,", "");
      imgData = imgData.replace("data:image/jpeg;base64,", "");
      var bitmap = new Buffer(imgData, "base64");
      var imgObj = {};
      switch (data.imgType) {
        case "promotion":
          subfolder = "promotion";
          filename = "promotion_" + new Date().getTime() + ".png";
          imgObj.imgType = data.imgType;
          imgObj.url = folder + "/" + subfolder + "/" + filename;
          imgObj.path =
            physical_path +
            folder +
            separateFolder +
            subfolder +
            separateFolder +
            filename;
          fs.writeFileSync(imgObj.path, bitmap);
          break;
        case "voucher":
          subfolder = "voucher";
          filename = "voucher_" + new Date().getTime() + ".png";
          imgObj.imgType = data.imgType;
          imgObj.url = folder + "/" + subfolder + "/" + filename;
          imgObj.path =
            physical_path +
            folder +
            separateFolder +
            subfolder +
            separateFolder +
            filename;
          fs.writeFileSync(imgObj.path, bitmap);
          break;
        case "voucherType":
          subfolder = "voucher-type";
          filename = "voucher_type_" + new Date().getTime() + ".png";
          imgObj.imgType = data.imgType;
          imgObj.url = folder + "/" + subfolder + "/" + filename;
          imgObj.path =
            physical_path +
            folder +
            separateFolder +
            subfolder +
            separateFolder +
            filename;
          await sharp(bitmap)
            .resize(128, 128)
            .toFile(imgObj.path);
          break;
        case "advertisement":
          subfolder = "qc";
          filename = "qc_" + new Date().getTime() + ".png";
          imgObj.imgType = data.imgType;
          imgObj.url = folder + "/" + subfolder + "/" + filename;
          imgObj.path =
            physical_path +
            folder +
            separateFolder +
            subfolder +
            separateFolder +
            filename;
          fs.writeFileSync(imgObj.path, bitmap);
          break;
      }

      return ImageModel.Model.create(imgObj)
        .then(function(result) {
          switch (data.imgType) {
            case "promotion":
              if (!data.promotionId) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("001", "Request invalid format")
                );
                return;
              }

              promotionModel.Model.update(
                { _id: data.promotionId },
                { $set: { banner: result.id } }
              )
                .then(function(result) {
                  Helper.ResponseFormat(res, true, {});
                })
                .catch(function(err) {
                  throw err;
                });
              break;
            case "voucher":
              if (!data.voucherId) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("001", "Request invalid format")
                );
                return;
              }

              voucherModel.Model.update(
                { _id: data.voucherId },
                { $set: { image: result.id } }
              )
                .then(function(result) {
                  Helper.ResponseFormat(res, true, {});
                })
                .catch(function(err) {
                  throw err;
                });
              break;
            case "voucherType":
              // console.log("==============> RESULT: ", result);
              if (!data.voucherTypeId) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("001", "Request invalid format")
                );
                return;
              }
              return voucherTypeModel
                .updateOne(
                  { _id: data.voucherTypeId },
                  { $set: { icon_image: result._id } }
                )
                .then(function(result) {
                  return Helper.ResponseFormat(res, true, {});
                })
                .catch(function(err) {
                  throw err;
                });
              break;
            case "advertisement":
              if (!data.adID) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("001", "Request invalid format")
                );
                return;
              }
              return AdvertisementModel.findByIdAndUpdate(data.adID, {
                $set: { banner: result._id }
              })
                .then(function(result) {
                  return Helper.ResponseFormat(res, true, {});
                })
                .catch(function(err) {
                  throw err;
                });
              break;
            default:
              Helper.ResponseFormat(res, true, {});
              return;
          }
        })
        .catch(function(err) {
          console.log(err);
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  CreateImgPraticeCertificate: async function(req, res, next) {
    try {
      var params = req.params;
      if (!params.id || !req.body.one_health_msg)
        return Helper.successHandler(
          res,
          false,
          422,
          {},
          {
            name: "InvalidFormat",
            status: 422,
            message: "Request invalid format"
          }
        );
      var data = req.body.one_health_msg;
      var imgData = data.imgData;
      imgData = imgData.replace("data:image/png;base64,", "");
      imgData = imgData.replace("data:image/jpeg;base64,", "");
      var bitmap = new Buffer(imgData, "base64");
      var physical_path = Config.image.physical_path;
      filename = "certificate_" + new Date().getTime() + ".png";
      pathImage =
        physical_path +
        "images" +
        separateFolder +
        "practice_certificate" +
        separateFolder +
        filename;
      var urlViewImg = "images/practice_certificate/" + filename;
      fs.writeFileSync(pathImage, bitmap);
      var image = await ImageModel.Model.create({
        url: urlViewImg,
        physical_path: pathImage,
        image_type: "practice_certificate",
        created_by: req.user._id
      });
      console.log("image  === ", image);
      var update = await UserModel.Model.update(
        { _id: params.id },
        { $set: { "doctor_profile.practice_certificate_img": image._id } }
      );
      console.log("update profile === ", update);
      Helper.successHandler(res, true, 200, update);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        { name: "ProblemData", status: 500, message: "Problem with data" }
      );
    }
  }
};

module.exports = ImageController;
