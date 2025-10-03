//import Immutable from 'immutable';
//import { Save } from '../../common/index';

const initialState = {
    category: [[[],[]],[[],[]]],
    account: [],
    homeYear: 1996560,
    dataNewsFeed: [],
    homeMonth: 0,
    homeData: {param: [], range: []},
    chartData: [
        [[],[],[{remark: 'Tuần này'}]],
        [[],[],[{remark: 'Tháng này'}]],
        [[],[],[{remark: 'Năm nay'}]]
    ],
}

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case 'initializationDataAction': {
            // state = Immutable.fromJS(state);
            // state = state.merge({
            //     category: action.category,
            //     account: action.account,
            //     homeYear: action.homeYear,
            //     homeMonth: action.homeMonth,
            //     homeData: action.homeData,
            //     chartData: action.chartData,
            // });
            // return state.toJS()
            return {
                ...state
            }
        }
        case 'saveAccountAction': {
            // state = Immutable.fromJS(state);
            // state = state.merge({
            //     account: action.data
            // });
            // return state.toJS()
            return {
                ...state
            }
        }
        case 'updateAccount': {
            // state = Immutable.fromJS(state);
            // state = state.merge({
            //     // account: action.data
            // });
            // return state.toJS()
            return {
                ...state
            }
        }
        default:
            return state;
    }

}

export default reducer;
