import {
    GraphQLID,
    GraphQLInt,
    GraphQLObjectType,
    GraphQLList,
    GraphQLString,
    GraphQLNonNull
} from 'graphql'

export const TagIds_type = new GraphQLObjectType({
    name: "TagIds",
    fields: () => ({
        _id: {
            type: new GraphQLNonNull(GraphQLID)
        },
        start: {
            type: GraphQLInt
        },
        end: {
            type: GraphQLInt
        },
        text: {
            type: GraphQLString
        }
    })
})