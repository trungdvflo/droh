try {
    const express = require("express");
    const router = express.Router();
    const InsuranceController = require("./insurance.controller");
  
    router.get('/search_info',InsuranceController.GetInsuranceInfo);
    module.exports = router;
  } catch (ex) {
    console.error(ex);
  }
  