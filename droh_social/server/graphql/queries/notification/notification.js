import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { notificationType } from '../../types/notification';
// Model
import NotificationModel from '../../../models/notification'
// Controller
import NotificationController  from '../../../controllers/notification.controller'

export default {
	type: notificationType,
	name: "notification",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return NotificationModel.FindById(params.id);
	}
}
