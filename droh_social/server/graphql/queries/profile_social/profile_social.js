import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { profileSocialType } from '../../types/profiles_social';
//import profileSocialModel from '../../../models/profile_social/profile_social';
import profileSocialModel from '../../../models/profile_social'


export default {
	type: profileSocialType,
	name: "Profile",
	args: {
		_id : {
            name : "ID",
            type : GraphQLID
		},
		appId : {
			name : "AppId",
            type : GraphQLID
		}
	},	
	resolve:(root,params) => {
		if(params._id){
			return profileSocialModel.FindByID(params._id);
		}else if (params.appId){
			return profileSocialModel.FindByAppID(params.appId);
		}else{
			return {}
		}
	
	}
}
