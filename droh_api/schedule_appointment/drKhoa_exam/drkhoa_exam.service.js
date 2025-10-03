var drKhoaExamModel = require('./drkhoa_exam.model');

module.exports = {
    GenerateData : GenerateData
}

async function GenerateData(){
    var data = require('./data.json');
    data.services.forEach(async item =>  {
        
        let exam = {
            code : item.code,
            name : item.name,
            service_price : parseInt(item.service_price.replace(',','')),
            insurance_price : parseInt(item.insurance_price.replace(',',''))
        }
        //console.log(exam);
        var created = await drKhoaExamModel.create(exam);
        console.log(created);
    })
}



