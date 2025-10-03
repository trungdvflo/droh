import NotificationModel from '../models/notification';
import Helper from '../util/helper';
import mongoose from 'mongoose';
import * as utils from '../util/utils'




export default {
    GetList: async (req, res, next) => {
        let query = req.query;
        let options = {};
        let fields = {
            post: 1,
            title: 1,
            body: 1,
            action: 1,
            created_time: 1,
            creator: 1,
            clicked: 1,
            extra: 1,
            type: 1,
            badge: 1,
            updated_time: 1,
            clearBadge: 1
        };

        options.fields = fields;

        if (query) {

            if (query.page) {
                options.page = query.page
            }

            if (query.limit) {
                options.limit = query.limit;
            }

        }

        let limit = parseInt(options.limit) || 20,
            page = parseInt(options.page) || 1,
            skip = (page - 1) * limit;


        let results = await NotificationModel.GetList({ creator: req.current_user._id, action: { $nin: ['logout'] } }, limit, skip, { created_time: -1 }, options);

        let updateBadge = results[0];
        console.log('updateBadge', results, updateBadge)

        if (updateBadge && updateBadge._id) {

            let updated = await NotificationModel.Model.update({ _id: updateBadge._id }, { $set: { updated_time: new Date(), clearBadge: true } })
        }


        results.forEach(element => {
            if (element.type)
                element.type = element.type.toString()
        });

        return Helper.ReturnSuccess(res, results)
    },


    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, NotificationModel.FindById(id));
    },
    Click: async (req, res, next) => {


        let id = req.params.id;

        try {

            let noti = await NotificationModel.Model.findById(mongoose.Types.ObjectId(id));

            if (noti.clicked && noti.clicked == 1)
                return Helper.ReturnSuccess(res)

            if (noti.creator.toString() == req.current_user._id.toString()) {
                let updated = await NotificationModel.Model.update({ _id: mongoose.Types.ObjectId(id) }, { $set: { clicked: 1 } }, { new: true });

                return Helper.ReturnSuccess(res)
            } else
                next('USER CAN NOT ACTION !')

        } catch (error) {
            next(error)
        }
    },

    CountNotClick: async (req, res, next) => {

        try {
            let badge;

            let data = await NotificationModel.Model.find({ creator: req.current_user._id, badge: { $exists: true }, clicked: 0, action: { $nin: ['logout'] }, clearBadge: { $exists: false } }).sort({ updated_time: -1 }).limit(1).exec();

            console.log('data noti badge', data)

            if (data && data.length)
                return Helper.ReturnSuccess(res, parseInt(data[0].badge))


            let newTimeClearBadge = await NotificationModel.Model.find({ creator: req.current_user._id, clearBadge: true, action: { $nin: ['logout'] } }).sort({ updated_time: -1 }).limit(1).exec();



            console.log("newTimeClearBadge ", newTimeClearBadge);
            if (newTimeClearBadge && newTimeClearBadge.length) {

                badge = await NotificationModel.Model.count({
                    $and: [
                        { action: { $nin: ['logout'] } },
                        { creator: req.current_user._id },
                        { clicked: 0 },
                        {
                            updated_time: { $gt: newTimeClearBadge[0].updated_time }
                        }
                    ]
                }).exec()

            } else {

                badge = await NotificationModel.Model.count({ creator: req.current_user._id, clicked: 0, action: { $nin: ['logout'] } }).exec()

            }


            console.log('badge count', badge)

            // let counts = await NotificationModel.Model.count({ creator: req.current_user._id, status: 'sent', clicked: 0 }).exec();
            return Helper.ReturnSuccess(res, badge)

        } catch (error) {
            next(error)

        }

    },

    ReadAll: async (req, res, next) => {

        try {

            let notis = await NotificationModel.Model.find(
                {
                    creator: req.current_user._id,
                    clicked: 0
                }

            ).exec();

            if (notis.length > 0) {
                let index = 0, length = notis.length

                for (index; index < length; index++) {
                    const element = notis[index];

                    let update = await NotificationModel.Model.update({ _id: element._id }, { $set: { clicked: 1 } });



                    if (index == length - 1)

                        return Helper.ReturnSuccess(res);

                }




            } else
                return Helper.ReturnSuccess(res);



        } catch (error) {
            next(error)
        }

    },

    /**
     * @param currentUser
     * @param toId
     * @param extra // {}
     * @param type //Number
     * @param content
     * @param action
     * 
     */

    Create: async (req, res, next) => {

        try {

            let body = req.body;
            let currentUser = req.current_user,
                toId = body.toId,
                extra = body.extra,
                type = body.type,
                content = body.content,
                action = body.action,
                title = body.title,
                sound = body.sound || 'default'

            let data = {
                currentUser: currentUser,
                toId: toId,
                extra: extra,
                type: type,
                content: content,
                action: content,
                title: title,
                sound: sound,

            };


            for (var key in data) {
                if (!data[key])
                    return next(key + ' is required')
            }




            let contentNoti = ''
            if (currentUser) {
                if (currentUser.first_name && currentUser.last_name)
                    contentNoti = currentUser.first_name + ' ' + currentUser.last_name
            };

            contentNoti += ' ' + content


            let noficationInfo = new NotificationModel.Model();
            noficationInfo = {
                title: contentNoti,
                body: title,
                extra: extra,
                type: type,
                post: extra.postId || null,
                action: action,
                creator: toId,
                actionId: currentUser && currentUser._id || null,
                sound: sound,
                regesToken: body.regesToken || null
            }


            let push = await NotificationModel.Create(noficationInfo);
            // console.log('push', push)

            return Helper.ReturnSuccess(res)






        } catch (error) {
            next(error)
        }




    }
}