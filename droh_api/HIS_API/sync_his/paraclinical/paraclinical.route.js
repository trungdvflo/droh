const express                    = require("express");
const router                     = express.Router();
const TokenSecurity              = require("../../../helper/token_security");
const ParaclinicalController     = require("./paraclinical.controller");
const MainParaclinicalController = require('./../../../controllers/paraclinical');
const Helper                     = require("../../../helper/helper");

router.use(function(req, res, next) {
	var originalUrlUpperCase = req.originalUrl.toString().toUpperCase();

    var publicUrl1 = "/HIS_API/SYNC_HIS/PARACLINICAL/PAC/REPORT/";
    var publicUrl2 = "/HIS_API/SYNC_HIS/PARACLINICAL/PAC/URL/";
    if(originalUrlUpperCase.includes(publicUrl1) || originalUrlUpperCase.includes(publicUrl2)){ 
        return next()
    }
  	TokenSecurity.CheckTokenRequest(req, res, next);
});

router.get("/", ParaclinicalController.List);
// router.get("/list-service-by-ticket/:id", ParaclinicalController.ListServiceByTicket);
// router.get("/:id", ParaclinicalController.Detail);
router.get("/:id", ParaclinicalController.ListServiceByTicket);
router.put("/find-patient-and-update/:patient_code", ParaclinicalController.FindByPatientCodeAndUpdate)
router.post("/update-results-by-pac-ticket-item", ParaclinicalController.UpdateResultsByPacTicketItem)
router.post("/sync-from-last-exam", ParaclinicalController.SyncParaclinicalsFromHis)
router.get("/mobile/pac/report/:id",ParaclinicalController.GetUrl)
router.get("/mobile/pac/url/:id",ParaclinicalController.GetUrl)
router.get("/pac/report/:id", ParaclinicalController.ForwardStreamFromPac)
router.get("/pac/url/:id", ParaclinicalController.ForwardStreamFromPac)

module.exports = router;