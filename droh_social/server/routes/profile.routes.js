import { Router } from 'express';
import ProfileSchema from '../graphql/schema/profile'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
// Models
import ProfileSocialModel from '../models/profile_social';
// Controller
import ProfileSocialController from '../controllers/profile.controller';
import request from 'request';
import fs from 'fs';
import path from 'path'
const router = new Router();

router.use((req, res, next) => {
    // Do some thing
    next();
})

router.post("/:profileId/follow_unfollow", (req, res, next) => {
    ProfileSocialController.Follow_UnFollow(req, res, next);
})

router.put("/update", (req, res, next) => {
    ProfileSocialController.UpdateProfileByFromApp(req, res, next);
})

    .get('/detail/:type/:profileId', async (req, res, next) => {
        console.log("here ??")

        ProfileSocialController.GetDetailFollowing(req, res, next)
    })

    .get('/create/tagname', async (req, res, next) => {
        let results = await ProfileSocialModel.Model.find().exec();

        if (results.length) {

            results.forEach(element => {
                element.save()

            })


        }

        res.end('success')

    })

    .get('/tag_name', (req, res, next) => {
        console.log("here ??")
        ProfileSocialController.SearchTagName(req, res, next);
    })


    .get('/updateProfile', (req, res, next) => {
        ProfileSocialController.UpdateProfile(req, res, next);
    })

// .get('/test', function (req, res, next) {
//     var url = 'http://localhost:8000/api/post/post-social?content=testupvideo&type=video';

//     var p = path.join(__dirname, '../', '/storage/', 'test.mp4')
//     var image = path.join(__dirname, '../', '/storage/', '1510214973212.png')



//     var options = {
//         method: 'POST',
//         uri: url,
//         headers: req.headers,
//         rejectUnauthorized: false,
//         formData:
//             {
//                 test:
//                     {
//                         value: fs.createReadStream(p),
//                         options: { filename: 'test.mp4' }
//                     },
//                 thumb:
//                     {
//                         value: fs.createReadStream(image),
//                         options: { filename: '1510214973212.png' }
//                     }
//             }
//     };

//     for (var i = 1; i < 100; ++i) {

//         request(options, function (error, response, body) {
//             if (error) throw new Error(error);

//             console.log(body);


//         })
//     }



// })
export default router;

