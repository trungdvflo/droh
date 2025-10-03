import validator from 'validator';
import ErrorController from '../controllers/error.controller'
export default {
    ValidCreatePost: (data) =>{
        let error = {
            status : false,
            error : {}
        }
        try{
            if(!data || !data.creator){
               return error.error = ErrorController.GetErrorByCode("001");
            }

            error.status = true;
            return error;
        }catch(ex){ 
            console.log(ex);
            error.error = ErrorController.GetErrorByCode("002");
            throw ex;
        }
        return error;
    }
}