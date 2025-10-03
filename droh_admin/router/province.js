/**
 * Created by Admin on 7/7/2017.
 */
var express = require('express');
var router = express.Router();
var ProvinceController = require('../controllers/province');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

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

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route("/")
    .get(ProvinceController.GetAll)

router.route("/get-province-district")
    .get(ProvinceController.getProvinceDistrict)

router.route("/get-province-district-ward")
    .get(ProvinceController.getProvinceDistrictWard)
    
module.exports = router;