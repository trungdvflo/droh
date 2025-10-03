import Immutable from 'immutable';

const initialState = {
  tokenNotFound: false,
  modalVisible: true,
  tabHomeInfo:{
    type: 'dat_kham',
    indexSelected: 1,
  },
  viewedProfileList: [],
  listProfile: []
}

const reducer = (state = initialState, action) => {
  switch (action.type) {
      case 'setStateGlobalAction': {
        console.log('setStateGlobalAction',action.data);
        state = Immutable.fromJS(state);
        state = state.merge({
          ...action.data,
        });
        return state.toJS()
      }
      default:
          return state;
  }

}

export default reducer;
