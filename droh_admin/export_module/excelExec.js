
let ExportUtil = require('./exportCtr')
module.exports = {
    /**
     * @name Export
     * @description Export to excel or pdf
     * @param {String} e : enum 
     * @param {Oject} data : Data render
     * @param {Object} otps : more access action
     */
    Export : (e,data,opts)=>{
        try{
            let Export = new ExportUtil(e,data).Create()

          
            return Export.Export();
        }catch(ex){
            console.error(ex);
        }
    },
    Enum : {
        EXCEL_JSREPORT : 'EXCEL_JSREPORT'
    }
}
