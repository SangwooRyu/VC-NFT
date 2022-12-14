// @flow

import React from 'react';
import AbstractQuizResults from './AbstractQuizResults';
import type { AbstractProps } from './AbstractQuizResults';

const QuizResults = (props: AbstractProps) => {
  const {
    changeAnswer,
    creatorName,
    options,
    question,
    showDetails,
    setShowDetails,
    totAnswererCnt,
    haveAnswered,
    isCorrect,
    correctAnswers,
    t,
  } = props;

  return (
    <div className = 'poll-results'>
      <div className = 'poll-header'>
        <div className = 'poll-question'>
          <strong>{ question }</strong>
        </div>
        <div className = 'poll-creator'>
          { t('polls.by', { name: creatorName }) }
        </div>
        <div className='poll-question'>
          <strong>{isCorrect ? t('quizzes.results.correct') : t('quizzes.results.wrong')}</strong>
          <div>
            {`${t('quizzes.results.correctAnswer')} ${correctAnswers === '' ? t('quizzes.results.null') : correctAnswers}`}
          </div>
        </div>
      </div>
      <ol className = 'poll-result-list'>
        {options.map(({ name, answerer, isCorrect }, index) =>
          (<li key = { index }>
            <div className = 'poll-answer-header'>
              <span className = 'poll-answer-vote-name' >{name}</span>
            </div>
            <div className = 'poll-answer-short-results'>
              <span className = 'poll-bar-container'>
                <div
                  className = 'poll-bar'
                  style = {{ width: `${totAnswererCnt === 0 ? 0 : Math.floor(answerer.length / totAnswererCnt) * 100}%` }} />
              </span>
              <div className = 'poll-answer-vote-count-container'>
                <span className = 'poll-answer-vote-count'>({answerer.length}) {totAnswererCnt === 0 ? 0 : Math.floor(answerer.length / totAnswererCnt) * 100}%</span>
              </div>
            </div>
            { showDetails && answerer && answerer.length > 0
              && <ul className = 'poll-answer-voters'>
                {answerer.map((a, idx) =>
                  <li key = {idx}>{a}</li>
                )}
              </ul>
            }
          </li>)
        )}
      </ol>
      <div className = { 'poll-result-links' }>
        <a
          className = { 'poll-detail-link' }
          onClick = { () => setShowDetails(show => !show) }>
          {showDetails ? t('polls.results.hideDetailedResults') : t('polls.results.showDetailedResults')}
        </a>
      </div>
    </div>
  );
};

export default AbstractQuizResults(QuizResults);