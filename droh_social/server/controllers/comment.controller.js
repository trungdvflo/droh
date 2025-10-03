import CommentModel from '../models/comment';
import Helper from '../util/helper';
import ErrorController from './error.controller';
import * as util from '../util/utils';
import PostModel from '../models/post';
import MediaModel from '../models/media'


export default {
    GetList: async (req, res) => {
        let query = req.query;
        return Helper.ReturnSuccess(CommentModel.GetList({}))
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, CommentModel.FindById(id));
    },
    Create: async (req, res, next) => {

        let body = req.body;
        let data = null;

        console.log('next', body)

        if (body) {
            body.creator = req.current_user._id

            if (body.post)
                data = await PostModel.Model.findById(body.post);
            if (body.media)
                data = await MediaModel.Model.findById(body.media);


            if (!data)
                return next('not found data')

            try {
                let cmt = await CommentModel.Model.create(body);
                if (!cmt)
                    return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));


                return Helper.ReturnSuccess(res, cmt);
            } catch (error) {

                console.log('e', error);
                error.status = 400;
                return next(error)
            }

        }
        return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));


    },
    Edit: async (req, res, next) => {


        let id = req.params.id;
        let body = req.body;


        if (body) {
            if (!body.content)
                return next('content is required.')
            try {
                let update = await CommentModel.Model.update({ _id: id }, { content: body.content });
                return Helper.ReturnSuccess(res);

            } catch (error) {

                return next(error)
            }


        }
        return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));

    },
    Delete: async (req, res, next) => {

        let id = req.params.id;


        let cmt = await CommentModel.Model.findById(id);
        console.log('cmt ', cmt, req.current_user._id)
        if (cmt) {
            if (cmt.creator.toString() == req.current_user._id.toString()) {
                cmt.deleted = 1;
                let success = await cmt.save();
                return Helper.ReturnSuccess(res)

            } else {

                let post = await PostModel.Model.findById(cmt.post);
                console.log('err', post)

                if (post && post.creator.toString() == req.current_user._id.toString()) {
                    cmt.deleted = 1;
                    let success = await CommentModel.Model.update({ _id: cmt._id }, { deleted: 1 })
                    // let success = await cmt.save();
                    return Helper.ReturnSuccess(res)
                } else
                    return next('cannot delete')


            }
        } else
            return next('comment id incorrect')

    },
    Like_Unlike_Comment: async (req, res, next) => {

        let id = req.params.id;

        let comment = await CommentModel.Model.findById(id);

        console.log('current', req.current_user)

        if (comment && comment._id) {
            comment.likes = comment.likes || []
            let index = comment.likes.indexOf(req.current_user._id)
            let reData = {},
                liked;

            console.log('likes', index)
            if (index < 0) {
                liked = await CommentModel.Model.findOneAndUpdate({ _id: comment._id }, { $addToSet: { likes: req.current_user._id } }, { new: true });
                reData.action = 'like'
                if (liked && liked.creator.toString() !== req.current_user._id.toString()) {
                    util.pushNoti(req.current_user, liked.creator, { postId: liked.post, commentId: liked._id }, 101, 'vừa thích bình luận của bạn')
                }
            }
            else {
                liked = await CommentModel.Model.findOneAndUpdate({ _id: comment._id }, { $pull: { likes: req.current_user._id } }, { new: true });
                reData.action = 'unlike'
            }


            reData.count = liked.likes.length
            return Helper.ReturnSuccess(res, reData)


        } else
            return next('not found comment')
    }
}