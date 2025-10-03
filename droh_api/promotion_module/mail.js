


const nodemailer = require('nodemailer');

var transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: 'droh.noreply@gmail.com',
        pass: 'onehealth'
    }
});

module.exports.transporterEmail = function (email, subject, text, html) {


    var mailOptions = {
        from: 'Noreply <Noreply@example.com>', // sender address
        to: email, // list of receivers
        subject: subject, // Subject line
        text: text, //, // plaintext body
        html: text // You can choose to send an HTML body instead
    };
    if (html)
        mailOptions.html = html


    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log(error);

        } else {
            console.log('Message sent: ' + info.response);

        };
    });


};



