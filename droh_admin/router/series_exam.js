var express = require('express');
var router = express.Router();
var TokenSecuriy = require('../helper/token_security');
var SeriesExamController = require('../controllers/series_exam');

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});

router.route('/')
.get(SeriesExamController.List)
.post(SeriesExamController.Create)

router.put('/remove_order',SeriesExamController.RemoveOrder)

router.route('/:id')
.get(SeriesExamController.FindByID)
.put(SeriesExamController.UpdateById)
.delete()

module.exports = router
