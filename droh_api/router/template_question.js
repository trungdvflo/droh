var express = require('express');
var router = express.Router();
var templateController = require('../controllers/template_question');
var TokenSecuriy = require('../helper/token_security')
router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
});
router.get('/', templateController.List);
router.post('/', templateController.Create);
router.put('/:id', templateController.Update);
router.delete('/:id', templateController.Delete);
module.exports = router;