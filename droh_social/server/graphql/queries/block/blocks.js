import {
    GraphQLList,
    GraphQLString,
    GraphQLObjectType,
    GraphQLInt,
    GraphQLID
} from 'graphql'
// GraphQL Type 
import { blockType  } from '../../types/block_list';
// Controller
import BlockController  from '../../../controllers/block.controller';
// Model
import BlockModel from '../../../models/block_list'
// Helper
import Helper from '../../../util/helper';

export default {
    type : new GraphQLList(blockType),
    name : "Block",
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
        profile : {
            type : "ProfileID",
            type : GraphQLID
        }
    },
    resolve(root,{ 
        limit = 20,
        page = 1,
        sorts = [ "created_time_ASC" ],
        profile = null
    }){
        let options = {}
        let skip = 0;
		skip = (page - 1) * limit; 
        let sort = Helper.FormatSortGraphQL(sorts);
        console.log("Execute graphql");
        console.log("sort");
        console.log(sort);
        //return notificationController.GetList({},limit,skip,sort);
        return BlockModel.GetList({},limit,skip,sort,options);
    }
}
