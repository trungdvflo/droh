import {
    GraphQLObjectType,
    GraphQLInputObjectType,
	GraphQLNonNull,
	GraphQLString,
    GraphQLInt,
	GraphQLID,
	GraphQLList
} from 'graphql';
// GraphQL Type 
import  { firebaseType } from './firebase';
// Model
import FirebaseModel from '../../models/firebase'

export const appProfileType = new GraphQLObjectType({
    name : "appProfile",
    fields: () => ({
        _id : {
            type :new GraphQLNonNull(GraphQLID)
        },
        username : {
            type : GraphQLString
        },
        password : {
            type : GraphQLString
        },
        birthday : {
            type : GraphQLString
        },
        firebase : {
            type : firebaseType,
            resolve(root){
                return FirebaseModel.FindByUserID(root._id);
            }
        }
    })
})