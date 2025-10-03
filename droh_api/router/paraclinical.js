/**
 * Created by Admin on 4/27/2017.
 */
/**
 * Created by Admin on 4/23/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
try {
    var express = require('express');
    var router = express.Router();
    var ParaclinicalController = require('../controllers/paraclinical');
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

   
    /*
     * Receive result from PAC
     */
    router.route("/pac")
        .put(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
                return;
            }

            ParaclinicalController.HaveResultFromPAC(req,res)
        })

    router.get("/find-code",ParaclinicalController.FindByCode)

    router.get("/his/conclude/:id",ParaclinicalController.GetConclude)
    router.put("/his/services",function (req,res) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false,{},Error.GetError("001","Request invalid format"));
            return;
        }

        ParaclinicalController.UpdateServiceFromHis(req,res);
    })

    // Get img from pac

    router.get("/pac/image/:id",function(req,res,next){
        ParaclinicalController.ForwardStreamImageFromPac(req,res,next)
    })

    router.get("/pac/v2/image/:id",function(req,res,next){
        ParaclinicalController. ForwardStreamImageFromPacV2(req,res,next)
    })

    router.get("/pac/pdf/:id",function(req,res,next){
        ParaclinicalController.ForwardStreamPDFFromPac(req,res,next)
    })
    router.get("/pac/v2/pdf/:id",function(req,res,next){
        ParaclinicalController.ForwardStreamPdfPACV2(req,res,next)
    })
    
    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req,res,next);
    });



    router.put("/change-status",function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        //ParaclinicalController.UpdateStatusParaclinical(req,res)
        ParaclinicalController.UpdateStatusParaclinicalV2(req,res)
    })

    router.route("/pac/result/url/:id")
        .get(ParaclinicalController.ReturnURLFromPACV1);
        //.get(ParaclinicalController.ReturnURLFromPAC)
    router.route("/pac/v2/result/url/:id")
        .get(ParaclinicalController.ReturnURLFromPACV2);
        //.get(ParaclinicalController.ReturnURLFromPAC)

    router.route("/pac/result/report/:id")
        .get(ParaclinicalController.ReturnURLReportFromPACV1)

    router.route("/pac/v2/result/report/:id")
        .get(ParaclinicalController.ReturnURLReportFromPACV2)



    router.route("/find/callOrChat")
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result) {
                Helper.ResponseFormat(res, false,{},Error.GetError("001", "Request invalid format"));
                return;
            }

            ParaclinicalController.FindByCallHistoryOrChat(req, res)
        })

    router.route("/find/service")
        .get( ParaclinicalController.FindByServiceID)
    router.route("/find")
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            ParaclinicalController.FindByOption(req,res)
        })



    router.route("/")
        .get(ParaclinicalController.GetAll)
        .post(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            // ParaclinicalController.Create(req,res)
            ParaclinicalController.CreateV2(req,res);
        })
        .put()
        .delete()

    router.route("/:id")
        .get(ParaclinicalController.FindOneByIDV2)
        .post()
        .put(function (req,res,next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result){
                Helper.ResponseFormat(res,false);
                Error.GetError("001","Request invalid format");
                return;
            }

            ParaclinicalController.UpdateByID(req,res);
        })
        .delete()

    module.exports = router;
}catch (ex){
   console.log(ex);
}