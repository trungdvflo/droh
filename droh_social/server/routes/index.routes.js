import { Router } from 'express';
import postRoute from './post.routes';
import profileRoute from './profile.routes';
import activityRoute from './activity.routes';
import notificationRoute from './notification.routes';
import commentRoute from './comment.routes';
import MediaRoute from '../routes/media.routes';
import ReportRoute from './report.routes';
import BlockRoute from './block_list.route';
import UserRoute from './app_profile';

import ProfileCtrl from '../controllers/profile.controller';



import schema from '../graphql';
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
// Util 
import Helper from '../util/helper'

const router = new Router();



const buildOptions = async (req, res) => {
    return {
        schema: schema,
        formatResponse: Helper.FormatResponseData,
        context: req
    };
}

router.use((req, res, next) => {
    // Check format request body from app.
    var originalUrl = req.originalUrl;

    console.log('iundex', originalUrl.indexOf('/api/post/post-social'))

    if (originalUrl.indexOf('/api/post/post-social') < 0 && originalUrl.indexOf('/api/comment/new_create') < 0) {
        if (req.method == "POST" || req.method == "DELETE" || req.method == "PUT") {
            let body = req.body
            console.log(body)
            if (!body.one_health_msg || body.one_health_msg === undefined) {
                console.log("Invalid format");
                return next(new Error("Invalid format"));
            };
        }

        req.body = req.body.one_health_msg;
    }

    console.log('req', req.current_user)
    next();
})

router.use("/post", postRoute);
router.use("/profile", profileRoute);
router.use("/notification", notificationRoute);
router.use("/activity", activityRoute);
router.use("/comment", commentRoute);
router.use("/media", MediaRoute);
router.use("/report", ReportRoute);
router.use("/black_list", BlockRoute);

router.use("/user", UserRoute);

router.use("/", bodyParser.json(), graphqlExpress(buildOptions))

export default router;