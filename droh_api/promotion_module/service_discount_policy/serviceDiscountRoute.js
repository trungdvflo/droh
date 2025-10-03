var express = require("express");
var router = express.Router()
var serviceDiscountController = require('./serviceDiscountController');
try{
router.get("/",serviceDiscountController.GetList);
router.post("/",serviceDiscountController.Create)
router.get("/:id",serviceDiscountController.FindById);
router.put("/:id",serviceDiscountController.UpdateById);
router.delete('/:id',serviceDiscountController.DeleleByID)
}catch(ex){
    console.log(ex);
}

module.exports = router