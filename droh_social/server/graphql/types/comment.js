import {
    GraphQLID,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLList,
    GraphQLString,
    GraphQLNonNull
} from 'graphql'
// GraphQL type profileSocialType 
import { profileSocialType } from './profiles_social';
import { postType } from './post';
import { TagIds_type } from './tagIds';
// GraphQL Controller 
import ProfileSocialController from '../../controllers/profile.controller';
import CommentModel from '../../models/comment';
import PostModel from '../../models/post';
import Helper from '../../util/helper'
export const commentType = new GraphQLObjectType({
    name: "comment",
    fields: () => ({
        _id: {
            type: new GraphQLNonNull(GraphQLID)
        },
        creator: {
            type: profileSocialType
        },
        post: {
            type: postType
        },
        image: {
            type: GraphQLString
        },
        content: {
            type: GraphQLString
        },
        tagIds: {
            type: new GraphQLList(TagIds_type)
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
                return CommentModel.GetListUserLike(root._id, limit, skip, sort, {});
            }
        },
        like_count: {
            type: GraphQLInt,
            resolve: async (root) => {
                return root && root.likes && root.likes.length || 0;
            }
        },
        liked: {
            type: GraphQLInt,
            resolve: async (root, { }, context) => {
                console.log('contextttttt ', context)
                let result = 0;
                if (root.likes && root.likes.length && context && context.current_user)
                    root.likes.forEach(element => {
                        if (element.toString() == context.current_user._id.toString())
                            result = 1
                    });


                return result
            }
        },
        created_time: {
            type: GraphQLString,
            resolve: async (root) => {
                // console.log('rrrr', root)
                if (root.created_time) {
                    console.log(root.created_time);
                    let newDate = new Date(root.created_time);
                    return newDate.toISOString()
                } else
                    return null
            }
        },
        comment_count: {
            type: GraphQLInt,
            resolve: async (root) => {

                if (root.post && root.post._id)
                    return CommentModel.CommentCountByPostId(root.post._id);
                else
                    return 0
            }
        },
        modified_time: {
            type: GraphQLString,
            resolve: async (root) => {
                if (root.modified_time) {
                    let newDate = new Date(root.modified_time);
                    return newDate.toISOString()
                } else return null
            }
        },
        edited: {
            type: GraphQLInt
        },
        deleted: {
            type: GraphQLInt
        }
    })
})