import { call, put, all, takeEvery, takeLatest } from 'redux-saga/effects'
//import { Save, DateManager } from '../../common/index';
import {
    // initialization,
    // loadAccount,
    // loadCategory,
    // saveAccount,
    // arrangeHomeData,
    // arrangeChartData,
    sendMsgToBackendListNewsfeed
} from './DataApi';

//const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

function* initializationDataSaga(ret) {
    // yield call(initialization);
    // yield call(delay, 1000)
    // const [category, account] = yield all([
    //     call(loadCategory),
    //     call(loadAccount)
    // ])
    // const homeYear = DateManager.getYear();
    // const homeMonth = DateManager.getMonth();
    // const [homeData, chartData] = yield all([
    //     call(arrangeHomeData, account),
    //     call(arrangeChartData, account),
    // ])
    // yield put({
    //     type: 'initializationDataAction',
    //     category: category,
    //     account: account,
    //     homeYear: homeYear,
    //     homeMonth: homeMonth,
    //     homeData: homeData,
    //     chartData: chartData,
    // });
}
function* saveAccountSaga(ret) {
    // yield call(saveAccount, ret.data);
    // yield call(delay, 1000)
    // const [category, account] = yield all([
    //     call(loadCategory),
    //     call(loadAccount)
    // ])
    // const homeYear = DateManager.getYear();
    // const homeMonth = DateManager.getMonth();
    // const [homeData, chartData] = yield all([
    //     call(arrangeHomeData, account),
    //     call(arrangeChartData, account),
    // ])
    // yield put({
    //     type: 'initializationDataAction',
    //     category: category,
    //     account: account,
    //     homeYear: homeYear,
    //     homeMonth: homeMonth,
    //     homeData: homeData,
    //     chartData: chartData,
    // });
}
function* sendMsgToBackendListNewsfeedSaga() {
   const listNewsFeed = yield call(sendMsgToBackendListNewsfeed);
   console.log('listNewsFeed_saga',listNewsFeed);
    //yield call(delay, 1000)
    // const [category, account] = yield all([
    //     call(loadCategory),
    //     call(loadAccount)
    // ])
    // const homeYear = DateManager.getYear();
    // const homeMonth = DateManager.getMonth();
    // const [homeData, chartData] = yield all([
    //     call(arrangeHomeData, account),
    //     call(arrangeChartData, account),
    // ])
    // yield put({
    //     type: 'initializationDataAction',
    //     category: category,
    //     account: account,
    //     homeYear: homeYear,
    //     homeMonth: homeMonth,
    //     homeData: homeData,
    //     chartData: chartData,
    // });
}
function* updateDateSaga(ret) {

}
export function* saveAccountSagas() {
    yield* takeLatest("saveAccountSaga", saveAccountSaga);
}
export function* initializationDataSagas() {
    yield* takeLatest("initializationDataSaga", initializationDataSaga);
}
export function* sendMsgToBackendListNewsfeedSagas() {
    yield* takeLatest("ListNewsfeedSaga", sendMsgToBackendListNewsfeedSaga);
}
