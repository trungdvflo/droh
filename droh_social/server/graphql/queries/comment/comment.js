import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { commentType } from '../../types/comment';
// Controller
import CommentController from '../../../controllers/comment.controller';
// Model 
import CommentModel from '../../../models/comment'

export default {
	type: commentType,
	name: "Comment",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return CommentModel.FindById(params._id);
	}
}
