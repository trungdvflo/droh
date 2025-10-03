import { combineReducers } from 'redux';
import HealthTrackingReducer from './HealthTrackingReducer';

const rootReducer = combineReducers({
    HealthTrackingReducer: HealthTrackingReducer
});

export default rootReducer;
