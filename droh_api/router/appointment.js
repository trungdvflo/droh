/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var AppointmentController = require('../controllers/appointment');
var Helper = require('../helper/helper');
var Error = require('../helper/error');

var TokenSecuriy = require('../helper/token_security')
// config file
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1){
        tokenCheck = true;
    }
};

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});


router.put("/doctors/:id/updateStatus",function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{}, Error.GetError("001","Request invalid format"));
        return;
    }

    AppointmentController.DoctorChangeStatus(req,res);
})

router.put("/patient/:id/updateStatus",function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{}, Error.GetError("001","Request invalid format"));
        return;
    }

    /*
     *  Nothing
     */

    AppointmentController.PatientChangeStatus(req,res);
})



router.get("/district",AppointmentController.GetDistrict)

router.route("/:id/cancel/rate")
.get(AppointmentController.CheckCancelAppointmentPatient)


router.route("/")
    .get(AppointmentController.GetList)
    .post(function (req,res) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{}, Error.GetError("001","Request invalid format"));
            return;
        }

        AppointmentController.Create(req,res);
    })
    .put()
    .delete()

router.route("/:id")
    .get(AppointmentController.FindOneByID)
    .post()
    .put()
    .delete()

module.exports = router;