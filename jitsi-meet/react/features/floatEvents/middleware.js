import { MiddlewareRegistry } from "../base/redux";

MiddlewareRegistry.register(({dispatch, getState}) => next => action => {
  const result = next(action);
  return result;
});