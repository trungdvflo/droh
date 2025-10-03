
let ImageModel  = require('../models/image')
let Config = require('../config/config.json')
let fs = require('fs');

module.exports = {
    CreateImage : async (data,type)=>{
        try{
            let filename =`question_${(new Date).getTime()}.png`;
            let folder = "images";
            let dataImg = data;
            let physical_path = Config.image.physical_path;
            let separateFolder = Config.separateFolder
            let subfolder = "";

            if (type == 2)
                subfolder = "question";
            else if (type == 1)
                subfolder = "profile";
            dataImg = dataImg.replace("data:image/png;base64,", "");
            dataImg = dataImg.replace("data:image/jpeg;base64,", "");
            let bitmap = new Buffer(dataImg, "base64");
            let pathImage = `${physical_path}${folder}${separateFolder}${subfolder}${separateFolder}${filename}`
            fs.writeFileSync(pathImage, bitmap);
            let newImage = {
                url : folder + "/" + subfolder + "/" + filename + "?" + new Date().getTime(),
                physical_path : pathImage,
                type : type,
                created_time : new Date()
            }

            let image = ImageModel.Model.create(newImage);
            return image;

        }catch(ex){
            console.error(ex);
            return false;
        }
    }
}