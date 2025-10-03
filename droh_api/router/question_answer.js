/**
 * Created by Admin on 3/20/2017.
 */
var express = require('express');
var router = express.Router();
var QuestionAnswerController = require('../controllers/question_answer');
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


router.post("/page-count",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    QuestionAnswerController.GetPageCountByOption(req,res);
})

router.post("/textSearch",function (req,res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false,{}, Error.GetError("001","Request invalid format"));
        return;
    }

    QuestionAnswerController.SearchText(req,res);
})

router.route("/stat")
    .get(QuestionAnswerController.StatQuestionByDayMonthYear)

router.post("/find",function (req,res,next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result){
        Helper.ResponseFormat(res,false);
        Error.GetError("001","Request invalid format");
        return;
    }

    QuestionAnswerController.FindQuestionByOption(req,res);
})

router.route("/distributor/:id")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        QuestionAnswerController.DistributeQuestion(req,res);
    })

router.get('/replier/:userid',function(req,res,next){
    QuestionAnswerController.GET_BY_REPLIER(req,res,next)
})

router.route("/doctor/:id")
    .put(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        QuestionAnswerController.ReplyQuestion(req,res);
    })

router.route("/")
    .get(QuestionAnswerController.GetAll)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        QuestionAnswerController.PutQuestion(req,res);
    })
    .put()
    .delete();

router.route("/:id")
    .get(QuestionAnswerController.FindOneByID)
    .post(function (req,res,next) {
        var body = Helper.RequestFormatBody(req);
        if (!body.result){
            Helper.ResponseFormat(res,false);
            Error.GetError("001","Request invalid format");
            return;
        }

        QuestionAnswerController.PutQuestion(req,res);
    })
    .put()
    .delete()








module.exports = router;