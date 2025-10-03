import {
    GraphQLID,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLNonNull,
    GraphQLString,
    GraphQLList
} from 'graphql';

export const firebaseType = new GraphQLObjectType({
    name : "firebase",
    fields : () =>({
        _id : {
            type : new GraphQLNonNull(GraphQLID)
        },
        token : {
            type : GraphQLString
        },
        os : {
            type : GraphQLString
        }
    }) 
})