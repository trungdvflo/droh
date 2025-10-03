import MediaModel from '../models/media';
import Helper from '../util/helper';

export default {
    GetList: async (req, res) => {
        let query = req.query;
        return Helper.ReturnSuccess(MediaModel.GetList({}))
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, MediaModel.FindById(id));
    },
    Like_Unlike_Media: async (req, res, next) => {

        let id = req.params.imageId;

        let media = await MediaModel.FindByID(id);

        if (media && media._id) {
            let index = media.likes.indexOf(req.current_user._id)
            let likes = media.likes,
                reData = {},
                liked;

            if (index < 0) {
                liked = await MediaModel.Model.findOneAndUpdate({ _id: media._id }, { $addToSet: { likes: req.current_user._id } }, { new: true });
                reData.action = 'like'
            }
            else {
                liked = await MediaModel.Model.findOneAndUpdate({ _id: media._id }, { $pull: { likes: req.current_user._id } }, { new: true });
                reData.action = 'unlike'
            }


            reData.count = liked.likes.length
            return Helper.ReturnSuccess(res, reData)


        } else
            return next('not found media')

    },
}