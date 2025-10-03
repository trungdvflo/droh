/**
 * Created by Admin on 3/15/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var Helper = require('../helper/helper')
    var Error = require('../helper/error');
    
    var MainController = require('../controllers/version');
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
    
    router.post('/add', function (req, res, next) {
        var data = req.body;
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
        MainController.getAll(function(result){
            Helper.ResponseFormat(res, true, result, ''); 
        });
    });
    
    router.post('/search', function (req, res, next) {
        MainController.search(req.body, function(result){
            Helper.ResponseFormat(res, true, result, '');
        });
    });
    
    router.post('/update', function (req, res) {
        MainController.update(req.body,
            function(){
                Helper.ResponseFormat(res, true, true, '');
            }
        );
    });
    
    router.post('/remove', function (req, res, next) {
        var result = MainController.remove(req.body);
        Helper.ResponseFormat(res, true, result, '');
    });

}catch (ex){
    console.log(ex);
}

module.exports = router;