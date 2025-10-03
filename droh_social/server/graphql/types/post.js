import {
    GraphQLObjectType,
    GraphQLList,
    GraphQLString,
    GraphQLInt,
    GraphQLNonNull,
    GraphQLID
} from 'graphql'
// GraphQL Type
import { profileSocialType } from './profiles_social';
import { commentType } from './comment';
import { mediaType } from './media';
import { TagIds_type } from './tagIds';
// Model 
import ProfileSocialModel from '../../models/profile_social'
import PostModel from '../../models/post';
import CommnentModel from '../../models/comment';
// Controller 
import ProfileSocialController from '../../controllers/profile.controller'
// Helper
import Helper from '../../util/helper';
export const postType = new GraphQLObjectType({
    name: "Post",
    fields: () => ({
        _id: {
            type: new GraphQLNonNull(GraphQLID)
        },
        creator: {
            type: profileSocialType,
            resolve: async (root) => {
                var result = await ProfileSocialModel.Model.findById(root.creator).exec();
                return result;
            }
        },
        type: {
            type: GraphQLString
        },
        active: {
            type: GraphQLInt
        },
        action: {
            type: GraphQLString
        },
        deleted: {
            type: GraphQLInt
        },
        edit: {
            type: GraphQLInt
        },
        content: {
            type: GraphQLString
        },
        images: {
            type: new GraphQLList(mediaType)
        },
        video: {
            type: mediaType
        },
        link: {
            type: GraphQLString
        },
        likes: {
            type: new GraphQLList(profileSocialType),
            args: {
                limit: {
                    name: "limit",
                    type: GraphQLInt
                },
                skip: {
                    name: "skip",
                    type: GraphQLInt
                },
                sorts: {
                    name: "sort",
                    type: new GraphQLList(GraphQLString)
                },
                owner: {
                    name: "owner",
                    type: GraphQLID
                },
                page: {
                    type: GraphQLInt,
                    name: "page"
                }
            },
            resolve: async (root, {
                limit = 20,
                skip = 0,
                page = 1,
                sorts = ["created_time_DESC"],
                owner = null
            }, context) => {
                console.log("Like info");
                let sort = Helper.FormatSortGraphQL(sorts);
                return PostModel.GetListUserLike(root._id, limit, skip, sort, {});
            }
        },
        liked: {
            type: GraphQLInt
        },
        created: {
            type: GraphQLInt
        },
        followed: {
            type: GraphQLInt
        },
        like_count: {
            type: GraphQLInt,
            resolve: async (root) => {
                let result = await PostModel.LikeCount(root._id);
                return result;
            }
        },
        has_more_comment: {
            type: GraphQLInt
        },
        reports: {
            type: new GraphQLList(profileSocialType)
        },
        comments: {
            type: new GraphQLList(commentType),
            args: {
                limit: {
                    name: "limit",
                    type: GraphQLInt
                },
                skip: {
                    name: "skip",
                    type: GraphQLInt
                },
                sorts: {
                    name: "sort",
                    type: new GraphQLList(GraphQLString)
                },
                owner: {
                    name: "owner",
                    type: GraphQLID
                },
                page: {
                    type: GraphQLInt,
                    name: "page"
                }
            },
            resolve: async (root, {
                limit = 20,
                skip = 0,
                page = 1,
                sorts = ["created_time_DESC"],
                owner = null
            }, context) => {

                var postId = root._id;
                // Do some thing with args
                let sort = Helper.FormatSortGraphQL(sorts);
                let options = {
                    limit: limit,
                    page: page,
                    skip: skip,
                    sort: sort
                }
                console.log('sort comment', sort)
                if (owner) {
                    options.owner = owner
                }
                let comment = await CommnentModel.FindByPostID(postId, options);


                return comment
            }
        },
        hashtag: {
            type: new GraphQLList(GraphQLString)
        },
        tagIds: {
            type: new GraphQLList(TagIds_type)
        },
        comment_count: {
            type: GraphQLInt,
            resolve: async (root) => {
                let result = await CommnentModel.CommentCountByPostId(root._id);
                return result;
            }
        },
        created_time: {
            type: GraphQLString,
            resolve: async (root) => {
                // console.log(root.created_time);
                let newDate = new Date(root.created_time);
                return newDate.toISOString()
            }
        },
        modified_time: {
            type: GraphQLString,
            resolve: async (root) => {
                let newDate = new Date(root.modified_time);
                return newDate.toISOString()
            }
        }
    })
})