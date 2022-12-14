// @flow

import { getCurrentConference } from "../base/conference";
import { JitsiConferenceEvents } from "../base/lib-jitsi-meet";
import { StateListenerRegistry } from "../base/redux";
import { showNotification } from "../notifications";
import { clearQuizzes, receiveAnswer, receiveQuiz } from "./actions";
import { COMMAND_NEW_QUIZ, COMMAND_NEW_QUIZ_ANSWER } from './constants';
import type { Quiz, Answer } from './types';

StateListenerRegistry.register(
  state => getCurrentConference(state),
  (conference, store, previousConference) => {
    if (conference && conference !== previousConference) {
      
      const receiveMessage = (_, data) => {
        switch (data.type) {
          case COMMAND_NEW_QUIZ: {
            const { question, options, quizId, creatorId, creatorName } = data;
            
            const quiz: Quiz = {
              creatorId,
              creatorName,
              question,
              options: options.map(option => {
                return {
                  ...option,
                  answerer: new Map(),
                }
              }),
              myAnswer: null,
            };
            
            store.dispatch(receiveQuiz(quizId, quiz, true));
            // TODO: add notification
            break;
          }
          case COMMAND_NEW_QUIZ_ANSWER: {
            const { quizId, options, userId, userName } = data;

            const receivedAnswer: Answer = {
              userId,
              userName,
              quizId,
              options,
            };

            store.dispatch(receiveAnswer(quizId, receivedAnswer));
            break;
          }
          default:
            break;
        }
      };

      conference.on(JitsiConferenceEvents.ENDPOINT_MESSAGE_RECEIVED, receiveMessage);
      conference.on(JitsiConferenceEvents.NON_PARTICIPANT_MESSAGE_RECEIVED, receiveMessage);
      store.dispatch(clearQuizzes());
    }
  }  
)