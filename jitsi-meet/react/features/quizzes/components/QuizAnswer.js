// @flow

import React from 'react';
import AbstractQuizAnswer from './AbstractQuizAnswer';
import type { AbstractProps } from './AbstractQuizAnswer';
import Checkbox from '@atlaskit/checkbox';

const QuizAnswer = (props: AbstractProps) => {
  const { checkBoxes, setCheckBox, creatorName, quiz, submitAnswer, t } = props;

  return (
    <div className = 'poll-answer'>
      <div className = 'poll-header'>
        <div className = 'poll-question'>
          <span>{ quiz.question }</span>
        </div>
        <div className = 'poll-creator'>
          { t('polls.by', { name: creatorName }) }
        </div>
      </div>
      <ol className = 'poll-answer-list'>
        {
          quiz.options.map((option, index) => (
            <li
              className = 'poll-answer-container'
              key = { index }>
              <Checkbox
                isChecked = { checkBoxes[index] }
                key = { index }
                label = { <span className = 'poll-answer-option'>{ option.name }</span> }
                // eslint-disable-next-line react/jsx-no-bind
                onChange = { ev => setCheckBox(index, ev.target.checked) }
                size = 'large' />
            </li>
          ))
        }
      </ol>
      <div className = 'poll-footer poll-answer-footer' >
        <button
          aria-label = { t('polls.answer.submit') }
          className = 'poll-button poll-button-primary poll-button-shortest'
          onClick = { submitAnswer }>
          <span>{t('polls.answer.submit')}</span>
        </button>
      </div>
    </div>
  );
};

export default AbstractQuizAnswer(QuizAnswer);