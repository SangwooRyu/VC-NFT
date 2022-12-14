// @flow

import { ReducerRegistry } from '../base/redux';

import {
  CLEAR_FLOAT_EVENT,
  START_FLOAT_EVENT,
  CATCH_FLOAT_EVENT,
  FINISH_FLOAT_EVENT,
} from './actionTypes';

const INITIAL_STATE = {
  floatEvent: {
    lastCatcherId: undefined,
    lastCatcherName: undefined,
    isStarted: false,
  }
};

ReducerRegistry.register('features/events/floatEvent', (state= INITIAL_STATE, action) => {
  switch (action.type) {
    case CLEAR_FLOAT_EVENT: {
      return {
        ...state,
        ...INITIAL_STATE,
      };
    }
    case START_FLOAT_EVENT: {
      return {
        ...state,
        floatEvent: {
          ...state.floatEvent,
          isStarted: true,
        }
      };
    }
    case CATCH_FLOAT_EVENT: {
      return {
        ...state,
        floatEvent: {
          lastCatcherId: action.catcherId,
          lastCatcherName: action.catcherName,
          isStarted: false,
        }
      };
    }
    case FINISH_FLOAT_EVENT: {
      return {
        ...state,
        floatEvent: {
          ...state.floatEvent,
          isStarted: false,
        }
      };
    }
    default:
      return state;
  }
});