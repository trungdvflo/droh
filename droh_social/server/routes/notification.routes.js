import { Router } from 'express';
import notificationSchema from '../graphql/schema/nofication'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';

import NotificationController from '../controllers/notification.controller';
import { read } from 'fs';

const router = new Router();

router.use((req, res, next) => {
    // Do some thing
    next();
})


router
    .get('/list', (req, res, next) => {

        NotificationController.GetList(req, res, next)

    })

    .put('/isClick/:id', (req, res, next) => {

        NotificationController.Click(req, res, next)

    })
    .get('/count_click', (req, res, next) => {

        NotificationController.CountNotClick(req, res, next)
    })


    .put('/readAll', (req, res, next) => {
        NotificationController.ReadAll(req, res, next)
    })

    .post('/create', (req, res, next) => {

        NotificationController.Create(req, res, next)

    })

router.use("/", bodyParser.json(), graphqlExpress({
    schema: notificationSchema,
    formatResponse: Helper.FormatResponseData
}))

export default router;