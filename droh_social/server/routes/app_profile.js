import { Router } from 'express';
import AppProfileSchema from '../graphql/schema/app_profile'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
import CommentCtrl from '../controllers/comment.controller';
import AppProfileCtrl from '../controllers/app_profile.controller';


const router = new Router();

router.use((req, res, next) => {
    // Do some thing
    next();
})

router.get('/usertype', (req, res, next) => {

    AppProfileCtrl.UserType_Update(req, res, next)
})


router.use("/", bodyParser.json(), graphqlExpress({
    schema: AppProfileSchema,
    formatResponse: Helper.FormatResponseData
}))

export default router;