var express = require('express');
var router = express.Router();
var profileControler = require('../controllers/profile');
var TokenSecuriy = require('../helper/token_security')
router.use(function (req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route("/")
.get(profileControler.GET)
.post(profileControler.CREATE)
router.get("/get-patient-info",profileControler.GET_INFO_BY_PATIENT_CODE);

router.post("/:id/patient_code",profileControler.REG_WITH_HIS);
router.get("/:id",profileControler.GET_DETAIL_ID);
router.put("/:id",profileControler.UPDATE_BY_ID);

router.put("/update_owner/:id",profileControler.UPDATE_OWNER_PROFILE);

router.delete("/:id",profileControler.DELETE_BY_ID);
router.post("/search-his",profileControler.SEARCH_HIS_PROFILES);

module.exports = router;