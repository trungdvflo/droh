import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { activityType } from '../../types/activity';
// Model
import ActivityModel from '../../../models/activity'
// Controller
import ActivityController  from '../../../controllers/activity.controller'

export default {
	type: activityType,
	name: "Activity",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return ActivityModel.FindById(params.id);
	}
}
