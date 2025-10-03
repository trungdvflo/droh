var express = require('express')
var router = express.Router()
var ChatHistoryController = require('../controllers/chat_history')
var Helper = require('../helper/helper')
var Error = require('../helper/error')

var TokenSecuriy = require('../helper/token_security')
var nconf = require('nconf')
nconf.argv().env().file({file: appRoot + '/config/config.json'})

router.use(TokenSecuriy.CheckTokenRequest)
router.post("/page-count", (req, res) => {
    var body = Helper.RequestFormatBody(req)
    if (!body.result){
        Helper.ResponseFormat(res,false)
        return Error.GetError("001")
    }
    ChatHistoryController.GetPageCountByOption(req,res)
})
router.post("/find", ChatHistoryController.FindByOption)
router.post("/printing", ChatHistoryController.Print)
router.post("/export", ChatHistoryController.Export)
router.get("/count", ChatHistoryController.Count)
router.get("/get-by-status", ChatHistoryController.GetByStatus)
router.post("/", ChatHistoryController.getList)
router.get('/',ChatHistoryController.ListV2);
//router.get("/:id", ChatHistoryController.FindOneByID)

module.exports = router