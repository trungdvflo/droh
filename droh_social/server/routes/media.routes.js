import { Router } from 'express';
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
// Controller 
import MediaController from '../controllers/media.controller';
const router = new Router();

//Test model 

import * as Utils from '../util/utils';

import fs from 'fs';
import path from 'path';
import Q from 'q';


router.use((req, res, next) => {
  // Do some thing
  console.log(' use execute !!!')
  try {
    console.log(' all execute !!')
    req.current_user = req.current_user || { _id: '59ed8a58eba7378d5c2f55a1' }
    next()
  } catch (error) {
    next(error)
  }
})





router
  .put("/like_unlike/:imageId", function (req, res, next) {
    MediaController.Like_Unlike_Media(req,res,next)
  })





export default router;
