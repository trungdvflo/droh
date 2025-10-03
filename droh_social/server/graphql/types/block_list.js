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
// Model 
import ProfileSocialModel from '../../models/profile_social'
import BlockModel from '../../models/block_list';
// Controller 

// Helper
import Helper from '../../util/helper';
export const blockType = new GraphQLObjectType({
    name: "Block",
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
        profile: {
            type: new GraphQLList(profileSocialType)
        },
        type: {
            type: GraphQLString
        },
        created_time: {
            type: GraphQLString,
            resolve: async (root) => {
                console.log(root.created_time);
                let newDate = new Date(root.created_time);
                return newDate.toISOString()
            }
        },
    })
})