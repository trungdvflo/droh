// import mongoose from 'mongoose';
// import Connection from '../connection';
// import Helper from '../util/helper';
// import * as Utils from '../util/utils';
// import { _ } from 'underscore';
// import profile_social from './profile_social';



// //to do
// //save contact user 
// // 2 option

// // `
// // 1. save one data have array phones + status
// // 2. save each phone each data  + status
// // if(1)



// // `


// const Schema = mongoose.Schema;

// const ContactSchema = new Schema({

//     profileId: {
//         type: Schema.Types.ObjectId
//     },
//     phones: [
//         {
//             value: { type: Number },
//             status: { type: String, lowercase: true, enum: ['new', 'suggested', 'non-suggest', 'followed'] },
//             profileId: { type: Schema.Types.ObjectId }
//         }
//     ],
//     created_time: {
//         type: Date,
//         default: Date.now
//     },
//     updated_time: {
//         type: Date,
//         default: Date.now
//     },
//     deleted: {
//         type: Number,
//         default: 0
//     },

// }, { collection: "contacts", versionKey: false })


// async function uniquePhone(params) {

//     for (let index = 0; index < params.length; index++) {
//         const element = params[index];

//         let data = await profile_social.Model.findOne({ username: element }).exec();
//         if (data) {
         
//             //contact details 

//         }

//     }



// }