/**
 * @author phamhien
 * @since 2018/11
 * @name PrescriptionRouter
 * @version 1.0
 *  */
const express = require("express");
const Router = express.Router();
const PrescriptionController = require("../controllers/PrescriptionController");
const ImageController = require("../controllers/ImageController");

Router.post("/", ImageController.upload.any(), PrescriptionController.add);
Router.get("/image/:name", ImageController.getImage);
Router.delete("/image/:name", ImageController.removeImage);
Router.get("/lists", PrescriptionController.list);
Router.get("/:id", PrescriptionController.detail);
Router.put("/:id/cancel", PrescriptionController.cancel);
Router.patch("/", PrescriptionController.patch);
Router.put("/confirm", PrescriptionController.confirm);

//admin
Router.put("/admin-lists", PrescriptionController.getLists);

Router.post("/delivery/:id", PrescriptionController.delivery);
module.exports = Router;
