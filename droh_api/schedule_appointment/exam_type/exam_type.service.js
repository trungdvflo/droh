var scheduleConst = require('../schedule.const');
var ExamAreaModel = require('../exam_area/exam_area.model');
var Helper = require('../../helper/helper')
module.exports = {
    List: async function (query) {
        try {
            var list = [];
            var listSearch = scheduleConst.Exam_Types;
            var examArea = null;
            if (query.exam_area)
                examArea = await ExamAreaModel.findOne({ _id: query.exam_area })

            var isPrivate  = false;
     
            if (examArea && examArea.ung_buou && examArea.ung_buou == 'KNO4'){
                isPrivate  = true;
            }

            var loaiDV = [];
            if (query.source == 'ung_buou' && query.doctor){
                var doctors = await SearchListDoctor({ doctor_id : query.doctor });
              
                doctors.forEach(item => {
                    if (loaiDV.indexOf(item.LoaiDichVu.toString()) == -1)
                        loaiDV.push(item.LoaiDichVu.toString())
                });
            }

            //console.log(loaiDV)

            for (var i = 0; i < listSearch.length; i++) {
                let item = listSearch[i];
                if (query.source && item.view_for.indexOf(query.source) > -1) {
                    if (query.source == 'ung_buou' && !query.load_all) {
                        if (query.exam_area) {
                            if (item.ung_buou_code) {
                                if (examArea && item.ung_buou_code.indexOf(examArea.ung_buou) > -1) {
                                    if (query.doctor){
                                        if (loaiDV.indexOf(item.type) > -1)
                                            list.push(item);
                                    }else
                                        list.push(item);
                                }

                            } else {
                                if (!isPrivate){
                                    console.log('here asd')
                                    list.push(item);
                                }
                                 
                            }
                        } else {
                            if (!item.ung_buou_code || item.ung_buou_code.length == 0) {
                                list.push(item);
                            }
                        }
                    } else {
                        list.push(item);
                    }

                }
            }





            console.log(list)
            return list;
        } catch (ex) {
            console.error(ex);
            return false;
        }
    }
}

async function SearchListDoctor(params){
    try{
      // Ext : 
      // param = {
      //   doctoc_id : 1,
      //   appoint_date : '10/08/2019',
      //   shift_id : 1 ,
      //   exam_type : 1
      // }
  
      let data = {
        "MaBacSi":params.doctor_id.toString(),
        "NgayKham":"",
        "LoaiDichVu": "",
        "BuoiKham" : ""
      };
  
      var resp = await Helper.RequestPromise({
        url : scheduleConst.List_Doctor_Noi4,
        method : 'POST',
        body : data,
        json : true 
      })
  
      if (!resp.code) resp.code = '200' ;
      if (resp && resp.code =='200'){
        if (resp.list && resp.list.length > 0)
          return resp.list
      }
  
      return false;
  
    }catch(ex){
      console.error(ex);
      return false
    }
  }
  