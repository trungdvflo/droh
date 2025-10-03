import {
    GraphQLID,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLList,
    GraphQLString,
    GraphQLNonNull
} from 'graphql';

// GraphQL type profileSocialType 
import { profileSocialType } from './profiles_social';
// GraphQL Controller 
import ProfileSocialController from '../../controllers/profile.controller';
export const mediaType = new GraphQLObjectType({
    name: "Media",
    fields: () => ({
        _id: {
            type: new GraphQLNonNull(GraphQLID)
        },
        creator: {
            type: profileSocialType
        },
        likes: {
            type: new GraphQLList(profileSocialType)
        },
        url: {
            type: GraphQLString
        },
        thumbnail: {
            type: GraphQLString
        },
        created_time: {
            type: GraphQLString,
            resolve: async (root) => {
                console.log('dateeeeeeeee', root.created_time);

                if (root.created_time) {
                    console.log(root.created_time);
                    let newDate = new Date(root.created_time);
                    return newDate.toISOString()
                } else
                    return null
            }
        },
        edited: {
            type: GraphQLInt
        },
        deleted: {
            type: GraphQLInt
        },
        type: {
            type: GraphQLString
        }
    })
})