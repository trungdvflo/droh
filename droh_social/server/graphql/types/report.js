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
import { mediaType } from './media';
import { commentType } from './comment'
// GraphQL Controller 
import ProfileSocialController from '../../controllers/profile.controller';
export const reportType = new GraphQLObjectType({
    name: "Report",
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
        comment: {
            type: commentType
        },
        reason: {
            type: GraphQLString
        },
        note: {
            type: GraphQLString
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