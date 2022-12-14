// @flow

import { getCurrentConference } from "../base/conference";
import { JitsiConferenceEvents } from "../base/lib-jitsi-meet";
import { StateListenerRegistry } from "../base/redux";
import { NOTIFICATION_TIMEOUT_TYPE, NOTIFICATION_TYPE, showNotification } from "../notifications";
import { catchFloatEvent, clearFloatEvent, startFloatEvent } from "./actions";
import {
  COMMAND_START_FLOAT_EVENT,
  COMMAND_CATCH_FLOAT_EVENT,
} from './constants';


StateListenerRegistry.register(
  state => getCurrentConference(state),
  (conference, store, previousConference) => {
    if (conference && conference !== previousConference) {
      const receiveMessage = (_, data) => {
        switch (data.type) {
          case COMMAND_START_FLOAT_EVENT: {
            store.dispatch(startFloatEvent());
            break;
          }
          case COMMAND_CATCH_FLOAT_EVENT: {
            const { id, name } = data;
            store.dispatch(catchFloatEvent(id, name));
            store.dispatch(showNotification({
              appearance: NOTIFICATION_TYPE.NORMAL,
              titleKey: 'floatEvent.notification.title',
              descriptionKey: 'floatEvent.notification.description',
              descriptionArguments: { name }
            }, NOTIFICATION_TIMEOUT_TYPE.MEDIUM));
            break;
          }
        }
      };
      conference.on(JitsiConferenceEvents.ENDPOINT_MESSAGE_RECEIVED, receiveMessage);
      conference.on(JitsiConferenceEvents.NON_PARTICIPANT_MESSAGE_RECEIVED, receiveMessage);
      store.dispatch(clearFloatEvent());
    }
  }
);