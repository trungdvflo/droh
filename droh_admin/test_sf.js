var express = require('express');
var fs = require('fs');

var app = express();
app.post('/',function(req,res,next){
    var stream = fs.createReadStream('./test.xlsx');
    var stat = fs.statSync('./test.xlsx');
    res.writeHead(200, {
        'Content-Type': 'application/download',
        'Content-Length': stat.size
    });
    stream.pipe(res)
    // res.sendFile(__dirname + '/test.xlsx')
})
app.listen(3011)