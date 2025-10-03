var express = require('express');
var router = express.Router();
var galleryController = require('../controllers/gallery');
var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1){
        tokenCheck = true;
    }
};

router.post("/remove", galleryController.remove)
    
router.post("/upload", galleryController.upload)

router.post("/createfolder", galleryController.createFolder)

router.get("/", galleryController.get)
    
router.get("/:folder", galleryController.get)
router.get("/:folder/:subfolder", galleryController.getSubFolder)
        
module.exports = router;