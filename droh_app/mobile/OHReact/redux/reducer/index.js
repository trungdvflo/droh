import { combineReducers } from 'redux';
import DataReducer from './DataReducer';
import SocialNetworkReducer from './SocialNetworkReducer';
import HealthTrackingReducer from './HealthTrackingReducer';
import GlobalReducer from './GlobalReducer';

const rootReducer = combineReducers({
    DataReducer: DataReducer,
    SocialNetworkReducer: SocialNetworkReducer,
    HealthTrackingReducer: HealthTrackingReducer,
    GlobalReducer: GlobalReducer
});

export default rootReducer;
