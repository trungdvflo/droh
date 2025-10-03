try {
    const express = require("express");
    const router = express.Router();
    const paymentController = require("./payment.controller");
  
    router.get("/", paymentController.List);
    module.exports = router;
  } catch (ex) {
    console.error(ex);
  }
  