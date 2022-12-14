// @flow

import React, { useCallback, useMemo, useState } from 'react';
import type { AbstractComponent } from 'react';
import { useSelector } from 'react-redux';
import { useBoundSelector } from '../../base/util/hooks';
import { getParticipantById } from '../../base/participants';
import type { Quiz } from '../types';
import { useTranslation } from 'react-i18next';

type InputProps = {
  setCreateMode: boolean => void,
  quizId: string,
};

export type AbstractProps = {
  showDetails: boolean,
  setShowDetails: Function,
  creatorName: string,
  question: string,
  options: Array<{ name: string, answerer: Array<string>, isCorrect: boolean | null }>,
  changeAnswer: () => void,
  totAnswererCnt: number,
  haveAnswered: boolean,
  isCorrect: boolean,
  correctAnswers: string,
  t: Function,
};

const AbstractQuizResults = (Component: AbstractComponent<AbstractProps>) => (props: InputProps) => {
  const { setCreateMode, quizId } = props;
  const changeAnswer = () => setCreateMode(true);
  const [showDetails, setShowDetails] = useState(false);

  const quiz: Quiz = useSelector(state => state['features/quizzes'].quizzes[quizId]);
  const creator = useBoundSelector(getParticipantById, quiz.creatorId);

  const options = useMemo(() => quiz.options.map((option) => {
    return {
      name: option.name,
      isCorrect: option.isCorrect,
      answerer: Array.from(option.answerer.values()),
    }
  }), [quiz]);

  const totAnswererCnt = useMemo(() => {
    const answerer = new Set();
    quiz.options.forEach((option) => {
      option.answerer.forEach((_, k) => {
        answerer.add(k);
      });
    });
    return answerer.size;
  }, [quiz]);

  const { t } = useTranslation();

  const isCorrect = useMemo(() => {
    if (!quiz.myAnswer) return false;
    for (let i = 0; i < quiz.myAnswer.options.length; i++) {
      if (quiz.options[i].isCorrect !== quiz.myAnswer.options[i]) return false;
    }
    return true;
  }, [quiz]);

  const correctAnswers = useMemo(() => {
    let ca = '';
    quiz.options.forEach((option) => {
      if (option.isCorrect) {
        if (ca === '') {
          ca = option.name;
        } else {
          ca += `, ${option.name}`;
        }
      }
    });
    return ca;
  }, [quiz]);

  return (
    <Component
      showDetails={showDetails}
      setShowDetails={setShowDetails}
      creatorName={creator ? creator.name : quiz.creatorName}
      question={quiz.question}
      options={options}
      changeAnswer={changeAnswer}
      totAnswererCnt={totAnswererCnt}
      haveAnswered={quiz.myAnswer !== null}
      isCorrect={isCorrect}
      correctAnswers={correctAnswers}
      t={t}
    />
  );
};

export default AbstractQuizResults;