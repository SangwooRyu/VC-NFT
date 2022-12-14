// @flow

import { ReducerRegistry } from "../base/redux";

import {
  CLEAR_QUIZZES,
  RECEIVE_NEW_QUIZ,
  RECEIVE_QUIZ_ANSWER,
  ANSWER_QUIZ,
  RESET_NB_UNREAD_QUIZZES,
} from './actionTypes';
import type { Answer } from './types';

const INITIAL_STATE = {
  quizzes: {},

  // Number of unread quizzes.
  nbUnreadQuizzes: 0,
};

ReducerRegistry.register('features/quizzes', (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case CLEAR_QUIZZES: {
      return {
        ...state,
        ...INITIAL_STATE,
      };
    }
    case RECEIVE_NEW_QUIZ: {
      return {
        ...state,
        quizzes: {
          ...state.quizzes,

          [action.quizId]: action.quiz,
        },
        nbUnreadQuizzes: state.nbUnreadQuizzes + 1,
      };
    }
    case RECEIVE_QUIZ_ANSWER: {
      const { quizId, answer } = action;
      if (!(quizId in state.quizzes)) {
        console.warn(`requested quiz does not exist: quizId(${quizId})`);
        return state;
      }
      const newOptions = [];
      state.quizzes[quizId].options.forEach((option, idx) => {
        const newAnswerer = new Map(option.answerer);
        if (answer.options[idx]) {
          newAnswerer.set(answer.userId, answer.userName);
        } else {
          newAnswerer.delete(answer.userId);
        }
        newOptions.push({
          ...option,
          answerer: newAnswerer,
        });
      });
      return {
        ...state,
        quizzes: {
          ...state.quizzes,
          [quizId]: {
            ...state.quizzes[quizId],
            options: newOptions,
          },
        },
      };
    }
    case ANSWER_QUIZ: {
      const { answer, quizId } = action;
      return {
        ...state,
        quizzes: {
          ...state.quizzes,
          [quizId]: {
            ...state.quizzes[quizId],
            myAnswer: answer,
          },
        },
      };
    }
    case RESET_NB_UNREAD_QUIZZES: {
      return {
        ...state,
        nbUnreadQuizzes: 0,
      };
    }
    default:
      return state;
  }
})