/**
 * Created by Admin on 8/2/2017.
 */
/**
 * Created by Admin on 7/31/2017.
 */
var fs = require('fs');
var XLSX = require('xlsx');
var Helper = require("./helper");
var Export = {
    writeExcel : function (dataWrite,fileName,callback) {
        try{
            //format data json
            var options = {
                bookType:'xlsx',
                bookSST:false,
                type:'binary'
            }

            // Check folder images
            if (!fs.existsSync( appRoot + "/template/")) {
                fs.mkdirSync( appRoot + "/template/");
            }

            if (!fs.existsSync( appRoot + "/out_export/")) {
                fs.mkdirSync( appRoot + "/out_export/");
            }


            var workBook = XLSX.readFile( appRoot +  '/template/template.xlsx',options);

            var worksheet = XLSX.utils.json_to_sheet(dataWrite)
            workBook.SheetNames[0]= "thống kê";

            /* Load the worksheet object */
            workBook.Sheets["thống kê"] = worksheet;
            XLSX.writeFile(workBook, appRoot +  "/out_export/"+fileName+".xlsx", options)

            callback(null,fileName+".xlsx");
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = Export;