// @flow

import React from 'react';

import AbstractQuizPane from './AbstractQuizPane';
import type { AbstractProps } from './AbstractQuizPane';
import QuizCreate from './QuizCreate';
import QuizList from './QuizList';

const QuizPane = (props: AbstractProps) => {
  const { isModerationEnabled, createMode, setCreateMode, t } = props;

  return createMode
    ? <QuizCreate setCreateMode={setCreateMode} />
    : <div className='polls-pane-content'>
        <div className='poll-container'>
          <QuizList setCreateMode={setCreateMode} />
        </div>
        {
          !isModerationEnabled && (
            <div className='poll-footer poll-create-footer'>
              <button
                aria-label={t('quizzes.create.create')}
                className='poll-button poll-button-primary'
                onClick={() => setCreateMode(true)}>
                  <span>{t('quizzes.create.create')}</span>
                </button>
            </div>
          )
        }
    </div>;
};

export default AbstractQuizPane(QuizPane);