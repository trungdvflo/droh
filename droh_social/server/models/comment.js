import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper';
import PushNotifcation from '../util/push-notification';


// Models
import PostModel from '../models/post';
import MediaModel from '../models/media';
import ProfileModel from '../models/profile_social';

import Config from '../config'


import { _ } from 'underscore';

import NotificationModel from '../models/notification';
import { listenerCount } from 'cluster';

const token = "flqMDFJRu_w:APA91bEeji1DrH6PuK41pDtWy4dcSi_m9YwtoVKKmRs7RxUlK4h1tqSiNDj1dy-PejX8FLgNJ5_SxT3ppctK7zMU7Doqmy8zbPFz19rzA_3DXxHAR-1kXvJaUqRBCYr5Ghc6B7402Vd8"

const Schema = mongoose.Schema;

const commentSchema = new Schema({
    creator: {
        type: Schema.Types.ObjectId,
        required: true
    },
    content: {
        type: String,
        required: function () {
            return !this.image || this.image.indexOf('/api/post/get-images/') < 0
        }
    },
    image: {
        type: String
    },
    post: {
        type: Schema.Types.ObjectId
    },
    media: {
        type: Schema.Types.ObjectId
    },

    likes: [
        {
            type: Schema.Types.ObjectId
        }
    ],
    tagIds: {
        type: Array
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    modified_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    edited: {
        type: Number,
        default: 0
    },
    deleted: {
        type: Number,
        default: 0
    },
    active: {
        type: Number,
        default: 1
    }
}, {
        collection: "comments"
    })


commentSchema.set('versionKey', false);
commentSchema.index({
    creator: 1
});

commentSchema.pre('save', function (next) {
    let self = this;
    //self.content = self.content ? self.content.trim() : '';
    self.content = self.content ? self.content : '';
    console.log('content', self.content)
    next()

})


commentSchema.pre('update', function (next) {
    let self = this;
    let time = new Date();
    self.update({}, { $set: { modified_time: time, edited: 1 } })
    next();
});

//push noti when new comment
commentSchema.post('save', async (self, next) => {

    console.log('self', self)
    if (self.post && self.deleted == 0) {

        let Post = await PostModel.Model.findById(self.post);
        let selfCreator = await ProfileModel.Model.findById(self.creator)

        if (Post.creator.toString() !== self.creator.toString()) {

            let noficationInfo = new NotificationModel.Model();
            noficationInfo = {
                title: "Có bình luận mới",
                body: "Bài đăng của bạn có một bình luận mới",
                extra: {
                    commentId: self._id,
                    postId: self.post
                },
                post: self.post,
                type: 102,
                action: 'comment',
                creator: Post.creator
            }
            NotificationModel.Create(noficationInfo)
        };


        if (Post.tagIds) {

            let postTagIds = Post.tagIds.length ? Post.tagIds.map(element => { return element._id }) : [];


            postTagIds.forEach(element => {

                if (element && element.toString() !== self.creator.toString()) {

                    let noficationInfo = new NotificationModel.Model();
                    noficationInfo = {
                        title: selfCreator.first_name + ' ' + selfCreator.last_name + ' đã bình luận một bài viết mà bạn được gắn thẻ',
                        body: selfCreator.first_name + ' ' + selfCreator.last_name + ' đã bình luận một bài viết mà bạn được gắn thẻ',
                        extra: {
                            commentId: self._id,
                            postId: self.post
                        },
                        post: self.post,
                        type: 102,
                        action: 'comment',
                        creator: mongoose.Types.ObjectId(element)
                    }
                    NotificationModel.Create(noficationInfo)
                }

            })


        }



        let allCommentThisPosts = await self.constructor.find({ post: self.post }).exec()

        console.log('?? conslog data', selfCreator, allCommentThisPosts)

        if (allCommentThisPosts.length > 1) {

            let idCreatorComments = allCommentThisPosts.map((element) => {
                if (element && element.creator)
                    return element.creator.toString()
            })
            console.log('here', idCreatorComments)

            let uniqIds = _.uniq(idCreatorComments);
            let tagIds = self.tagIds ? self.tagIds.map(element => { return element._id && element._id.toString() }) : [];


            console.log('uniq', uniqIds)

            uniqIds.forEach(element => {
                if (element.toString() !== Post.creator.toString() && element.toString() !== selfCreator._id.toString() && tagIds.indexOf(element.toString()) < 0) {

                    let noficationInfo = new NotificationModel.Model();
                    noficationInfo = {
                        title: selfCreator.first_name + ' ' + selfCreator.last_name + ' cũng đã bình luận về bài đăng',
                        body: selfCreator.first_name + ' ' + selfCreator.last_name + ' cũng đã bình luận về bài đăng',
                        extra: {
                            commentId: self._id,
                            postId: self.post
                        },
                        post: self.post,
                        type: 102, //type for comment
                        action: 'comment',
                        creator: mongoose.Types.ObjectId(element)
                    }
                    NotificationModel.Create(noficationInfo)
                }

            })
        }

        if (self.tagIds && self.tagIds.length) {


            console.log('pushhh comment noti tag name', self.tagIds)


            console.log('here after 5s')
            setTimeout(() => {
                self.tagIds.forEach(element => {

                    if (element && element._id && element._id.toString() !== self.creator.toString()) {
                        let noficationInfo = new NotificationModel.Model();
                        noficationInfo = {
                            title: selfCreator.first_name + ' ' + selfCreator.last_name + ' đã nhắc tới bạn trong một bình luận',
                            body: selfCreator.first_name + ' ' + selfCreator.last_name + ' đã nhắc tới bạn trong một bình luận',
                            extra: {
                                commentId: self._id,
                                postId: self.post
                            },
                            post: self.post,
                            type: 104, //type for comment
                            action: 'comment',
                            creator: mongoose.Types.ObjectId(element._id)
                        }
                        NotificationModel.Create(noficationInfo)

                    }
                })
            }, 1000);

        }


    }
    next()
});
// push into post or comment after create And Create Notification
commentSchema.post('save', async (doc, next) => {
    console.log("Save Document");
    console.log(doc.post);
    if (doc.post) {
        if (doc.deleted == 0) {
            let result = await PostModel.Model.update({ _id: doc.post }, { $addToSet: { comments: doc._id } });
            console.log(result);
        }

        console.log("result after create !!!");

    }
    if (doc.media) {
        if (doc.deleted == 0) {
            let result = await MediaModel.Model.update({ _id: doc.media }, { $addToSet: { comments: doc._id } })
        }
        // else {
        //     let result = await MediaModel.Model.update({ _id: doc.media }, { $pull: { comments: doc._id } })
        // }
    }

    next()
    //Create Notification

})




const CommentModel = Connection.main.model("Comment", commentSchema, "comments");

export default {
    Model: CommentModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;

        if (options.post) {
            condition["post"] = mongoose.Types.ObjectId(options.post);
        }

        condition.active = 1;
        condition.deleted = 0;

        let comments = await CommentModel.aggregate({ $match: condition })
            .lookup({
                from: 'profiles_social',
                localField: 'creator',
                foreignField: '_id',
                as: 'creator'
            })
            .unwind({
                path: "$creator",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: 'posts',
                localField: 'post',
                foreignField: '_id',
                as: 'post'
            })
            .unwind({
                path: "$post",
                preserveNullAndEmptyArrays: true
            })
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .exec();

        comments.forEach(element => {
            if (element && element.image) {               
                let host = Helper.GetDomainFromSubDomain(Config.url_server);
                if(host.indexOf(":"+ Config.port) == -1){
                    host += ":" + Config.port + "/"
                }
                element.image = host + element.image;                                
            }
        })

        return comments;
    },
    FindById: async (id) => {
        let result = await CommentModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .lookup({
                from: 'profiles_social',
                localField: 'creator',
                foreignField: '_id',
                as: 'creator'
            })
            .unwind({
                path: "$creator",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: 'posts',
                localField: 'post',
                foreignField: '_id',
                as: 'post'
            })
            .unwind({
                path: "$post",
                preserveNullAndEmptyArrays: true
            })
            .exec();
        console.log('aaaa', result)
        return result && result.length && result[0] || null


    },

    FindDetailLike: async (id) => {
        let result = await CommentModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id), active: 1 })

            .lookup({
                from: 'profiles_social',
                localField: 'likes',
                foreignField: '_id',
                as: 'likes'
            })
            .exec();
        console.log('aaaaaaaa', result)
        return result && result.length && result[0] || null
    },
    FindByPostID: async (postId, options) => {
        let limit = null;
        let skip = null;
        let sort = null;
        let condition = {}
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;

        if (options.limit) {
            limit = options.limit;
        }

        if (options.skip) {
            skip = options.skip;
        }

        if (options.page && options.page > 1) {
            skip = (options.page - 1) * limit;
        }

        if (options.sort) {
            sort = options.sort;
        }

        if (options.showAll) {
            limit = 1000;
            skip = 0;
        }

        let data = await CommentModel.aggregate()
            .lookup({
                from: 'posts',
                localField: 'post',
                foreignField: '_id',
                as: 'post'
            })
            .unwind({ path: "$post", preserveNullAndEmptyArrays: true })
            .match({ "post._id": mongoose.Types.ObjectId(postId), active: 1, deleted: 0 })
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .exec();

        data.forEach(element => {
            if (element && element.image) {
                let host = Helper.GetDomainFromSubDomain(Config.url_server);
                if(host.indexOf(":"+ Config.port) == -1){
                    host += ":" + Config.port + "/"
                }
                element.image = host + element.image;  
            }
            //    element.image = Config.url_server + element.image
        });


        return data

    },
    CommentCountByPostId: async (postId) => {
        return CommentModel.count({ post: postId, active: 1, deleted: 0 });
    },
    GetListUserLike: async (id, limit, skip, sort, options) => {
        let condition = { _id: mongoose.Types.ObjectId(id) };
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        let isShowALl = false;
        if (options.showAll) {
            isShowALl = true;
        }

        let result = await CommentModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .lookup({
                from: 'profiles_social',
                localField: 'likes',
                foreignField: '_id',
                as: 'likes'
            })
            .unwind({
                path: "$likes",
                preserveNullAndEmptyArrays: true
            })
            .sort(sort)
            .limit(limit)
            .skip(skip)
            .project({
                likes: 1
            })
            .exec();

        console.log(result);
        result = result || [];
        let listProfileLike = [];
        for (var i = 0; i < result.length; i++) {
            var profile = result[i].likes;
            if (profile && profile.avatar && profile.avatar.url) {
                let avatarUrl = profile.avatar.url;
                if (avatarUrl) {
                    let domain = Helper.GetDomainFromSubDomain(Config.image_app_url);
                    if (avatarUrl.indexOf(domain) === -1) {
                        profile.avatar.url = domain + avatarUrl;
                    }
                    listProfileLike.push(profile)
                }
            }
        }

        return listProfileLike;
    }
}