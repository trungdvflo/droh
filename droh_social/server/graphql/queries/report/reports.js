import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
	GraphQLString
} from 'graphql'
// GraphQL Type
import { reportType } from '../../types/report';
// GrapQL Model
import ReportModel  from '../../../models/report';
// Helper 
import Helper from '../../../util/helper';
export default {
	type: new GraphQLList(reportType),
	name: "Reports",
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
        let options = {};
		let sort = Helper.FormatSortGraphQL(sorts);
		skip = (page - 1) * limit; 
		return ReportModel.GetList({},limit,skip,sort,options);
	}
}
