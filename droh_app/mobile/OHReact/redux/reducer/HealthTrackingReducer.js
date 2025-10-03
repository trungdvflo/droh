import Immutable from 'immutable';

const initialState = {
    messClient: [],
    messPT: [],
    logoutStatus: false,
}

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case 'setStateHealthTrackingBadgeAction': {
            state = Immutable.fromJS(state);
            state = state.merge({
                ...action.data,
            });
            console.log('reducer setStateHealthTrackingBadge');
            return state.toJS();
        }
        default:
            return state;
    }
}

export default reducer;
