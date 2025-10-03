// Model
import PostModel from '../models/post';
import ProfileSocialModel from '../models/profile_social';
import CommentModel from '../models/comment';
import MediaModel from '../models/media';
import ReportModel from '../models/report';


// Controller 
import ErrorController from './error.controller';
import Validator from '../validator/validator';
// Util 
import PushNotifcation from '../util/push-notification';
import Helper from '../util/helper';
// Config
import Config from '../config'

import * as utils from '../util/utils'



export default {
    Create: async (req, res, next) => {
        let body = req.body;
        if (!body.id)
            return next('id can not blank')

        if (!body.type)
            return next('type can not blank')
        if (!body.reason)
            return next('reason is required. Please choose one or more reasons  [`spam`,`terrorism`,`reactionary`,`sensitive`]')
        body.creator = req.current_user._id
        let type = body.type
        body[type] = body.id
        try {
            delete body.id
            let report = await ReportModel.Model.create(body);
            return Helper.ReturnSuccess(res, report)

        } catch (error) {
            return next(error)
        }
    }

}