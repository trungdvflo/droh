var AIService = require('../service/ai_service');
var Helper = require('../helper/helper');
var ErrUtil = require('../error_code');
var HealthServiceModel = require('../models/health_service');
var QuestionAnswerModel = require('../models/question_answer');
var ImageService = require('../service/image')
var UserModel = require('../models/user');
var Config = require('../config/config.json')

module.exports = {
    PatientSummary : async (req,res,next)=>{
        try{
            var user = req.user;
            var query = req.query || {};
            var condition = {
                username : user.username
            }

            if (query.human_part_code){
                condition.human_part_code = query.human_part_code;
                condition.command_id = 5
            }
                
            var data = await AIService.PatientSummary(condition)
            Helper.successHandler(res, true, 200, data);

        }catch(ex){
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    },
    GetSuggestExam: async(req,res,next) =>{
        try{
            var query = req.query || {};
            query = Helper.DefaultListOption(query)
            var condition = {
                categoryType : 'examination'
            }

            if (query.status){
                condition.status = query.status
            }

            let list = await HealthServiceModel.Model.find(condition,{
                title : 1,
                code : 1,
                only : 1,
                status : 1,
                services : 1
            }).sort({ created_time : -1 }).skip(query.skip).limit(query.limit)

            let count = await  HealthServiceModel.Model.find(condition)
            Helper.successHandler(res, true, 200, {
                list : list,
                total : count
            });

        }catch(ex){
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    },
    CreateQuestion: async(req,res,next) =>{
        try{
            var data = req.body;
            // data = {
            //     question : "acbacd",
            //     username : "090891231" // patient 
            // }
            if (!data.username || !data.question)
                return Helper.successHandler(res,false,400,{},ErrUtil.GetERR('InvalidFormat', 'vi'));

            
            var user = await UserModel.Model.findOne({ username : data.username  })
            var resp = await Helper.RequestPromise({
                method : 'POST',
                url :Config.url_server +  "/question-answer",
                body : {
                    one_health_msg : {
                        senderID : user._id,
                        question : data.question
                    }
                },
                headers : {
                    oh_token : user.token
                },
                json : true
            })

            if (data.images){
                let imageIDs =[]
                for(let i =0; i < data.images.length;i++){
                    let image = await ImageService.CreateImage(data.images[i],2);
                    imageIDs.push(image._id)
                }

                if (resp.result && resp.result == "true"){
                    resp.one_health_msg
                    let update = await QuestionAnswerModel.Model.update({_id :  resp.one_health_msg._id },{ 
                        $set : {
                            images : imageIDs
                        } 
                    })
                }
            }

            Helper.successHandler(res, true, 200, resp);
            // Ai
            await AIService.SendQuesToAIAndUpdate(resp.one_health_msg)
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    }
}