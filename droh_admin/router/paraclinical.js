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
        .file({ file: appRoot + '/config/config.json' });

    var tokenCheck = false;
    if (nconf.get("token_check")) {
        if (nconf.get("token_check") == 1) {
            tokenCheck = true;
        }
    };

    // Get img from pac

    router.get("/pac/image/:id", function (req, res, next) {
        ParaclinicalController.ForwardStreamImageFromPac(req, res, next)
    })

    router.get("/pac/v2/image/:id",function(req,res,next){
        ParaclinicalController. ForwardStreamImageFromPacV3(req,res,next)
    })

    router.get("/pac/pdf/:id", function (req, res, next) {
        ParaclinicalController.ForwardStreamPDFFromPac(req, res, next)
    })

    router.get("/pac/v2/pdf/:id",function(req,res,next){
        ParaclinicalController.ForwardStreamPdfPACV3(req,res,next)
    })

    router.get("/his/conclude/:id", ParaclinicalController.GetConclude)

    router.use(function timeLog(req, res, next) {
        TokenSecuriy.CheckTokenRequest(req, res, next);
    });

    router.get('/v1', function (req, res, next) {
        ParaclinicalController.GetListV1(req, res, next)
    })

    router.put('/v1/:id', function (req, res, next) {
        ParaclinicalController.UpdateByIDV1(req, res, next);
    })

    router.get("/find-code", ParaclinicalController.FindByCode)

    router.put("/change-status", function (req, res, next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result) {
            Helper.ResponseFormat(res, false);
            Error.GetError("001", "Request invalid format");
            return;
        }
        ParaclinicalController.UpdateStatusParaclinical(req, res)
    })

    router.route("/pac/result/url/:id")
        //.get(ParaclinicalController.ReturnURLFromPAC)
        .get(ParaclinicalController.ReturnURLFromPACV1)
    router.route("/pac/v2/result/url/:id")
        .get(ParaclinicalController.ReturnURLFromPACV2);
    //.get(ParaclinicalController.ReturnURLFromPAC)


    router.route("/pac/result/report/:id")
        //.get(ParaclinicalController.ReturnURLReportFromPAC)
        .get(ParaclinicalController.ReturnURLReportFromPACV1)

    router.route("/pac/v2/result/report/:id")
        .get(ParaclinicalController.ReturnURLReportFromPACV2)



    router.route("/pac")
        .put(function (req, res, next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
                return;
            }

            ParaclinicalController.HaveResultFromPAC(req, res)
        })

    router.put("/send-patient", function (req, res, next) {
        ParaclinicalController.SendAllResult(req, res, next)
    })

    router.route("/find/callOrChat")
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req);
            if (!body.result) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("001"));
                return;
            }
            ParaclinicalController.FindByCallHistoryOrChat(req, res)
        })

    router.route("/find/service")
        .get(ParaclinicalController.FindByServiceID)

    router.route("/find")
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req)
            if (!body.result) {
                Helper.ResponseFormat(res, false)
                Error.GetError("001")
                return
            }

            ParaclinicalController.FindByOption(req, res)
        })

    router.route("/stat/revenue")
        .get(ParaclinicalController.StatRevenueParaclinicalByDayMonthYear)

    router.route("/stat")

    router.route("/")
        .get(ParaclinicalController.GetAll)
        .post(function (req, res, next) {
            var body = Helper.RequestFormatBody(req)
            if (!body.result) {
                Helper.ResponseFormat(res, false)
                Error.GetError("001")
                return
            }
            ParaclinicalController.Create(req, res)
        })

    router.route("/get-list-and-count")
        .post(ParaclinicalController.GetListAndCount)

    router.route("/get-list-and-print")
        .post(ParaclinicalController.GetListAndPrint)

    router.route("/export-excel")
        .post(ParaclinicalController.ExportExcel);

    router.route("/check-price")
        .get(ParaclinicalController.CheckPrice)

    router.route('/create-list')
        .post(ParaclinicalController.CreateFromWeb);

    router.route("/:id")
        .get(ParaclinicalController.FindOneByID)
        .put(function (req, res) {
            var body = Helper.RequestFormatBody(req)
            if (!body.result) {
                Helper.ResponseFormat(res, false)
                Error.GetError("001")
                return
            }
            ParaclinicalController.UpdateByID(req, res)
        })


    module.exports = router;
} catch (ex) {
    console.log(ex);
}