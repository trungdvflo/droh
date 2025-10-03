import Immutable from 'immutable';
//import { Save } from '../../common/index';

const initialState = {
  isLoading: true,
  isShowHint: false,
  firstName: null,
  lastName: null,
  avatarUrl: '',
  dataNewsFeed: [],
  rerenderListSuggest: false,
  contentSuggest: [],
  tabSelected: 0,
  tokenNotFound: false,
}

const reducer = (state = initialState, action) => {
  switch (action.type) {
      case 'setStateAction': {
        console.log('rêducer_setStateAction',action.data);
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
