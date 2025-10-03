import {
	GraphQLList,
	GraphQLInt,
	GraphQLObjectType,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull
} from 'graphql'
import { mediaType } from '../../types/media';
// Model
import MediaModel from '../../../models/media'
// Controller
import MediaController  from '../../../controllers/media.controller';

export default {
	type: mediaType,
	name: "Media",
	args: {
		_id : {
            name : "ID",
            type : new GraphQLNonNull(GraphQLID)
        }
	},	
	resolve:(root,params) => {
		return MediaModel.FindById(params.id);
	}
}
