'use strict'
const express = require('express');
const router  = express.Router();
const c_excel = require('../controllers/excel.controller');
const Helper  = require('../helper/helper');
const Error   = require('../helper/error');

/** DEFAULT **/
// router
// .get('/', c_excel.INDEX)
// .get('/:id', c_excel.DETAIL)
// /** POST **/
// .post('/', c_excel.CREATE)
// /** PUT **/
// .push('/:id', c_excel.UPDATE)
// /** DELETE **/
// .delete('/:id', c_excel.DELETE);

/** FILTER DATA**/

// router.use(function timeLog(req, res, next) {
//     TokenSecuriy.CheckTokenRequest(req,res,next);
// });

router.post('/filter-profile', c_excel.FilterProfile);
router.post('/filter-profile-service', c_excel.FilterProfileForImportService);

/** ORDER Router**/
router.route("/order")
	.get()
	.post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }

        //OrderController.Create(req,res);
        c_excel.CreateOrder(req,res,next);
    });

router.route("/order/:id")
    .delete(c_excel.TmpDeleteOrder)

/** USER router **/
router.route("/user").post(c_excel.CreateUserNoPassword)
router.route("/user/:phone")
    .delete(c_excel.TmpDeleteUserByPhone)

/** EXPORT **/
module.exports = router;