var UserModel = require('../../schema/index')['user'];
var Q = require('q')
var FireBaseModel = require('../../schema/index')['firebase_token'];

function makeid() {
    var text = "";
    var possible = "!@#$%&*-+=>ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    for (var i = 0; i < 25; i++)
        text += possible.charAt(Math.floor(Math.random() * possible.length));

    return text;
}
async function getRandomUser() {

    console.log('fake get data');
    let data = await UserModel.aggregate()
        .match({
            firt_name: {
                $ne: ''
            },
            last_name: {
                $ne: ''
            }
        })
        .sample(1);
    console.log('fake get data', data);
    return data

};

async function fakeUser() {
    const prefix = 0;
    var charSet = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    var charSetCount = charSet.length;
    var length = 9;
    var phoneMap = {};
    var result = [];
    var seq = 20467;
    for (var i = 0;; i++) {
        var phone = prefix;
        var midCodes = [];
        for (var j = 0; j < length; j++) {
            var c;
            for (var k = 0;; k++) {
                c = charSet[Math.floor(Math.random() * charSetCount) + 1];
                if (c) {
                    break;
                } else {
                    continue;
                }
            }
            midCodes.push(c);
        }

        midCodes = midCodes.join('');

        phone = prefix + midCodes
        // code is duplicated
        if (phoneMap[phone]) {
            console.log("duplicated", result.length);
            continue;
        }
        var data = {
            username: phone,
            first_name: phone.slice(0, 5),
            status: 2,
            sex: [1, 2][Math.floor(Math.random() * 2)],
            type: 2,
            fake: true
        };
        data.seq = seq + i + 1;
        var strSeq = seq.toString();
        while (strSeq.length < 6) {
            strSeq = "0" + strSeq;
        }
        data.code = "KH" + strSeq

        result.push(UserModel.create(data).then(function (u) {
            FireBaseModel.create({
                user: u._id,
                token: makeid()
            })
        }));

        phoneMap[phone] = true;

        if (result.length == 50) {

            break;

        };
    }
    return result
}

// fakeUser()

getRandomUser()
