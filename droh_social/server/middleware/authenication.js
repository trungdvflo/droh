
import app_profile from '../models/app_profile';
import jwt from 'jsonwebtoken';


export default {
    VerifyToken: (token, callback) => {
        app_profile.Model.findOne({ token: token }).then(function (result) {
            if (!result) {
                callback("Token not found");
                return;
            }
            var user = result;


            jwt.verify(token, result.secret, function (err, result) {
                if (err) {
                    callback(err); return;
                }
                callback(null, user);
            })
        }, function (err) {

            console.log('aa', err)
            callback(err);
            return
        })
    }
}