// @flow

import React, { useCallback, useState } from 'react';
import type { AbstractComponent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { COMMAND_NEW_QUIZ_ANSWER } from '../constants';
import { getLocalParticipant, getParticipantById } from '../../base/participants';
import { useBoundSelector } from '../../base/util/hooks';
import { createQuizEvent, sendAnalytics } from '../../analytics';
import { answerQuiz } from '../actions';
import type { Answer, Quiz } from '../types';
import { useTranslation } from 'react-i18next';

type InputProps = {
  quizId: string,
};

export type AbstractProps = {
  checkBoxes: Array<boolean>,
  setCheckBox: (number, boolean) => void,
  creatorName: string,
  quiz: Quiz,
  submitAnswer: Function,
  t: Function,
};

const AbstractQuizAnswer = (Component: AbstractComponent<AbstractProps>) => (props: InputProps) => {
  const { quizId } = props;
  const quiz: Quiz = useSelector(state => state['features/quizzes'].quizzes[quizId]);

  const conference = useSelector(state => state['features/base/conference'].conference);
  const { id: localId } = useSelector(getLocalParticipant);
  const localParticipant = useBoundSelector(getParticipantById, localId);
  const localName = localParticipant.name || 'Fellow Jitster';
  const dispatch = useDispatch();

  const [checkBoxes, setCheckBoxes] = useState(() => {
    if (quiz.myAnswer !== null) {
      return [...quiz.myAnswer.options ];
    }
    return new Array(quiz.options.length).fill(false);
  });

  const setCheckbox = (i: number, state: boolean) => {
    sendAnalytics(createQuizEvent('answer.checked'));
    setCheckBoxes((checkBoxes) => {
      return checkBoxes.map((checkBox, idx) => {
        if (i === idx) return state;
        return checkBox;
      });
    });
  };

  const submitAnswer = useCallback(() => {
    conference.sendMessage({
      type: COMMAND_NEW_QUIZ_ANSWER,
      quizId,
      userId: localId,
      userName: localName,
      options: checkBoxes,
    });

    const answer: Answer = {
      userId: localId,
      userName: localName,
      quizId: quizId,
      options: checkBoxes,
    };

    sendAnalytics(createQuizEvent('answer.sent'));
    dispatch(answerQuiz(quizId, answer));

  }, [quizId, localId, localName, checkBoxes, conference, dispatch]);
  
  const creator = useBoundSelector(getParticipantById, quiz.creatorId);

  const { t } = useTranslation();

  return (
    <Component
      checkBoxes={checkBoxes}
      setCheckBox={setCheckbox}
      creatorName={creator ? creator.name : quiz.creatorName}
      quiz={quiz}
      submitAnswer={submitAnswer}
      t={t}
    />
  );
};

export default AbstractQuizAnswer;