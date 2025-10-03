const ApptRoomModel = require('./room.model');
const ApptRoomService = require('./room.service');
const Helper = require('../../helper/helper');
const ErrUtil = require('../../error_code');
const MSSQLHelper = require('../../helper/mssql_connect');
const moment = require("moment");
module.exports = {
    LIST : async function(req,res,next){
        try{
            var query = req.query || {};
            var lists = await ApptRoomService.List(query);
            var {list, count} = lists;
    
            if (!list)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))

            if (query.source == 'nhi_dong'){
                list = JSON.parse(JSON.stringify(list));
                var today = moment().format('YYYY-MM-DD');
                var futureDay = moment().add(7,'days').format('YYYY-MM-DD');
                var dsPhong = [];
                list.forEach(el => {
                    dsPhong.push(el.nhi_dong.num);
                });
                var records = await MSSQLHelper.CountSTT(today,futureDay,null,dsPhong,'TH','wait_regis');
                if (records &&  records.recordset &&records.recordset.length > 0){
                    records.recordset.forEach(ele => {
                       list = list.map(p => {
                            if (p['nhi_dong'].num == ele['Phong'])
                                p.count = ele.count;
                            return p
                       })
                    })

                    list.sort((a,b)=>{
                        return b.count - a.count
                    })
                }
            }

            Helper.successHandler(res,true,200,{ list : list , count : count })
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    }
}