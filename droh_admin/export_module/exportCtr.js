let excelJsReport = require('./excel_jsreport')
/**
 * @class ExportUtil
 * @property e :enum  ['EXCEL_JSREPORT','PDF_JSREPORT' ,'NODE']
 */
class ExportUtil {
    constructor(e,data) {
        this.enum = e || 'NONE';
        this.data = data;
    }

    Create() {
        switch (this.enum.toUpperCase()){
            case 'EXCEL_JSREPORT':
                let excelResp = new excelJsReport(this.data)
                return excelResp
            break;
            default: false
        }
        return false;;
    }
}

module.exports = ExportUtil

