// @flow

import React from 'react';
import { useSelector } from 'react-redux';
import { QuizAnswer, QuizResults } from '.';

type Props = {
  quizId: string,
  setCreateMode: (boolean) => void,
}

const QuizItem = React.forwardRef<Props, HTMLElement>(({ quizId, setCreateMode }: Props, ref) => {
  const isAnswered = !!useSelector((state) => Boolean(state['features/quizzes']?.quizzes[quizId].myAnswer));

  return <div ref={ref}>
    {
      isAnswered
      ? <QuizResults key={quizId} quizId={quizId} setCreateMode={setCreateMode} />
      : <QuizAnswer quizId={quizId} />
    }
  </div>;
});

export default QuizItem;