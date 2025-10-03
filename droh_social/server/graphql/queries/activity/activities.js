import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
	GraphQLString
} from 'graphql'
// GraphQL Type
import { activityType } from '../../types/activity';
// GrapQL Model
import ActivvityModel  from '../../../models/activity';
// GrapQL Controller
import ActivityController  from '../../../controllers/activity.controller';
// Helper 
import Helper from '../../../util/helper';
export default {
	type: new GraphQLList(activityType),
	name: "activities",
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
		let skip = 0;
		skip = (page - 1) * limit; 
		// Do some thing with args
		let sort = Helper.FormatSortGraphQL(sorts);
		return ActivvityModel.GetList({},limit,skip,sort);
	}
}
