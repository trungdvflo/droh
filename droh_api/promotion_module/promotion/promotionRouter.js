try {
  var express = require('express');
  var Helper = require('../../helper/helper');
  var TokenSecurity = require('../../helper/token_security');
  // Controller
  var PromotionController = require('./promotionController');
  const TetPromotionRoute = require('./tet_2020/route');
  const NewDesignPromotionRoute = require('./new_design/route');
  var router = express.Router();
  // Check Token First
  /*router.use(function (req, res, next) {
        //TokenSecuriy.CheckTokenRequest(req,res,next);
        next()
    });*/

  router.get('/list', PromotionController.GetList);

  router.post('/create', PromotionController.Create);

  router.use('/new', TetPromotionRoute);
  router.use('/v2/', NewDesignPromotionRoute);

  router
    .put('/:id/update', PromotionController.FindIdAndUpdate)
    .get('/:id', PromotionController.FindById)
    .delete('/delete/:id', PromotionController.Delete)
    .get('/search/:code', PromotionController.Search);
} catch (ex) {
  console.log(ex);
}

module.exports = router;
