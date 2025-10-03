import { Router } from 'express';
import commentSchema from '../graphql/schema/comment'
import { graphqlExpress, graphiqlExpress } from 'graphql-server-express';
import bodyParser from 'body-parser';
import Helper from '../util/helper';
import CommentCtrl from '../controllers/comment.controller';

import CommentModel from '../models/comment';
import PostModel from '../models/post';
import MediaModel from '../models/media';
import Config from '../config';
import mongoose from 'mongoose';



import * as Utils from '../util/utils'

const router = new Router();

router.use((req, res, next) => {
    // Do some thing
    next();
})
    .all('/*', (req, res, next) => {
        req.current_user = req.current_user;
        console.log('set test current user')
        next()
    })
    .post("/create", (req, res, next) => {

        let body = req.body;

        if (!body.post && !body.media)
            return next(Utils.createErrorCallback('post id or media id can not blank'))


        CommentCtrl.Create(req, res, next);
    })
    .post("/new_create/:id", function (req, res, next) {

        // CommentCtrl.Create(req, res, next);

        let body = {
            content: req.query.content || '',
            tagIds: req.query.tagIds && JSON.parse(req.query.tagIds) || []
        };
        let id = req.params.id

        console.log('next', body)
        if (!id)
            return next(util.createErrorCallback('post id or media id can not blank'))

        body.creator = req.current_user._id

        PostModel.Model.findById(mongoose.Types.ObjectId(id)).then(function (p) {
            if (p && p._id) {

                body.post = p._id;
                create(body, req, res, next)
            } else {

                MediaModel.Model.findById(mongoose.Types.ObjectId(id)).then(function (m) {
                    if (!m)
                        return next('id not found data')

                    body.media = m._id;
                    create(body, req, res, next)
                })
            }


        }, function (err) {
            return next(err)
        })



        function create(body, req, res, next) {

            Utils.UploadImageCmt(req, res, function (err, url) {
                if (err)
                    return next(err);
                try {
                    body.image = url

                    CommentModel.Model.create(body).then(function (cmt) {

                        console.log('cmt', typeof cmt)
                        if (!cmt)
                            return next('system error')
                        if (cmt.image) {
                            let host = Config.url_server;
                            cmt.image = host + cmt.image
                        }


                        return Helper.ReturnSuccess(res, cmt);
                    }, function (err) {

                        return next(err)
                    })


                } catch (error) {

                    console.log('e', error);
                    error.status = 400;
                    return next(error)
                }

            })
        }



    })

    .put('/:id/edit', (req, res, next) => {

        CommentCtrl.Edit(req, res, next);
    })

    .delete('/:id', (req, res, next) => {
        CommentCtrl.Delete(req, res, next);
    })


    .put('/like_unlike/:id', (req, res, next) => {
        CommentCtrl.Like_Unlike_Comment(req, res, next);
    })


router.use("/", bodyParser.json(), graphqlExpress({
    schema: commentSchema,
    formatResponse: Helper.FormatResponseData
}))

export default router;