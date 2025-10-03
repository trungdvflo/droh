var express = require('express');
var router = express.Router();
var Helper = require('../helper/helper');
var ProfileController = require('../controllers/profile')
var TokenSecuriy = require('../helper/token_security')

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.get('/check-info',ProfileController.Check)
router.get('/his_info',ProfileController.SearchInfoHIS)

router.route("/")
.get(ProfileController.LIST)
.post(ProfileController.CREATE)

router.route("/:id")
.get(ProfileController.FIND_ID)
.put(ProfileController.UPDATE_BY_ID)
.delete(ProfileController.DELETE_BY_ID)

module.exports = router