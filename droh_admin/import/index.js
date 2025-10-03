var express = require('express');
var app = express();
var bodyPaser = require('body-parser')
const port = 9900
app.use(
    bodyParser.json({
        limit: "50mb",
        extended: true
    })
);


app.post('/import',async function(req,res,next){
    var data = req.body;
    if (data.type == 'ward'){
       
    }else if (data.type == 'district'){
        // var ext = [
        //     {
        //         district_id : '',
        //         province_id  : '',
        //         vi_name : '',
        //         en_name : '',
        //         bvhd_province_id : '',
        //         bvhd_disctrict_id : ''
        //     }
        // ]
    }
})

app.listen(port);
console.log(`Server start port ${port}.`);

app.post('/import')