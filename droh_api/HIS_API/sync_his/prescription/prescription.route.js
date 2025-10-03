const express                    = require("express");
const router                     = express.Router();
const TokenSecurity              = require("../../../helper/token_security");
const PrescriptionController     = require("./prescription.controller");
const MainPrescriptionController = require("../../../controllers/prescription");
const Helper                     = require("../../../helper/helper");

router.use(function(req, res, next) {
	TokenSecurity.CheckTokenRequest(req, res, next);
});

router.route("/").get(PrescriptionController.List);
router.get("/list-by-ticket", PrescriptionController.GetListByTicket)
router.get("/list-by-patient", PrescriptionController.GetListByPatient)

router.route("/:id").get(MainPrescriptionController.FindOneByID);
router.post("/sync-prescription", PrescriptionController.SyncPrescription)


module.exports = router;