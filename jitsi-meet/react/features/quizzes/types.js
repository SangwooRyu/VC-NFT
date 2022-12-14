// @flow

export type Answer = {
  /**
   * ID of user.
   */
  userId: string,

  /**
   * Name of user.
   */
  userName: string,

  /**
   * ID of the Quiz of this answer.
   */
  quizId: string,

  /**
   * An array of boolean: true if the option was chosen by the answerer, else false.
   */
  options: Array<boolean>,
};

export type Quiz = {
  /**
   * ID of the creator of this quiz.
   */
  creatorId: string,
  
  /**
   * Name of the creator of this quiz.
   * Store quiz creator name for creator exit the call.
   */
  creatorName: string,

  /**
   * The last my answer, null if skipped.
   */
  myAnswer: Answer | null,

  /**
   * The question asked by this quiz.
   */
  question: string,

  /**
   * An array of options:
   * A name, correctness of the option and a map of ids and names of answerer.
   */
  options: Array<{ name: string, isCorrect: boolean | null, answerer: Map<String, string>}>,
};
