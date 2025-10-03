
// import { Save } from '../../common/index';
var OHModel = require('../../controls/OHModel'); 
var OHConfig = require('../../controls/OHConfig');
import AsyncStorage from '@react-native-community/async-storage';

// export function initialization() {
//     return new Promise((resolve) => {
//         Save.initialization();
//         resolve();
//     });
// }
// export function loadCategory() {
//     return new Promise((resolve) => {
//         let data = Save.getCategory();
//         resolve(data);
//     });
// }
// export function loadAccount() {
//     return new Promise((resolve) => {
//         let data = Save.loadAccount();
//         resolve(data);
//     });
// }
// export function arrangeHomeData(data) {
//     return new Promise((resolve) => {
//         let homes = Save.arrangeHomeData(data);
//         resolve(homes);
//     });
// }
// export function arrangeChartData(data) {
//     return new Promise((resolve) => {
//         let charts = Save.arrangeChartData(data);
//         resolve(charts);
//     });
// }
// export function saveAccount(data) {
//     return new Promise((resolve) => {
//         Save.saveAccount(data);
//         resolve();
//     });
// }
export function saveAccount(data) {
    return new Promise((resolve) => {
        Save.saveAccount(data);
        resolve();
    });
}

export function sendMsgToBackendListNewsfeed() {
    return new Promise((resolve,reject) => {
        AsyncStorage.getItem("ID").then((result) => {
            let page = 1;
            var url = OHConfig.ohDomainSocialNetwork + '/api/post/list?owner=' + result + '&limit=10&page=' + page;
            var _body = {};
            OHModel.sendMsgToBackend(url, _body, 'GET', (data)=>{
                resolve(data)
            })
        }).done();
    });
}
