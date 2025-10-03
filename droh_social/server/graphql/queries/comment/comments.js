import {
    GraphQLList,
    GraphQLString,
    GraphQLObjectType,
    GraphQLInt,
    GraphQLID
} from 'graphql'
// GraphQL Type 
import { commentType  } from '../../types/comment';
// Controller
import CommentController  from '../../../controllers/comment.controller';
// Model
import CommentModel from '../../../models/comment'
// Helper
import Helper from '../../../util/helper';

export default {
    type : new GraphQLList(commentType),
    name : "Comment",
    args : {
        limit : {
			name : "limit",
			type : GraphQLInt
		},
		page : {
			name : "page",
			type : GraphQLInt
		},
		sorts : {
			name : "sort",
			type : new GraphQLList(GraphQLString)
        },
        postId : {
            type : "PostID",
            type : GraphQLID
        }
    },
    resolve(root,{ 
        limit = 20,
        page = 1,
        sorts = [ "created_time_ASC" ],
        postId = null
    }){
        let options = {}
        let skip = 0;
		skip = (page - 1) * limit; 
        let sort = Helper.FormatSortGraphQL(sorts);
        console.log("Execute graphql");
        if (postId){
            options.post = postId
        }
        console.log("sort");
        console.log(sort);
        //return notificationController.GetList({},limit,skip,sort);
        return CommentModel.GetList({},limit,skip,sort,options);
    }
}
