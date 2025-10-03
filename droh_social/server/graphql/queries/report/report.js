import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { reportType  } from '../../types/report';
//import profileSocialModel from '../../../models/profile_social/profile_social';
import ReportModel from '../../../models/report'


export default {
	type: reportType,
	name: "Profile",
	args: {
		_id : {
            name : "ID",
            type : GraphQLID
		}
	},	
	resolve:(root,params) => {
		if(params._id){
			return ReportModel.FindById(params._id);
		}else{
			return {}
		}
	
	}
}
