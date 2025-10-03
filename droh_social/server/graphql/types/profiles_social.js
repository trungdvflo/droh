import {
    GraphQLObjectType,
    GraphQLInputObjectType,
    GraphQLNonNull,
    GraphQLString,
    GraphQLInt,
    GraphQLID,
    GraphQLList
} from 'graphql';

import AppProfileModel from '../../models/app_profile';
import NotificaionModel from '../../models/notification';
import ProfileSocialModel from '../../models/profile_social';
import PostModel from '../../models/post';
// GraphQL Type 
import { appProfileType } from './app_profile';
import { notificationType } from './notification';
// Config
import Config from '../../config'
// Helper 
import Helper from '../../util/helper';

import * as utils from '../../util/utils'

let listSubdomains = Config.sub_domains
export const avatarType = new GraphQLObjectType({
    name: "Avatar",
    fields: () => ({
        url: {
            type: GraphQLString,
            resolve: (root) => {
                let domain = Helper.GetDomainFromSubDomain(Config.image_app_url)

                if (root.url.indexOf(domain) == -1) {
                    return domain + root.url;
                }
            }
        }
    })
})

export const profileSocialType = new GraphQLObjectType({
    name: "Profile",
    fields: () => ({
        _id: {
            type: GraphQLString
        },
        type: {
            type: GraphQLInt
        },
        code: {
            type: GraphQLString
        },
        active: {
            type: GraphQLInt
        },
        is_login: {
            type: GraphQLInt
        },
        first_name: {
            type: GraphQLString
        },
        last_name: {
            type: GraphQLString
        },
        username: {
            type: GraphQLString
        },
        avatar: {
            type: avatarType
        },
        app_profile: {
            type: appProfileType,
            resolve(root) {
                return AppProfileModel.FindByID(root.app_profile);
            }
        },
        post_count: {
            type: GraphQLInt,
            resolve: async (root) => {
                return PostModel.Model.count({ creator: root._id, active: 1, deleted: 0 })
            }
        },
        followed: {
            type: GraphQLInt,
            resolve(root, { }, context) {
                let owner = null;
                var check = 0;
                if (context && context.current_user && context.current_user._id) {
                    owner = context.current_user._id;
                }


                if (owner && root._id) {

                    console.log('??', context.current_user);

                    console.log('owner', owner, root)

                    /*root.following.every(function (element) {
                        if (element && element._id.toString() == owner.toString())
                            return check = 1;
                    }, this);*/

                    for (var i = 0; i < context.current_user.following.length; i++) {
                        var follower = context.current_user.following[i];

                        if (follower) {
                            if (follower.toString() == root._id.toString()) {
                                return check = 1;
                            }
                        }
                    }
                }


                return check;
            }
        },
        followed_count: {
            type: GraphQLInt,
            resolve(root) {
                let follow_count = 0;
                if (root.following)
                    follow_count = root.following.length;
                return follow_count;
            }
        },
        to_follow_count: {
            type: GraphQLInt,
            resolve: async (root) => {
                return await ProfileSocialModel.Model.count({ following: root._id });
            }
        },
        to_follow_detail: {
            type: new GraphQLList(profileSocialType),
            args: {
                limit: {
                    type: GraphQLInt
                },
                page: {
                    type: GraphQLInt
                },
                sorts: {
                    type: new GraphQLList(GraphQLString)
                }
            },
            resolve: async (root, {
                limit = 20,
                page = 1,
                sorts = "created_time_DES"
             }) => {
                let sort = Helper.FormatSortGraphQL(sorts);
                let skip = (page - 1) * limit;
                return await ProfileSocialModel.Model.find({ following: root._id })
                    .sort(sort)
                    .skip(skip)
                    .limit(limit)
                    .exec();
            }
        },
        following: {
            type: new GraphQLList(profileSocialType),
            resolve: async (root) => {
                var profile = await ProfileSocialModel.FindByID(root._id);

                console.log('??==============sd', profile)
                if (profile.following)
                    return profile.following;
                else
                    return null
            }
        },
        notifications: {
            type: new GraphQLList(notificationType)
        }
    })
})
