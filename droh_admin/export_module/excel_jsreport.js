let contApp = require('../constant');
let request = require('request')
module.exports = class ExportExcel {
    constructor(data) {
        this.server = contApp.SERVER_REPORT;
        this.route = '/ex/bytemplatedata'
        this.data = data;
    }

    Export () {
        let url = this.server  + this.route;
        return request({
            url: url,
            method: 'POST', 
            body: { 
                template: this.data.template, 
                data: this.data.data 
            }, 
            timeout: 240000, 
            json: true 
        })
    }
}

