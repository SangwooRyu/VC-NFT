// @flow

import {
  CLEAR_QUIZZES,
  RECEIVE_NEW_QUIZ,
  RECEIVE_QUIZ_ANSWER,
  ANSWER_QUIZ,
  RESET_NB_UNREAD_QUIZZES,
} from './actionTypes';
import type { Answer, Quiz } from './types';

/**
 * Action to signal that existing quizzes needs to be cleared from state.
 * 
 * @returns {{
 *   type: "CLEAR_QUIZZES"
 * }}
 */
export const clearQuizzes = () => {
  return { 
    type: CLEAR_QUIZZES,
  };
};

/**
 * Action to signal that a new quiz was received.
 * 
 * @param {string} quizId - The id of the incoming quiz.
 * @param {Quiz} quiz - The incoming Quiz object.
 * @param {boolean} notify - Whether to send or not a notification.
 * @returns {{
 *   type: "RECEIVE_NEW_QUIZ",
 *   quiz: Quiz,
 *   quizId: string,
 *   notify: boolean,
 * }}
 */
export const receiveQuiz = (quizId: string, quiz: Quiz, notify: boolean) => {
  return {
    type: RECEIVE_NEW_QUIZ,
    quiz,
    quizId,
    notify,
  };
};

/**
 * Action to signal that a new answer was received.
 * 
 * @param {string} quizId - The id of the incoming quiz.
 * @param {Answer} answer - The incoming Answer object.
 * @returns {{
 *   type: "RECEIVE_QUIZ_ANSWER",
 *   answer: Answer,
 *   quizId: string,
 * }}
 */
export const receiveAnswer = (quizId: string, answer: Answer) => {
  return {
    type: RECEIVE_QUIZ_ANSWER,
    quizId,
    answer,
  };
};

/**
 * Action to signal when answers a quiz myself.
 * 
 * @param {string} quizId - The id of the quiz.
 * @param {Answer} answer - The Answer object by local.
 * @returns {{
 *   type: "ANSWER_QUIZ",
 *   answer: Answer,
 *   quizId: string,
 * }}
 */
export const answerQuiz = (quizId: string, answer: Answer) => {
  return {
    type: ANSWER_QUIZ,
    quizId,
    answer,
  };
};

/**
 * Action to signal the closing of the quizzes tab.
 * 
 * @returns {{
 *   type: "RESET_NB_UNREAD_QUIZZES" 
 * }}
 */
export const resetNbUnreadQuizzesMessages = () => {
  return {
    type: RESET_NB_UNREAD_QUIZZES,
  };
};