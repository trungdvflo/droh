const express    = require("express");
const request    = require('request');
const router     = express.Router();
const md5        = require("md5");
const Controller = require("./callback.controller");
const Error      = require("./../../../helper/error");
const UserModel  = require("./../../../models/user");
const Helper     = require("../../../helper/helper");
const Constant   = require("../../../contants");

router.use(function(req, res, next) {
    // if(Constant.ENV != "prod"){
    //     // Set the headers
    //     let headers = {
    //         'Content-Type':'application/json',
    //         'Authorization': 'Basic ' + Buffer.from("locus/onehealth-devo" + ':' + "a79b142b-2e6e-4d30-9961-786161096ff5").toString('base64')
    //     }

    //     let originalUrl_arr = req.originalUrl.split('/');
    //     // Configure the request
    //     var options = {
    //         url: 'https://dev-mobile.droh.co/nam-api/take_blood/locus/callback/' +originalUrl_arr[originalUrl_arr.length - 1],
    //         method: 'POST',
    //         headers: headers,
    //         //form: data,
    //         body: req.body,
    //         json: true
    //     }
    //     console.log("========= Forward callback REQ ==========");
    //     request(options, function (error, response, body) {});
    //     return res.status(401).json(options);
    // }
    // Check token here
    var err;
	var INVALID_REQUEST       = {errorCode: 500, name:"AUTH_FAIL", message: "Invalid Request"};
	var USERNAME_PASS_INVALID = {errorCode: 400, name:"AUTH_FAIL", message: "Missing Authorization"}
	var INTERNAL_SERVER       = {errorCode: 400, name:"AUTH_FAIL", message: "Wrong Server"}

    // check for basic auth header
    if (!req.headers.authorization || req.headers.authorization.indexOf('Basic ') === -1) {
        return res.status(401).json(USERNAME_PASS_INVALID);
    }

    // verify auth credentials
    const base64Credentials =  req.headers.authorization.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
    const [username, password] = credentials.split(':');

    if(!username || !password){
        return res.status(401).json(USERNAME_PASS_INVALID);
    }

    console.log("USERNAME", username);

    let id    = "locus/onehealth-devo"; 
    let token = "a79b142b-2e6e-4d30-9961-786161096ff5";
    
    if (Constant.ENV == "prod") {
      id    = "locus/onehealth";
      token = "08eed717-2c70-4a4f-8adf-d5d84d958e81";
    }

    if(username == id && md5(password) == md5(token)){
        next();
    }else{
        return res.status(401).json(USERNAME_PASS_INVALID);
    }
});
router.post("/task-update", Controller.TaskUpdate);
router.post("/plan-update", Controller.PlanUpdate);
module.exports = router;