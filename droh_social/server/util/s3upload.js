import fs from 'fs';
// import S3FS from 's3fs';
import path from 'path';

import AWS from 'aws-sdk';

var accessKey = 'cdn-onehealth',
    secretKey = 'kqHZ3VCa8u85XtJGR8P0O/8mCeZJZBAm70NBijnz',
    bucketName = 'images';



var s3 = new AWS.S3({
    accessKeyId: accessKey,
    secretAccessKey: secretKey,
    endpoint: "api.storebox.vn",
    s3ForcePathStyle: true,
    signatureVersion: "s3",
    sslEnabled: false,
    httpOptions: {
        timeout: 1000 * 60000
    },
    params: {
        Bucket: bucketName
    }
})


function upload(element) {
    var file = path.join(__dirname, '../storage/', element.filename);
    var fileData = fs.readFileSync(file);


    s3.upload({
        Key: element.filename,
        Body: fileData,
        ACL: 'public-read'
    }, function (err, data) {
        if (err) {
            ('There was an error uploading your photo: ', err.message);
        }
        console.log('succeeeeeeeeee', data)
    });

}





export default upload