import { takeEvery, takeLatest, throttle } from 'redux-saga'
import { call, put, all } from 'redux-saga/effects'

function* setStateSaga(ret) {
    if (ret.hasOwnProperty('data')) {
        yield put({
            type: 'setStateHealthTrackingBadgeAction',
            data: ret.data,
        });
    }
    if (ret.hasOwnProperty('callback')) {
        if (typeof (ret.callback) === 'function') {
            yield ret.callback();
        }
    }
}

export function* setStateHealthTrackingBadge() {
    yield* takeLatest("setStateHealthTrackingBadge", setStateSaga);
}

