import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
	GraphQLString
} from 'graphql'
// GraphQL Type
import { mediaType } from '../../types/media';
// GrapQL Model
import MediaModel  from '../../../models/media';
// GrapQL Controller
import MediaController  from '../../../controllers/media.controller';
// Helper 
import Helper from '../../../util/helper';
export default {
	type: new GraphQLList(mediaType),
	name: "multimedia",
	args: {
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
		}
	},	
	resolve:(root,{
		limit =  20,
		page = 1,
		sorts = [ "created_time_DES" ]
	}) => {
		// Do some thing with args
		let skip = 0;
		skip = (page - 1) * limit; 
		let sort = Helper.FormatSortGraphQL(sorts);
		return MediaModel.GetList({},limit,skip,sort);
	}
}
