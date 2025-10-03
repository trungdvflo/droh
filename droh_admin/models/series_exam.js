try{
    var seriesExamModel  = require('../schema')['series_exam'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : seriesExamModel
}

