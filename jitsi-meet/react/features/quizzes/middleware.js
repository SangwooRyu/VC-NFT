// @flow

import { MiddlewareRegistry } from "../base/redux";
import { playSound } from "../base/sounds";
import { INCOMING_MSG_SOUND_ID } from "../chat/constants";
import { RECEIVE_NEW_QUIZ } from "./actionTypes";

MiddlewareRegistry.register(({dispatch, getState}) => next => action => {
  const result = next(action);

  switch (action.type) {
    case RECEIVE_NEW_QUIZ: {
      const state = getState();
      if (checkQuizzesTabOpened(state, action.notify)) {
        dispatch(playSound(INCOMING_MSG_SOUND_ID));
      }
      break;
    }
  }

  return result;
});

const checkQuizzesTabOpened = (state, notify) => {
  const isChatOpen: boolean = state['features/chat'].isOpen;
  const isQuizzesTabFocused: boolean = state['features/chat'].isQuizzesTabFocused;

  return (notify && (!isChatOpen || !isQuizzesTabFocused));
};
