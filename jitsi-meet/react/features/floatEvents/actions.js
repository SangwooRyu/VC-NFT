// @flow

import {
  CLEAR_FLOAT_EVENT,
  START_FLOAT_EVENT,
  CATCH_FLOAT_EVENT,
  FINISH_FLOAT_EVENT,
} from './actionTypes';

export const clearFloatEvent = () => {
  return {
    type: CLEAR_FLOAT_EVENT,
  };
};

export const startFloatEvent = () => {
  return {
    type: START_FLOAT_EVENT,
  };
};

export const catchFloatEvent = (id: string, name: string) => {
  return {
    type: CATCH_FLOAT_EVENT,
    catcherId: id,
    catcherName: name,
  };
};

export const finishFloatEvent = () => {
  return {
    type: FINISH_FLOAT_EVENT,
  }
}