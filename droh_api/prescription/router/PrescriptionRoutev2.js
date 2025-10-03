/**
 * @author phamphu
 * @since 2019/04
 * @name PrescriptionRouter
 * @version 2.0
 *  */
const express = require("express");
const router = express.Router();
const PrescriptionController = require("../controllers/PrescriptionsControllerV2");
const ImageController = require("../controllers/ImageControllerV2");
const DISABLE_ON_PRODUCTION = false;
const Helper = require("../../helper/helper");
const ErrUtil = require("../../error_code");

if (DISABLE_ON_PRODUCTION) {
  router.post("/", (req, res, next) => {
    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("FeatureIsDeveloping", "vi"));
  });
  router.patch("/:id", (req, res, next) => {
    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("FeatureIsDeveloping", "vi"));
  });
} else {
  router.post("/", ImageController.upload.any(), PrescriptionController.Create);
  router.patch("/:id", PrescriptionController.UpdatePres);
}
router.get("/list-for-admin", PrescriptionController.List);
router.get("/list", PrescriptionController.OwnerList);
router.get("/image/:name", ImageController.getImage);
router.get("/scan-image/:name", ImageController.scanImage);
router.get("/rotate-image/:name", ImageController.rotateImage);
router.get("/:id", PrescriptionController.Detail);
module.exports = router;
