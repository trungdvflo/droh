try{
var express = require('express');
var router = express.Router();
var TermOfServiceController = require('../controllers/terms_of_service');

router.post("/submit",function(req,res,next){
    console.log("hello")
    TermOfServiceController.Submit(req,res);
})
}catch(ex){ console.log(ex) }
module.exports = router;