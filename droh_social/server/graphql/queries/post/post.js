import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { postType } from '../../types/post';
// Model
import PostModel from '../../../models/post'
// Controller
import PostControler from '../../../controllers/post.controller'

export default {
	type: postType,
	name: "Post",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
		},
		owner : {
			name : "Owner",
			type :GraphQLID,
		}
	},	
	resolve:(root,params,context) => {
		let options = {};
		options.owner = context && context.current_user && context.current_user._id || params.owner || null;
		options.current_following = context.current_user && context.current_user.following || null;
		return PostModel.FindByID(params._id,options);
	}
}
