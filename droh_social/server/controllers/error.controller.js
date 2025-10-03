import ErrorModel from '../models/error_code';
import Helper from '../util/helper';

export default {
    GetList : async (req,res) => {
        let query = req.query;
        return Helper.ReturnSuccess(ErrorModel.GetList({}))
    },
    FindById : async  (req,res) => {
        let params = req.params;
        if (!id){
            return Helper.ErrorHandle(res,ErrorController.GetErrorByCode("001"));
        }

        return Helper.ReturnSuccess(res,ErrorModel.FindById(id));      
    },
    WriteFileErrorFromDatabase :async () =>{
        await ErrorModel.WriteFileErrorFromDatabase();
        return;
    },
    GetErrorByCode : (code) =>{
        return ErrorModel.GetErrorByCode(code);
    }   
}