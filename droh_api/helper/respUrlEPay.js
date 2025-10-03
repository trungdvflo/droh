const express = require('express');
const Router = express.Router();

Router
    .get('/payment', function (req, res, next) {

        console.log('rtest', req.query);
        res.send({
            transid: req.query.transid,
            mac: req.query.mac,
            mid: req.query.mid
        });

    })
module.exports = Router