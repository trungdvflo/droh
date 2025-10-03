'use strict'
const express = require('express');
const router = express.Router();
const DiceGameController = require('./../controller/dice_game');
const DiceGiftController = require('./../controller/dice_gift');

router.get('/', DiceGameController.ListGamer);

router.put('/banned/:gamer_id', DiceGameController.Banned);

router.route('/gift/get-user-by-gift/:gift_id').get(DiceGiftController.GetUserByGift);

// router.route('/gift').get(DiceGiftController.List);
// router.route('/gift').post(DiceGiftController.Create);

// router.route('/search-promotion').get(DiceGiftController.SearchPromotion);

// router.route('/gift/:id/img').post(DiceGiftController.CreateImage);
// router.route('/gift/:id').get(DiceGiftController.Detail);
// router.route('/gift/:id').put(DiceGiftController.Edit);


router.get('/:gamer_id', DiceGameController.DetailGamerId);

module.exports = router;