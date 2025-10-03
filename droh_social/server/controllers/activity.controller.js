import ActivityModel from '../models/activity';
import Helper from '../util/helper';


export default {
    GetList: async (req,res) => {
        let query = req.query;
        return Helper.ReturnSuccess(ActivityModel.GetList({}))
    },
    FindById: async (req, res) => {
        let params = req.params;
        if (!id) {
            return Helper.ErrorHandle(res, ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res, ActivityModel.FindById(id));
    },
}