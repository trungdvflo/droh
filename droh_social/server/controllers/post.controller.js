// Model
import PostModel from '../models/post';
import ProfileSocialModel from '../models/profile_social';
import CommentModel from '../models/comment';
import MediaModel from '../models/media';
import BlockModel from '../models/block_list';


// Controller 
import ErrorController from './error.controller';
import Validator from '../validator/validator';
// Util 
import PushNotifcation from '../util/push-notification';
import Helper from '../util/helper';
// Config
import Config from '../config'

import * as utils from '../util/utils';




const token = "flqMDFJRu_w:APA91bEeji1DrH6PuK41pDtWy4dcSi_m9YwtoVKKmRs7RxUlK4h1tqSiNDj1dy-PejX8FLgNJ5_SxT3ppctK7zMU7Doqmy8zbPFz19rzA_3DXxHAR-1kXvJaUqRBCYr5Ghc6B7402Vd8"
export default {
    GetList: async (req, res) => {
        let query = req.query;
        return Helper.ReturnSuccess(PostModel.GetList({}))
    },
    GetNewFeeds: async (req, res, next) => {
        console.log("Get New Feeds");
        try {
            let query = req.query;
            let options = {}
            let fields = {
                content: 1,
                'images.url': 1,
                'images.nameCDN': 1,
                video: 1,
                url: 1,
                created_time: 1,
                type: 1,
                'creator._id': 1,
                'creator.username': 1,
                'creator.first_name': 1,
                'creator.last_name': 1,
                'creator.avatar': 1,
                'creator.following': 1,
                'creator.type': 1,
                link: 1,
                "likes._id": 1,
                hashtag: 1,
                tagIds: 1
            }
            let suggestOpts = {
                fields: {
                    _id: 1,
                    first_name: 1,
                    last_name: 1,
                    username: 1,
                    avatar: 1,
                    created_time: 1,
                    type: 1
                }
            }
            let profileOpts = {
                fields: {
                    _id: 1,
                    first_name: 1,
                    last_name: 1,
                    username: 1,
                    avatar: 1,
                    created_time: 1,
                    roles: 1,
                    following: 1,
                    type: 1
                }
            }
            options.fields = fields;
            options.owner = req.current_user._id;


            if (req.current_user && req.current_user.following)
                options.current_user_following = req.current_user.following

            console.log('req.current_userreq.current_user', req.current_user)
            if (query) {

                if (query.page) {
                    options.page = query.page
                }

                if (query.limit) {
                    options.limit = query.limit;
                }

            }

            let limit = parseInt(options.limit) || 20,
                page = parseInt(options.page) || 1,
                skip = (page - 1) * limit;

            console.log('testtttttt', limit, page, skip, options)

            let postWithUserDeactive = await PostModel.GetListDeactiveUserPost()


            let conditions = { creator: { $nin: postWithUserDeactive } };


            let posts = await PostModel.GetList(conditions, limit, skip, { created_time: -1 }, options);


            if (page <= 1) {

                let uniqProfiles = await BlockModel.GetBlockProfile(req.current_user._id);

                // console.log('11111', uniqProfiles)

                let profile = await ProfileSocialModel.Model.findById(options.owner);
                let listProfileExclude = [];
                if (profile.following && profile.following.length > 0) {
                    // profile.following.forEach((user) => {
                    //     listProfileExclude.push(user._id);
                    // })

                    listProfileExclude = [...listProfileExclude, ...(profile.following)]
                }
                if (uniqProfiles.length)
                    listProfileExclude = [...listProfileExclude, ...uniqProfiles]

                listProfileExclude.push(req.current_user._id)


                let totalSuggest = await ProfileSocialModel.Model.count({
                    _id: { $nin: listProfileExclude },
                    active: 1,
                    deleted: 0,
                    "avatar.url": { $ne: '' },
                    first_name: { $exists: true },

                });


                var random = Math.floor(Math.random() * totalSuggest)

                let userSuggest = await ProfileSocialModel.GetList({

                    _id: { $nin: listProfileExclude },
                    active: 1,
                    deleted: 0,
                    "avatar.url": { $ne: '' },
                    first_name: { $exists: true }

                }, 5, random, { first_name: 'DES' }, suggestOpts);




                userSuggest.forEach(function (user, index, userSuggest) {
                    let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                    if (user._id.toString() === profile._id.toString()) {
                        userSuggest.splice(index, 1);
                    }

                    if (user.avatar && user.avatar.url) {
                        let avatarUrl = user.avatar.url
                        if (avatarUrl.indexOf(domain) === -1) {
                            user.avatar.url = domain + avatarUrl;
                        }
                    }
                })

                if (profile.avatar && profile.avatar.url) {
                    let proileAvatarUrl = profile.avatar.url
                    let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                    if (proileAvatarUrl.indexOf(domain) === -1) {
                        profile.avatar.url = domain + proileAvatarUrl;
                    }
                }

                //console.log("After Posts :",posts);


                posts.unshift({ type: "profile", profile: profile }, { type: "suggest", suggest: userSuggest, total: (totalSuggest - 1) });
                return Helper.ReturnSuccess(res, posts);
            } else
                return Helper.ReturnSuccess(res, posts);

        } catch (ex) {
            console.log(ex);
            return;
            //return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("002"));
        }
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, PostModel.FindById(id));
    },
    Create: async (req, res) => {
        try {
            // Valid data 
            let valid = Validator.ValidCreatePost(post);
            if (!valid.status) {
                return Helper.ErrorHandle(res, valid.error);
            }
            // Check exist Profile
            let profileInfo = await ProfileSocialModel.FindByID(post.creator);
            if (!profileInfo._id) {
                return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("003"));
            }

            var newPost = new PostModel.Model;
            newPost.content = post.content;
            newPost.creator = post.creator;
            //let result = await PostModel.Create(post);
            let result = true;
            // Send Notification 

            let noficationInfo = {}
            noficationInfo.title = "Có bài post mới";
            noficationInfo.body = "Bạn vừa đăng một bài post mới";

            noficationInfo.type = 1
            noficationInfo.extra = {

            }
            noficationInfo.os = "ios";
            var notiResult = PushNotifcation.SendNotification(noficationInfo, { token: token })
            console.log(notiResult);
            return Helper.ReturnSuccess(res, result)
        } catch (ex) {
            console.log(err);
            return {
                error: ErrorController.GetErrorByCode("002"),
                result: false
            }
        }
    },

    GetComment: async (req, res, next) => {
        //to do get comment
        let postId = req.params.id;
        let conditions = {
            post_id: postId,
            deleted: 0
        };
        let limit = req.query.limit || null,
            skip = req.query.skip || null,
            sort = req.query.sort || null,
            options = req.query.options || {}

        let list = await CommentModel.Model.find(conditions);
        // let creator = await  to do get user comments
        return Helper.ReturnSuccess(res, list);

    },

    ChangeStatus: async (req, res, next) => {
        let id = req.params.id,
            status = req.params.status.toLowerCase();
        if (status !== 'public' && status !== 'friends' && status !== 'private')
            return next(status + ' is not defined')
        else {
            let post = await PostModel.Model.findOne({
                _id: id,
                creator: req.current_user._id
            });
            if (post && post._id) {

                post.status = status;
                try {
                    let succes = await post.save()
                    if (succes && succes._id)
                        return Helper.ReturnSuccess(res, succes);
                    else
                        return next('system error', 500)
                }
                catch (ext) {
                    return next(ext)
                }

            } else
                return next('not found post', 400)

        }
    },

    Delete: async (req, res, next) => {

        let id = req.params.id;
        let post = await PostModel.Model.findOne({
            _id: id,
            creator: req.current_user._id
        });

        console.log('post', post)

        if (post && post._id) {
            post.deleted = 1;
            post.active = 0;
            let succes = await post.save()
            if (succes && succes._id)
                return Helper.ReturnSuccess(res);
            else
                return next('system error', 500)

        } else
            return next('not found post', 400)




    },


    Edit: async (req, res, next) => {
        let id = req.params.id,
            body = req.body;

        if (!body || body.length == 0)
            return next('field is required')

        let post = await PostModel.FindByID(id);
        let canotChangeKey = 'caretor _id deleted active status edited modified_time created_time likes comments'.split(' ');
        if (post && post._id) {

            for (var key in body) {

                if (body.hasOwnProperty(key)) {
                    if (canotChangeKey.indexOf(key) < 0) {
                        if (key == 'images')
                            post[key] = body[key].map(function (element) {
                                return element && element._id || null
                            })
                        else if (key == 'video')
                            post[key] = body[key]._id || null
                        else
                            post[key] = body[key]
                    }
                }

            };



            try {
                let updated = await post.save();
                let reData = JSON.parse(JSON.stringify(updated));

                if (updated && updated._id) {
                    if (updated.images.length) {
                        reData.images = await MediaModel.Model.find({
                            _id: { $in: updated.images }
                        });
                    }
                    if (updated.video)
                        reData.video = await MediaModel.FindById(updated.video)


                    return Helper.ReturnSuccess(res, reData)


                }
                else
                    return next('system error')
            } catch (error) {
                return next(error)
            }

        } else
            return next('not found post')




    },
    Like_Unlike_Post: async (req, res, next) => {

        let id = req.params.postId;

        let post = await PostModel.Model.findById(id);

        console.log('current', req.current_user, post.likes)

        if (post && post._id) {
            let index = post.likes.indexOf(req.current_user._id)
            let reData = {},
                liked;

            console.log('likes', index)
            if (index < 0) {
                liked = await PostModel.Model.findOneAndUpdate({ _id: post._id }, { $addToSet: { likes: req.current_user._id } }, { new: true });
                reData.action = 'like'
                if (liked && liked.creator.toString() !== req.current_user._id.toString()) {
                    utils.pushNoti(req.current_user, liked.creator, { postId: liked._id }, 101, 'vừa thích bài đăng của bạn', 'like');
                    if (liked.tagIds) {

                        let tagIds = liked.tagIds.length ? liked.tagIds.map(element => { return element._id }) : [];

                        tagIds.forEach(element => {

                            if (element && element.toString() !== liked.creator.toString() && element.toString() !== req.current_user._id.toString()) {

                                utils.pushNoti(req.current_user, element, { postId: liked._id }, 101, 'thích một bài viết mà bạn được gắn thẻ', 'like');

                            }


                        })

                    }

                }
            }
            else {
                liked = await PostModel.Model.findOneAndUpdate({ _id: post._id }, { $pull: { likes: req.current_user._id } }, { new: true });
                reData.action = 'unlike'
            }


            reData.count = liked.likes.length
            return Helper.ReturnSuccess(res, reData)


        } else
            return next('not found post')

    },
    Get_User_Like: async (req, res, next) => {
        let ids = req.params.likes;
        let conditions = {
            _id: likes
        };

        let userLikes = await ProfileSocialModel.GetList(conditions);

        return Helper.ReturnSuccess(res, userLikes)

    },

    GetSuggestFollow: async (req, res, next) => {

        let suggestOpts = {
            fields: {
                _id: 1,
                first_name: 1,
                last_name: 1,
                username: 1,
                avatar: 1,
                created_time: 1,
                type: 1
            }
        };

        let profileOpts = {
            fields: {
                _id: 1,
                first_name: 1,
                last_name: 1,
                username: 1,
                avatar: 1,
                created_time: 1,
                roles: 1,
                following: 1,
                type: 1
            }
        }

        let options = {
            owner: req.current_user._id,

        }

        let uniqProfiles = await BlockModel.GetBlockProfile(req.current_user._id);
        let listProfileExclude = [];

        // let profile = await ProfileSocialModel.Model.findById(req.current_user._id);

        listProfileExclude.push(req.current_user._id);

        if (req.query) {

            if (req.query.page) {
                options.page = req.query.page
            }

            if (req.query.limit) {
                options.limit = req.query.limit;
            }
        }

        let limit = parseInt(options.limit) || 20,
            page = parseInt(options.page) || 1,
            skip = (page - 1) * limit;


        if (req.current_user.following && req.current_user.following.length > 0)
            listProfileExclude = [...listProfileExclude, ...req.current_user.following]

        if (uniqProfiles.length)
            listProfileExclude = [...listProfileExclude, ...uniqProfiles]

        console.log('suggess not find', listProfileExclude)

        let conditions = {
            _id: { $nin: listProfileExclude },
            active: 1,
            deleted: 0,
            "avatar.url": { $ne: '' },
            first_name: { $exists: true }


        }

        let userSuggest = await ProfileSocialModel.SuggestUser(conditions, limit, skip, { first_name: 'DES' })

        // let userSuggest = await ProfileSocialModel.GetList({ _id: { $nin: listProfileExclude } }, limit, skip, { created_time: -1 });

        // let userSuggest = await ProfileSocialModel.Model.find({
        //     _id: { $nin: listProfileExclude },
        //     active: 1,
        //     deleted: 0,
        //     "avatar.url": { $ne: '' },
        //     first_name: { $exists: true },
        // })
        //     .skip(skip)
        //     .limit(limit)
        //     .sort({ first_name: 'DES' })
        //     .exec()


        userSuggest.forEach(element => {
            let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
            if (element && element.avatar && element.avatar.url) {
                element.avatar.url = domain + element.avatar.url

            }
        }, this)


        return Helper.ReturnSuccess(res, userSuggest)
    },

    Search_Post: async (req, res, next) => {
        let query = req.query;
        let options = {}
        let fields = {
            content: 1,
            'images.url': 1,
            video: 1,
            url: 1,
            created_time: 1,
            type: 1,
            'creator._id': 1,
            'creator.username': 1,
            'creator.first_name': 1,
            'creator.last_name': 1,
            'creator.avatar': 1,
            'creator.following': 1,
            'creator.type': 1,
            link: 1,
            "likes._id": 1,
            hashtag: 1,
            tagIds: 1
        }

        options.fields = fields;
        options.owner = req.current_user._id;


        if (req.current_user && req.current_user.following)
            options.current_user_following = req.current_user.following

        console.log('req.current_userreq.current_user', req.current_user)
        if (query) {

            if (query.page) {
                options.page = query.page
            }

            if (query.limit) {
                options.limit = query.limit;
            }

        }

        let limit = parseInt(options.limit) || 20,
            page = parseInt(options.page) || 1,
            skip = (page - 1) * limit;

        console.log('testtttttt', limit, page, skip, options)


        //skip list 
        // let uniqProfiles = await BlockModel.GetBlockProfile(req.current_user._id);

        // console.log('11111', uniqProfiles)

        let postWithUserDeactive = await PostModel.GetListDeactiveUserPost()



        let conditions = {
            '$and': [
                { creator: { $nin: postWithUserDeactive } }
            ]
        };


        let keyword = req.query.keyword && req.query.keyword.toLowerCase();
        let hashtag = req.query.hashtag;
        if (!keyword && !hashtag)
            return next(' have to keyword or hastag for search ')

        if (keyword) {
            conditions['$and'].push(
                {
                    $or: [
                        {
                            $and: [
                                { content: { $gte: keyword } },
                                { content: { $lte: keyword + 'z' } }
                            ]
                        },
                        {
                            $and: [
                                { removeDiacriticsContent: { $gte: keyword } },
                                { removeDiacriticsContent: { $lte: keyword + 'z' } }
                            ]
                        },
                        {
                            removeDiacriticsArray: { $in: utils.replaceTabKeyword(keyword) }
                        },
                        {
                            keywords: { $in: utils.replaceTabKeyword(keyword) }
                        }
                    ]
                }

            )
        };

        if (hashtag) {
            conditions['$and'].push({ hashtag: hashtag })
        }
        // if (uniqProfiles.length)
        //     conditions['$and'].push({ creator: { $nin: uniqProfiles } })

        console.log('condition', conditions)

        let posts = await PostModel.GetList(conditions, limit, skip, { created_time: -1 }, options);



        return Helper.ReturnSuccess(res, posts)

    }
}

