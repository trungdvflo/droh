import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
	GraphQLString,
	GraphQLID
} from 'graphql'
// GraphQL Type
import { postType } from '../../types/post';
// GrapQL Model
import PostModel from '../../../models/post';
// GrapQL Controller
import PostController from '../../../controllers/post.controller';
// Helper 
import Helper from '../../../util/helper';
export default {
	type: new GraphQLList(postType),
	name: "Posts",
	args: {
		limit: {
			name: "limit",
			type: GraphQLInt
		},
		page: {
			name: "page",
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
		creator: {
			name: "creator",
			type: GraphQLID
		}
	},
	resolve: (root, {
		limit = 20,
		page = 1,
		sorts = ["created_time_DES"],
		owner = null,
		creator = null,
		current_user_following = null
	}, context, info) => {
		// Do some thing with args
		let sort = Helper.FormatSortGraphQL(sorts);
		let options = {}
		let skip = 0;
		skip = (page - 1) * limit;
		owner = context && context.current_user && context.current_user._id || owner;
		current_user_following = context && context.current_user && context.current_user.following || [];
		if (owner) {
			options.owner = owner
		}

		if (creator) {
			options.creator = creator;
		}
		if (current_user_following)
			options.current_user_following = current_user_following

				

		return PostModel.GetList({}, limit, skip, sort, options);
	}
}
