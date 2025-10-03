import {
    GraphQLList,
    GraphQLString,
    GraphQLObjectType,
    GraphQLInt
} from 'graphql'
// GraphQL Type 
import { appProfileType } from '../../types/app_profile';
// Model 
import AppProfileModel from '../../../models/app_profile';
// Controller
import AppProfileController  from '../../../controllers/app_profile.controller'
// Helper
import Helper from '../../../util/helper';

export default {
    type : new GraphQLList(appProfileType),
    name : "app_profiles",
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
		}
    },
    resolve(root,{ 
        limit = 20,
        page = 1,
        sorts = [ "created_time_DES" ]
    }){
        let skip = 0;
		skip = (page - 1) * limit; 
        let sort = Helper.FormatSortGraphQL(sorts);
        console.log("Execute graphql");
        //return notificationController.GetList({},limit,skip,sort);
        return AppProfileModel.GetList({},limit,skip,sort);
    }
}
