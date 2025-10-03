'use strict'
const express = require('express');
const router  = express.Router();
const DiceGameController = require('../controllers/dice_game');
const Helper  = require('../helper/helper');
const Error   = require('../helper/error');

router.route('/gamer').get(DiceGameController.List);

router.route('/gamer/:gamer_id').get(DiceGameController.DetailGamerId);

module.exports = router;