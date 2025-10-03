'use strict'
const express = require('express');
const router = express.Router();
const DiceHistoryController = require('../controller/dice_history');

router.get('/', DiceHistoryController.ListHistory);

router.post('/turn-update', DiceHistoryController.UpdateTurn);

module.exports = router;