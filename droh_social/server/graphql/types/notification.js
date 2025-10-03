import {
    GraphQLID,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLNonNull,
    GraphQLString,
    GraphQLInputObjectType
} from 'graphql'
//GraphQ Type
import { profileSocialType } from './profiles_social'
import { postType } from './post';
import { mediaType } from './media';
// Model
import ProfileSocialModel from '../../models/profile_social';

export const extraType = new GraphQLObjectType({
    name: "Extra",
    fields: () => ({
        postId: {
            type: GraphQLID
        }
    })
})

export const notificationType = new GraphQLObjectType({
    name: "Notification",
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
        media: {
            type: mediaType
        },
        title: {
            type: GraphQLString
        },
        body: {
            type: GraphQLString
        },
        extra: {
            type: extraType
        },
        action: {
            type: GraphQLString
        },
        active: {
            type: GraphQLInt
        },
        deleted: {
            type: GraphQLInt
        },
        clicked: {
            type: GraphQLInt
        },
        created_time: {
            type: GraphQLString,
            resolve: async (root) => {
                console.log(root.created_time);
                let newDate = new Date(root.created_time);
                return newDate.toISOString()
            }
        }
    })
})


