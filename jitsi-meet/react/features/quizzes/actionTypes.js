// @flow

/**
 * The type of the action which signals that we need to clear all quizzes from the state.
 * For example we are entered or exited from conference.
 * 
 * {
 *   type: "CLEAR_QUIZZES",
 * }
 */
export const CLEAR_QUIZZES = 'CLEAR_QUIZZES';

/**
 * The type of the action which signals that a new quiz was received from XMPP.
 * 
 * {
 *   type: "RECEIVE_NEW_QUIZ",
 *   quiz: Quiz,
 *   quizId: string,
 *   notify: boolean,
 * }
 */
export const RECEIVE_NEW_QUIZ = 'RECEIVE_NEW_QUIZ';

/**
 * The type of the action which signals that a new answer was received from XMPP.
 * 
 * {
 *   type: "RECEIVE_QUIZ_ANSWER",
 *   answer: Answer,
 *   quizId: string,
 * }
 */
export const RECEIVE_QUIZ_ANSWER = 'RECEIVE_QUIZ_ANSWER';

/**
 * The type of the action which answers a quiz myself.
 * 
 * {
 *   type: "ANSWER_QUIZ",
 *   answer: Answer,
 *   quizId: string,
 * }
 */
export const ANSWER_QUIZ = 'ANSWER_QUIZ';

/**
 * The type of the action triggered when the quiz tab in chat plane is closed
 * 
 * {
 *   type: "RESET_NB_UNREAD_QUIZZES"
 * }
 */
export const RESET_NB_UNREAD_QUIZZES = 'RESET_NB_UNREAD_QUIZZES';