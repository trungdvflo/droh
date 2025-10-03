import { Router } from 'express';
import activitySchema from '../graphql/schema/activity'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';


const router = new Router();

router.use((req, res, next) => {
    // Do some thing
    next();
})



router.use("/", bodyParser.json(), graphqlExpress({
    schema: activitySchema,
    formatResponse: Helper.FormatResponseData
}))

export default router;