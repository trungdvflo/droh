import {
    GraphQLList,
    GraphQLString,
    GraphQLObjectType,
    GraphQLInt
} from 'graphql'
// GraphQL Type 
import { firebaseType } from '../../types/firebase';
// Controller
import FirebaseController  from '../../../controllers/firebase.controller';
// Model
import FirebaseModel from '../../../models/firebase'
// Helper
import Helper from '../../../util/helper';

export default {
    type : new GraphQLList(firebaseType),
    name : "firebase",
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
        return FirebaseModel.GetList({},limit,skip,sort);
    }
}
