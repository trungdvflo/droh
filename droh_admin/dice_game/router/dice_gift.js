'use strict'
const express = require('express');
const router  = express.Router();
const DiceGiftController = require('./../controller/dice_gift');

router.route('/').get(DiceGiftController.List);
router.route('/').post(DiceGiftController.Create);
router.route('/day-report').get(DiceGiftController.ReportDay);
router.route('/search-promotion').get(DiceGiftController.SearchPromotion);
router.route('/:id').get(DiceGiftController.Detail);
router.route('/:id').put(DiceGiftController.Edit);
router.route('/get-user-by-gift/:gift_id').get(DiceGiftController.GetUserByGift);
router.route('/:id/img').post(DiceGiftController.CreateImage);


module.exports = router;