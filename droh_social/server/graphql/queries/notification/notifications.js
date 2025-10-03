import {
    GraphQLList,
    GraphQLString,
    GraphQLObjectType,
    GraphQLInt
} from 'graphql'
// GraphQL Type 
import { notificationType } from '../../types/notification';
// Model 
import NotificationModel from '../../../models/notification';
// Controller
import NotificationController from '../../../controllers/notification.controller'
// Helper
import Helper from '../../../util/helper';

export default {
    type: new GraphQLList(notificationType),
    name: "Notifications",
    args: {
        limit: {
            name: "limit",
            type: GraphQLInt
        },
        skip: {
            name: "skip",
            type: GraphQLInt
        },
        sorts: {
            name: "sort",
            type: new GraphQLList(GraphQLString)
        }
    },
    resolve(root, {
        limit = 20,
        skip = 0,
        owner = null,
        sorts = ["created_time_DES"]
    }, context) {
        let sort = Helper.FormatSortGraphQL(sorts);
        console.log("Execute graphql");

        owner = context && context.current_user && context.current_user._id || owner

        return NotificationModel.GetList({ creator: owner }, limit, skip, sort);
    }
}
