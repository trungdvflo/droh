import { Router } from 'express';
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
// Models
import BlockModel from '../models/block_list';
// Controller
import BlockController from '../controllers/block.controller';

const router = new Router();


router
    .put('/:type/:id', function (req, res, next) {

        BlockController.Skip_suggest(req, res, next)

    })

export default router;
