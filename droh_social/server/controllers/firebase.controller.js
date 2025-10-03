import FirebaseModel from '../models/firebase';
import Helper from '../util/helper';

export default {
    GetList : async (req,res) => {
        let query = req.query;
        return Helper.ReturnSuccess(FirebaseModel.GetList({}))
    },
    FindById : async  (req,res) => {
        let params = req.params;
        if (!id){
            return Helper.ErrorHandle(res,ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res,FirebaseModel.FindById(id));      
    }
}