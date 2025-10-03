import { Router } from 'express';
import commentSchema from '../graphql/schema/comment'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
import CommentCtrl from '../controllers/comment.controller';
import ReportCtrl from '../controllers/report.controller';
import * as Utils from '../util/utils'
const router = new Router();


router.all('/*', function (req, res, next) {
    next()
})
    .post('/create', function (req, res, next) {
        ReportCtrl.Create(req, res, next)
    })

export default router;
