import { call, put, all } from 'redux-saga/effects';

import {
  setStateHealthTrackingBadge
} from './HealthTrackingSagas';

function* saga() {
  yield all([
    call(setStateHealthTrackingBadge)
  ])
}

export default saga;
