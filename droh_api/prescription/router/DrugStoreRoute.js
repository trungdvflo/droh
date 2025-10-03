/**
 * @author phamphu
 * @since 2018/11
 * @name DrugStoreRoute
 * @version 1.0
 *  */

const express = require("express");
const router = express.Router();
const drugStoreController = require('../controllers/DrugStoreController');

router.get('/', drugStoreController.List);
router.post('/', drugStoreController.Create);
router.get('/searching', drugStoreController.Searching);
router.put('/:id', drugStoreController.Update);
router.get('/:id', drugStoreController.Detail);
module.exports = router;