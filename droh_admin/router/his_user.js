var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../helper/token_security');
var HisUserController = require('../controllers/his_user');

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route('/')
    .get(HisUserController.List)
    .post(HisUserController.Create)

router.route('/:id')
    .delete(HisUserController.Remove)

module.exports = router
