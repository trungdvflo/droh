
var moment = require('moment');

export const getDateFormat = (dateData) => {
    let today = new Date();
    let date = new Date(dateData);
    let dateText = date.getDate() < 10 ? '0' + date.getDate() : date.getDate();
    let monthText = (date.getMonth() + 1) < 10 ? '0' + (date.getMonth() + 1) : (date.getMonth() + 1);
    let yearText = date.getFullYear();
    
    let day = date.getDate() - today.getDate();
    let month = date.getMonth() - today.getMonth();
    let year = yearText - today.getFullYear();
    if (day === 0 && month === 0 && year === 0) {
        return 'Hôm nay';
    } else if (day === -1 && month === 0 && year === 0) {
        return 'Hôm qua';
    } else if (day === 1 && month === 0 && year === 0) {
        return 'Ngày mai';
    }
    return dateText + '/' + monthText + '/' + yearText;
}

export const getTimeFormat = (dateData) => {
    let date = new Date(dateData);
    let hour = date.getHours() < 10 ? '0' + date.getHours() : date.getHours();
    let minute = date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes();
    return hour + ':' + minute;
}

export const healthKitRead = () => {
    let data = ["Height", "Weight", "StepCount", "HeartRate", "BloodGlucose", "BloodPressureDiastolic", "BloodPressureSystolic"];
    return data;
}