import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { firebaseType } from '../../types/firebase';
// Controller
import FirebaseController from '../../../controllers/firebase.controller';
// Model 
import FirebaseModel from '../../../models/firebase'

export default {
	type: firebaseType,
	name: "app_profile",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return FirebaseModel.FindById(params._id);
	}
}
