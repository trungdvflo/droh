'use strict'
const express = require('express');
const router  = express.Router();
const DiceImageController = require('./../controller/dice_image');

router.route('/').post(DiceImageController.CreateImageDice);

module.exports = router;