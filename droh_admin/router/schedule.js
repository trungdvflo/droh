// schedule controller
var express = require('express');
var router = express.Router();
var ScheduleController = require('../controllers/schedule');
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

router.route("/available")
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001"));
            return;
        }

        ScheduleController.FindByScheduleByTimeAndLocation(req,res);
    })
router.get("/week",ScheduleController.GetListTimeSchedule)

router.get("/dateAvailable",ScheduleController.GetListAvailableDateHaveSchedule)

router.route("/staff/:id/updateStatus")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001"));
            return;
        }

        ScheduleController.StaffUpdateStatus(req,res);
    })

router.route("/")
    .get(ScheduleController.GetList)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001"));
            return;
        }
        ScheduleController.Create(req,res);
    })
    .put()
    .delete()

router.route("/:id/updateDisable")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001"));
            return;
        }

        ScheduleController.UpdateDisabledByID(req,res);
    })

router.route("/users/:id")
    .get(ScheduleController.FindByUserID)
    .post(ScheduleController.create)
    .put(ScheduleController.update)
    .delete(ScheduleController.remove)

router.route("/users")
    .post(ScheduleController.create)
    .put(ScheduleController.updateSchedule)

router.route("/users/date/:id").get(ScheduleController.getByUserDate)
router.route("/getByDoctor/:id").get(ScheduleController.getByDoctor)
//router.route("/users/week/:start/:end").get(ScheduleController.getByUserWeek)



router.route("/users/:id/updateDisable")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001"));
            return;
        }
        ScheduleController.UpdateDisabledByUserID(req,res);
    })
    
    
router.route("/:id")
    .get(ScheduleController.FindOneByID)

module.exports = router;