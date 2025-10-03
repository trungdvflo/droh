import {
    GraphQLID,
    GraphQLString,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLList,
    GraphQLNonNull
} from 'graphql';
// Graph QL Type 
import { profileSocialType } from './profiles_social'
// Controller
import ProfileSocialController from '../../controllers/profile.controller';
import Post from '../../controllers/profile.controller';


export const activityType = new GraphQLObjectType({
    name: "activity",
    fields: () => ({
        _id: {
            type: new GraphQLNonNull(GraphQLID)
        },
        creator: {
            type: profileSocialType
        },
        post: {
            type: new GraphQLNonNull(GraphQLID)
        },
        comment: {
            type: new GraphQLNonNull(GraphQLID)
        },
        media: {
            type: new GraphQLNonNull(GraphQLID)
        },
        created_time: {
            type: GraphQLString
        },
        active: {
            type: GraphQLInt
        },
        deleted: {
            type: GraphQLInt
        },
        action: {
            type: GraphQLString
        }
    })
})