import AppProfileModel from '../models/app_profile';
import Helper from '../util/helper';

import ProfileModel from '../models/profile_social';




export default {

    UserType_Update: async (req, res, next) => {


        let profile_social = await ProfileModel.Model.find().exec();
        let i = 0, length = profile_social.length;
        console.log('length', profile_social.length)
        for (i; i < length; ++i) {
            let p = profile_social[i];
            console.log('test', p._id)
            let user = await AppProfileModel.FindByID(p._id);
            console.log('user', user && user.type, typeof user.type)
            if (user && user.type) {
                p.type = null;
                p.type = new Number(user.type)
                p.save()
            }

            if (i == length - 1)
                return Helper.ReturnSuccess(res)


        }


    },






    GetList: async (req, res) => {
        let query = req.query;
        return Helper.ReturnSuccess(AppProfileModel.GetList({}))
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, AppProfileModel.FindById(id));
    },
}