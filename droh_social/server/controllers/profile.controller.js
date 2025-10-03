import mongoose, { mongo } from 'mongoose';
// Model
import ProfileSocialModel from '../models/profile_social';
import AppProfileModel from '../models/app_profile';
import PostModel from '../models/post';
import App_profile from '../models/app_profile';
import Helper from '../util/helper';


// Controller 
import ErrorController from './error.controller';
import Validator from '../validator/validator';

import * as utils from '../util/utils'

import Authenication from '../middleware/authenication';

import Config from '../config'

import CommentModel from '../models/comment'

let listSubdomains = Config.sub_domains;

export default {


    Authenication: async (req, res, next) => {
        let token = tokenIdForRequest(req);

        console.log('token', token)

        if (!token)
            return next(utils.createErrorCallback('token is required'))

        Authenication.VerifyToken(token, async (error, result) => {
            if (error || !result)
                return next(error);


            let profile_social = await ProfileSocialModel.Model.findOne({
                app_profile: result._id
            });


            req.app_id = result._id;
            let query = req.query;

            if (profile_social && profile_social._id) {

                if (result.status !== 2) {

                    let update = await ProfileSocialModel.Model.update({ _id: profile_social._id }, { $set: { active: 0 } });
                    return next('user deactive')

                }

                req.current_user = profile_social
                // if query update profile then re update profile
                console.log("query.update_profile", query.update_profile);
                if (query.update_profile && query.update_profile == 1) {
                    let appProfile = await AppProfileModel.FindByID(result._id)
                    var updateProfile = {
                        first_name: appProfile.first_name,
                        last_name: appProfile.last_name,
                        username: appProfile.username,
                        type: appProfile.type
                    }

                    if (appProfile.avatar) {
                        try {
                            updateProfile.avatar = {
                                url: "/" + appProfile.avatar.url
                            };
                        } catch (exAvatar) {
                            console.log(exAvatar);
                        }
                    }

                    console.log("updateProfile : ", updateProfile);

                    let updateResult = await ProfileSocialModel.Model.update({ _id: req.current_user._id }, { $set: updateProfile })
                    console.log("update result", updateResult);
                }
                next()
            } else {
                try {

                    let appProfile = await AppProfileModel.FindByID(result._id)
                    let newProfile = {
                        app_profile: result._id,
                        code: Math.floor(Math.random() * 10000),
                        _id: result._id,
                        first_name: result.first_name,
                        last_name: result.last_name,
                        username: result.username,
                        type: result.type
                    }

                    if (appProfile.avatar) {
                        try {
                            newProfile.avatar = {
                                url: "/" + appProfile.avatar.url
                            };
                        } catch (exAvatar) {
                            console.log(exAvatar);
                        }
                    }
                    let current_user = await ProfileSocialModel.Model.create(newProfile);
                    req.current_user = current_user;
                    console.log('test _id', result._id, current_user)


                    next()
                } catch (error) {
                    console.log('err', error)
                    next(error)
                }
            }

        })

    },


    Get_Profile: async (req, res, next) => {

        let phone = req.headers['phone'] || null;
        if (!phone)
            return next(utils.createErrorCallback('headers phone is required'))

        let app_profile = await App_profile.Model.findOne({
            username: phone
        })

        if (app_profile && app_profile._id) {

            let profile_social = await ProfileSocialModel.Model.findOne({
                app_profile: app_profile._id
            });

            if (profile_social && profile_social._id) {
                req.current_user = profile_social
                next()
            } else {
                try {
                    let newProfile = {
                        app_profile: app_profile._id,
                        code: Math.floor(Math.random() * 10000),
                        _id: app_profile._id,
                        first_name: app_profile.first_name,
                        last_name: app_profile.last_name
                    }
                    let current_user = await ProfileSocialModel.Model.create(newProfile);
                    req.current_user = current_user;
                    console.log('test _id', app_profile._id, current_user)


                    next()
                } catch (error) {

                    console.log('err', error)
                    next(error)
                }
            }

        } else

            return next(utils.createErrorCallback('profile_social not exists'))

    },

    GetList: async (req, res, next) => {
        let query = req.query;
        return Helper.ReturnSuccess(MediaModel.GetList({}))
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, MediaModel.FindById(id));
    },
    Follow_UnFollow: async (req, res, next) => {
        try {
            let id = req.params.profileId;
            console.log(id);
            let profile = await ProfileSocialModel.Model.findById(req.current_user._id);
            console.log(profile);



            if (profile && profile._id) {


                if (profile._id == req.current_user._id)
                    return next('can not follow yourself')


                let index = profile.following.indexOf(mongoose.Types.ObjectId(id));
                let reData = {},
                    result;

                if (index < 0) {
                    Helper.ConsoleLog("Push Following")
                    result = await ProfileSocialModel.Model.update({ _id: req.current_user._id }, { $addToSet: { following: mongoose.Types.ObjectId(id) } });
                    reData.action = 'follow';

                    let user = await ProfileSocialModel.Model.findById(id)

                    if (user && user._id) {
                        utils.pushNoti(req.current_user, user._id, { profileId: user._id }, 103, 'vừa theo dõi bạn')
                    }
                } else {
                    Helper.ConsoleLog("Pull Following");
                    result = await ProfileSocialModel.Model.update({ _id: req.current_user._id }, { $pull: { following: mongoose.Types.ObjectId(id) } });
                    reData.action = 'unfollow'
                }

                Helper.ConsoleLog(result);
                return Helper.ReturnSuccess(res, reData)

            } else {
                return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("002"));
            }
        } catch (ex) {
            console.log(ex);
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("002"));
        }
    },
    UpdateProfileByFromApp: async (req, res, next) => {
        if (!req.current_user._id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("002"))
        }

        let appProfile = await AppProfileModel.FindByID(req.current_user._id);
        let updateResult = await ProfileSocialModel.Model.findById(req.current_user._id);
        if (appProfile && updateResult) {

            updateResult.first_name = appProfile.first_name;
            updateResult.last_name = appProfile.last_name;
            updateResult.username = appProfile.username;


            if (appProfile.status != 2) {
                updateResult.active = 0;
            } else {
                updateResult.active = 1;
            }

            if (appProfile.avatar) {
                try {
                    updateResult.avatar = {
                        url: "/" + appProfile.avatar.url
                    };
                } catch (exAvatar) {
                    console.log(exAvatar);
                }
            }

            let update = await updateResult.save()


            console.log('updateResult', update)

            return Helper.ReturnSuccess(res, update);
        } else
            next('error')
    },

    GetDetailFollowing: async (req, res, next) => {

        let profileId = req.params.profileId;
        let field = req.params.type;
        var options = {};
        if (field !== 'following' && field !== 'likes' && field !== 'tofollow')
            return next('field only choose `following, likes, tofollow `')

        let owner = req.current_user;

        console.log('eeeeeeeeeee', field)
        if (field == 'following') {
            options = {
                fields: {
                    following: 1
                }
            }

            try {

                let P = await ProfileSocialModel.FindByID(profileId, options);

                console.log('P', owner, P);

                if (!P)
                    return next('not found')

                P.following.forEach(element => {
                    let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                    if (element && element.avatar && element.avatar.url) {
                        element.avatar.url = domain + element.avatar.url
                    }
                    element.followed = 0
                    delete element.following;
                }, this)

                if (owner._id.toString() == P._id.toString()) {
                    P.following.forEach(_p => {
                        if (_p)
                            _p.followed = 1
                    }, this)

                } else {

                    for (var i = 0; i < owner.following.length; ++i) {
                        let element = owner.following[i];
                        if (element) {
                            P.following.forEach(_p => {
                                if (_p) {
                                    console.log('element', element)
                                    if (element.toString() == _p._id.toString()) {
                                        _p.followed = 1
                                    }
                                }
                            }, this)
                        }
                    }
                }

                return Helper.ReturnSuccess(res, P.following)
            } catch (error) {
                return next(error)
            }
        }

        if (field == 'likes') {
            try {
                var Post;
                Post = await PostModel.FindByID(profileId, { getlike: true }).then();
                console.log('post', Post)
                if (!Post || !Post.likes) {
                    Post = await CommentModel.FindDetailLike(profileId).then()
                    console.log('post', Post)
                }



                if (Post && Post.likes) {

                    console.log("Post Like", Post.likes);
                    Post.likes.forEach(element => {
                        if (element)
                            element.followed = 0;
                        if (element && element.avatar && element.avatar.url) {
                            let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                            element.avatar.url = domain + element.avatar.url
                        }
                    }, this)

                    Post.likes.forEach(element => {
                        /*if (element.following) {
                            element.following.forEach(e => {
                                if (e && e.toString() == owner._id.toString())
                                    element.followed = 1
                                    console.log("followed");
                            })
                        }*/
                        owner.following.forEach(e => {
                            if (e && e.toString() == element._id.toString())
                                element.followed = 1
                        })

                    }, this)

                    return Helper.ReturnSuccess(res, Post.likes)
                } else
                    return Helper.ReturnSuccess(res, [])


            } catch (error) {
                return next(error)
            }

        }

        if (field == 'tofollow') {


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


            console.log('bnott  mee', profileId, owner._id)
            try {


                var P = await ProfileSocialModel.Model.find({ following: profileId })
                    .skip(skip)
                    .limit(limit)
                    .exec();


                if (!P)
                    return next('not found')

                console.log('???', P)
                var count = 0;
                let ReData = JSON.parse(JSON.stringify(P));

                ReData.forEach(element => {
                    if (element)
                        element.followed = 0;

                    if (element && element.avatar && element.avatar.url) {
                        let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                        element.avatar.url = domain + element.avatar.url

                    }
                    // delete element.following

                }, this);


                for (var i = 0; i < ReData.length; ++i) {
                    count += 1;
                    let element = ReData[i];
                    if (element) {
                        if (owner.following) {
                            owner.following.forEach(e => {
                                if (e && e.toString() == element._id.toString())
                                    element.followed = 1
                            })
                        }
                    }

                    if (count == ReData.length) {
                        return Helper.ReturnSuccess(res, ReData)
                    }

                }

            } catch (error) {
                return next(error)
            }


        }

    },

    SearchTagName: async (req, res, next) => {
        let query = req.query;
        let keyword = query.keyword || '';
        let options = {};


        console.log('keywork tag name .....', keyword)

        //following priority

        let following = req.current_user.following || [];

        let fields = {
            first_name: 1,
            last_name: 1,
            username: 1,
            avatar: 1,
            type: 1
        };

        options.fields = fields;
        if (query) {

            if (query.page) {
                options.page = query.page
            }

            if (query.limit) {
                options.limit = query.limit;
            }

        };

        let limit = options.limit && parseInt(options.limit) || 5,
            page = options.page && parseInt(options.page) || 1,
            skip = (page - 1) * limit;

        let conditions = {}, countFollowing = {}, profiles = [];

        if (keyword) {

            if (keyword.length == 1 && !utils.checkSpecialCharacters(keyword)) {

                return Helper.ReturnSuccess(res)

            };

            let filter = [
                { keywords: { $in: utils.replaceTabKeyword(keyword) } },
                {
                    $and: [
                        { removeDiacriticsFirstname: { $gte: keyword.toLowerCase() } },
                        { removeDiacriticsFirstname: { $lte: keyword.toLowerCase() + 'z' } }
                    ]
                },
                {
                    $and: [
                        { removeDiacriticsLastname: { $gte: keyword.toLowerCase() } },
                        { removeDiacriticsLastname: { $lte: keyword.toLowerCase() + 'z' } }
                    ]

                },
                {
                    $and: [
                        { first_name: { $gte: keyword } },
                        { first_name: { $lte: keyword + 'z' } }
                    ]

                },

                {
                    $and: [
                        { last_name: { $gte: keyword } },
                        { last_name: { $lte: keyword + 'z' } }
                    ]
                }

            ];

            conditions = {
                $or: filter
            };

            following.push(req.current_user._id);


            countFollowing = {
                $and: [
                    { _id: { $in: following } },
                    conditions
                ]
            };
            let count = await ProfileSocialModel.Model.count(countFollowing).exec();

            console.log('count', countFollowing, count)
            if (count >= limit) {
                profiles = await ProfileSocialModel.GetList(countFollowing, limit, skip, options);

            } else if (count == 0) {
                profiles = await ProfileSocialModel.GetList(conditions, limit, skip, options);

            } else {
                let p = await ProfileSocialModel.GetList(countFollowing, limit, skip, options); //{ first_name: 'DES' },

                let newLimit = limit - p.length,
                    newSkip = (page - 1) * newLimit;
                console.log('newSkip', newLimit, newSkip)


                conditions = {

                    $and: [
                        { $or: filter },
                        { _id: { $nin: following } }
                    ]
                };

                let p2 = await ProfileSocialModel.GetList(conditions, newLimit, newSkip, options);

                profiles = [...p, ...p2];

            }


            return succesHanle(profiles, res)



        }






        function succesHanle(profiles, res) {
            let result = profiles.filter(element => element.first_name || element.last_name);

            result.forEach(element => {
                if (element && element.avatar && element.avatar.url) {
                    let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)
                    element.avatar.url = domain + element.avatar.url
                }

            }, this);

            return Helper.ReturnSuccess(res, result)
        }


    },

    UpdateProfile: async (req, res, next) => {

        try {

            let profile = await ProfileSocialModel.Model.findById(req.current_user._id).exec();

            if (profile)
                profile.save();

            return ReturnSuccess(res);

        } catch (error) {
            next(error)
        }

    }


}


function tokenIdForRequest(req) {
    var params = ['oh_token'],
        headers = ['oh_token'],
        cookies = ['oh_token'],
        i = 0,
        length,
        id;


    for (length = params.length; i < length; i++) {
        var param = params[i];
        // replacement for deprecated req.param()
        id = req.params && req.params[param] !== undefined ? req.params[param] :
            req.body && req.body[param] !== undefined ? req.body[param] :
                req.query && req.query[param] !== undefined ? req.query[param] :
                    undefined;

        if (typeof id === 'string') {
            return id;
        }
    }

    for (i = 0, length = headers.length; i < length; i++) {
        id = req.header(headers[i]);

        if (typeof id === 'string') {
            if (id.indexOf('Bearer ') === 0) {
                id = id.substring(7);
                // Decode from base64
                var buf = new Buffer(id, 'base64');
                id = buf.toString('utf8');
            } else if (/^Basic /i.test(id)) {
                id = id.substring(6);
                id = (new Buffer(id, 'base64')).toString('utf8');
                var parts = /^([^:]*):(.*)$/.exec(id);
                if (parts) {
                    id = parts[2].length > parts[1].length ? parts[2] : parts[1];
                }
            }
            return id;
        }
    }

    if (req.signedCookies) {
        for (i = 0, length = cookies.length; i < length; i++) {
            id = req.signedCookies[cookies[i]];

            if (typeof id === 'string') {
                return id;
            }
        }
    }
    return null;
}