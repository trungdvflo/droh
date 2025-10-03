var express = require('express')
var router = express.Router()
var AppointmentController = require('../controllers/appointment')
var Helper = require('../helper/helper')
var Error = require('../helper/error')
var TokenSecuriy = require('../helper/token_security')
var nconf = require('nconf')
nconf.argv().env().file({file: appRoot + '/config/config.json'})

var tokenCheck = false
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1)
        tokenCheck = true   
}

router.use(TokenSecuriy.CheckTokenRequest)
router.put("/doctors/:id/updateStatus", (req, res) => {
    var body = Helper.RequestFormatBody(req)
    if (!body.result)
        return Helper.ResponseFormat(res, false, {}, Error.GetError("001"))
    AppointmentController.DoctorChangeStatus(req, res)
})
router.put("/patient/:id/updateStatus", (req, res) => {
    var body = Helper.RequestFormatBody(req)
    if (!body.result)
        return Helper.ResponseFormat(res, false, {}, Error.GetError("001"))
    AppointmentController.DoctorChangeStatus(req, res)
})
router.get("/district", AppointmentController.GetDistrict)
router.get("/page", AppointmentController.GetPageCount)
router.get("/print", AppointmentController.Print)
router.get("/export", AppointmentController.Export)
router.route("/")
    .get(AppointmentController.GetListAndCount)
    .post((req, res) => {
        var body = Helper.RequestFormatBody(req)
        if (!body.result)
            return Helper.ResponseFormat(res, false, {}, Error.GetError("001"))
        AppointmentController.Create(req, res)
    })
    
    
    
router.get("/:id", AppointmentController.FindOneByID)
module.exports = router