// @flow

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Icon, IconHelp } from '../../base/icons';
import QuizItem from './QuizItem';

type Props = {
  setCreateMode: (boolean) => void;
}

const QuizList = ({ setCreateMode }: Props) => {
  const { t } = useTranslation();

  const quizzes = useSelector(state => state['features/quizzes'].quizzes);
  const quizListEndRef = useRef(null);

  const scrollToBottom = () => {
    if (quizListEndRef.current) {
      quizListEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [quizzes]);

  const quizIds = Object.keys(quizzes);

  return <>
    {quizIds.length === 0
      ? <div className='pane-content'>
        <Icon className='empty-pane-icon' src={IconHelp} />
        <span className='empty-pane-message'>{t('quizzes.results.empty')}</span>
      </div>
      : quizIds.map((id, idx) => (
          <QuizItem
            key={id}
            quizId={id}
            setCreateMode={setCreateMode}
            ref={quizIds.length - 1 === idx ? quizListEndRef : null}
          />
        )
      )
    }
  </>;
};

export default QuizList;