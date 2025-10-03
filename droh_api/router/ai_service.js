var express = require("express");
var router = express.Router();
var AIController = require('../controllers/ai_service');
var Helper = require('../helper/helper');
var ErrUtil = require('../error_code');
var AIConst = require('../ai_const')


var TokenSecuriy = require("../helper/token_security");
router.get('/list-exam',async function(req,res,next){
    let token = req.header.token || req.query.token;
    console.log(token)
    if (!token)
        return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('TokenInvalid'))
    if (token.indexOf(AIConst.prefix) == -1 ){
        return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('TokenInvalid'))
    }
    token = token.replace(AIConst.prefix,'')
    let valid =  await TokenSecuriy.JWTVerify(token,AIConst.secret)
    if (!valid || !valid.valid){
        return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('TokenInvalid'))
    }
        
    next()
},AIController.GetSuggestExam)

router.post('/question', AIController.CreateQuestion)

router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req,res,next);
});



router.get('/patient-summary',AIController.PatientSummary)

module.exports = router