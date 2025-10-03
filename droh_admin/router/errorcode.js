/**
 * Created by Admin on 3/15/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var Helper = require('../helper/helper')
    var Error = require('../helper/error');
    
    var MainController = require('../controllers/errorcode');
    //var errorObj = require("../helper/error");

    var TokenSecuriy = require('../helper/token_security')
// config file
    var nconf = require('nconf');
    nconf.argv()
        .env()
        .file({file: appRoot + '/config/config.json'});

    var tokenCheck = false;
    if (nconf.get("token_check")) {
        if (nconf.get("token_check") == 1) {
            tokenCheck = true;
        }
    }

    //--------------------------------------------

    router.post('/get', function (req, res, next) {
        var item = Error.GetError(req.body.code);
        Helper.ResponseFormat(res, true, item, '');
    });
    
    router.post('/add', function (req, res, next) {
        var data = {
            code: req.body.code,
            description: req.body.description
        }
        MainController.add(data, 
            function(){
                Helper.ResponseFormat(res, true, data, '');
            },
            function(){
                Helper.ResponseFormat(res, false, null, '');
            }
        );
    });
    
    router.post('/get-all', function (req, res, next) {
        var items = MainController.getAllFromFile();
        Helper.ResponseFormat(res, true, items, '');
    });
    
    router.post('/search', function (req, res, next) {
        var searchvalue = req.body.searchvalue;
        MainController.search([
            { code: new RegExp(searchvalue, 'i') }, 
            { description: new RegExp(searchvalue, 'i') }
        ], function(result){
            Helper.ResponseFormat(res, true, result, '');
        });
    });
    
    router.post('/update', function (req, res) {
        var result = MainController.update(
            {
                code: req.body.code,
                description: req.body.description
            },
            function(){
                Helper.ResponseFormat(res, true, true, '');
            }
        );
    });
    
    router.post('/remove', function (req, res, next) {
        var result = MainController.remove({code: req.body.code});
        Helper.ResponseFormat(res, true, result, '');
    });

}catch (ex){
    console.log(ex);
}

module.exports = router;