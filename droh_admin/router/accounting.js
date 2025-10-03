/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var AccountContingroller = require('../controllers/accounting');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv().env().file({file: appRoot + '/config/config.json'});

router.route("/create-many")
    .post(function (req,res) { AccountContingroller.CreateMany(req,res); })

router.route("/pdf/top-up")
    .get(function (req,res) { AccountContingroller.ExportTopUpPDF(req,res); })

router.route("/:id")
    .put(AccountContingroller.UpdateByID)

module.exports = router;