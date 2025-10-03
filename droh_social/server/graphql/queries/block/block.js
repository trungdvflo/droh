import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
// GraphQL Type 
import { blockType  } from '../../types/block_list';

// Model
import BlockModel from '../../../models/block_list'
// Helper
import Helper from '../../../util/helper';

export default {
	type: blockType,
	name: "Block",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return BlockModel.FindByID(params._id);
	}
}
