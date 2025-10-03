import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { appProfileType } from '../../types/app_profile';
// Controller
import AppProfileController from '../../../controllers/app_profile.controller';
// Model 
import AppProfileModel  from '../../../models/app_profile';

export default {
	type: appProfileType,
	name: "app_profile",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return AppProfileModel.FindByID(params._id);
	}
}
