import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
	GraphQLString
} from 'graphql'
// GraphQL Type
import { profileSocialType } from '../../types/profiles_social';
// GrapQL Model
import ProfileSocialModel  from '../../../models/profile_social';
// GrapQL Controller
import ProfileSocialController  from '../../../controllers/profile.controller';
// Helper 
import Helper from '../../../util/helper';
export default {
	type: new GraphQLList(profileSocialType),
	name: "Profiles",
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
		let sort = Helper.FormatSortGraphQL(sorts);
		skip = (page - 1) * limit; 
		return ProfileSocialModel.GetList({},limit,skip,sort);
	}
}
