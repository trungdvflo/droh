import BlockModel from '../models/block_list';
import Helper from '../util/helper';
import ProfileModel from '../models/profile_social';


export default {
    GetList: async (req, res) => {
        let query = req.query;
        return Helper.ReturnSuccess(BlockModel.GetList({}))
    },
    Skip_suggest: async (req, res, next) => {

        let owner = req.current_user._id,
            id = req.params.id,
            type = req.params.type;


        let profile = await ProfileModel.Model.findById(id);
        console.log('a', profile)


        if (!profile)
            return next('id profile is not exists')

        if (owner === profile._id)
            return next('can not ' + type + ' yourself')


        var data = await BlockModel.Model.findOne({
            creator: owner,
            type: type
        });

        console.log('data %& %& ', data, typeof profile._id);

        if (!data) {

            let _data = {
                type: type,
                profile: [profile._id],
                creator: owner
            };
            try {
                let created = await BlockModel.Model.create(_data);

                return Helper.ReturnSuccess(res, { action: type })

            } catch (error) {
                return next(error)

            }

        } else {


            let index = data.profile.indexOf(profile._id);

            console.log('index', data.profile, index)

            if (index < 0) {

                data.profile.push(profile._id)

                console.log('data', data.profile)

                try {


                    let updated = await data.save()

                    console.log('blokccc', updated)

                    return Helper.ReturnSuccess(res, { action: type })

                } catch (error) {

                    return next(error)
                }

            } else {
                return Helper.ReturnSuccess(res, { action: type })
            }



        }




    }

}