// @flow

import React, { useCallback, useEffect, useRef, useState } from 'react';
import AbstractQuizCreate from './AbstractQuizCreate';
import type { AbstractProps } from './AbstractQuizCreate';
import { CHAR_LIMIT } from '../../polls/constants';
import { Icon, IconMenu } from '../../base/icons';
import { Tooltip } from '../../base/tooltip';
import Checkbox from '@atlaskit/checkbox';

const QuizCreate = (props: AbstractProps) => {
  const {
    onSubmit,
    isSubmitDisabled,
    options,
    setOption,
    addOption,
    moveOption,
    removeOption,
    question,
    setQuestion,
    setCreateMode,
    t
  } = props;

  const [lastFocus, requestFocus] = useState(null);

  useEffect(() => {
    if (lastFocus === null) return;
    const input = optionInputs.current[lastFocus];
    if (input === undefined) return;
    input.focus();
  }, [lastFocus]);

  const checkModifiers = useCallback((ev) => {
    if (ev.key === 'Enter' && ev.metaKey) {
      ev.preventDefault();
      onSubmit();
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) {
      return;
    }
  });

  const onQuestionKeyDown = useCallback((ev) => {
    if (checkModifiers(ev)) return;
    if (ev.key === 'Enter') {
      requestFocus(0);
      ev.preventDefault();
    }
  });
  
  const optionInputs = useRef([]);
  const registerFieldRef = useCallback((i, r) => {
    if (r === null) return;
    optionInputs.current[i] = r;
  }, [optionInputs]);

  useEffect(() => {
    optionInputs.current = optionInputs.current.slice(0, options.length);
  }, [options]);

  const onOptionKeyDown = useCallback((i, ev) => {
    if (checkModifiers(ev)) return;
    if (ev.key === 'Enter') {
      addOption(i + 1);
      requestFocus(i + 1);
      ev.preventDefault();
    } else if (ev.key === 'Backspace' && ev.target.value === '' && options.length > 1) {
      removeOption(i);
      requestFocus(i > 0 ? i - 1 : 0);
      ev.preventDefault();
    } else if (ev.key === 'ArrowDown') {
      if (i === options.length - 1) {
        addOption();
      }
      requestFocus(i+1);
      ev.preventDefault();
    } else if (ev.key === 'ArrowUp') {
      if (i === 0) {
        addOption(0);
        requestFocus(0);
      } else {
        requestFocus(i-1);
      }
      ev.preventDefault();
    }
  }, [options, addOption, removeOption, requestFocus]);


  const [grabbing, setGrabbing] = useState(null);
  const interchangeHeights = (i, j) => {
    const h = optionInputs.current[i].scrollHeight;

    optionInputs.current[i].style.height = `${optionInputs.current[j].scrollHeight}px`;
    optionInputs.current[j].style.height = `${h}px`;
  };

  const onGrab = useCallback((i, ev) => {
    if (ev.button !== 0) {
        return;
    }
    setGrabbing(i);
    window.addEventListener('mouseup', () => {
      setGrabbing(_grabbing => {
        requestFocus(_grabbing);
        return null;
      });
    }, { once: true });
  });
  
  const onMouseOver = useCallback(i => {
    if (grabbing !== null && grabbing !== i) {
      interchangeHeights(i, grabbing);
      moveOption(grabbing, i);
      setGrabbing(i);
    }
  });

  return <form
    className='polls-pane-content'
    onSubmit={onSubmit}>
    <div className = 'poll-create-container poll-container'>
      <div className = 'poll-create-header'>
        { t('quizzes.create.create') }
      </div>
      <div className = 'poll-question-field'>
        <span className = 'poll-create-label'>
          { t('quizzes.create.quizQuestion') }
        </span>
        <textarea
          autoFocus = { true }
          className = 'expandable-input'
          maxLength = { CHAR_LIMIT }
          onChange = { ev => setQuestion(ev.target.value) }
          onInput = { autogrow }
          onKeyDown = { onQuestionKeyDown }
          placeholder = { t('quizzes.create.questionPlaceholder') }
          required = { true }
          row = '1'
          value = { question } />
      </div>
      <ol className = 'poll-answer-field-list'>
        {options.map((option, i) =>
          (<li
            className = { `poll-answer-field${grabbing === i ? ' poll-dragged' : ''}` }
            key = { i }
            onMouseOver = { () => onMouseOver(i) }>
            <span className = 'poll-create-label'>
              { t('quizzes.create.quizOption', { index: i + 1 })}
            </span>
            <div className = 'poll-create-option-row'>
              <textarea
                className = 'expandable-input'
                maxLength = { CHAR_LIMIT }
                onChange = { ev => setOption(i, ev.target.value) }
                onInput = { autogrow }
                onKeyDown = { ev => onOptionKeyDown(i, ev) }
                placeholder = { t('quizzes.create.answerPlaceholder', { index: i + 1 }) }
                ref = { r => registerFieldRef(i, r) }
                required = { true }
                row = { 1 }
                value = { option.name } />
              <button
                className = 'poll-drag-handle'
                onMouseDown = { ev => onGrab(i, ev) }
                tabIndex = '-1'
                type = 'button'>
                <Icon src = { IconMenu } />
              </button>
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ float: 'left' }}>
                <Checkbox
                  isChecked={option.isCorrect}
                  key={i}
                  label={<span style={{ color: '#c2c2c2', fontWeight: '400' }}>{t('quizzes.create.isCorrect')}</span>}
                  onChange={ev=>setOption(i, null, ev.target.checked)}
                  size= 'medium'
                />
              </div>
              <div style={{ float: 'right' }}>
                { options.length > 2
                && <Tooltip content = { t('quizzes.create.removeOption') }>
                  <button
                    className = 'poll-remove-option-button'
                    onClick = { () => removeOption(i) }
                    type = 'button'>
                    { t('quizzes.create.removeOption') }
                  </button>
                </Tooltip>}
              </div>
            </div>
          </li>)
        )}
      </ol>
      <div className = 'poll-add-button'>
        <button
          aria-label = { 'Add option' }
          className = 'poll-button poll-button-secondary'
          onClick = { () => {
            addOption();
            requestFocus(options.length);
          } }
          type = 'button' >
          <span>{t('quizzes.create.addOption')}</span>
        </button>
      </div>
    </div>
    <div className = 'poll-footer poll-create-footer'>
      <button
        aria-label = { t('quizzes.create.cancel') }
        className = 'poll-button poll-button-secondary poll-button-short'
        onClick = { () => setCreateMode(false) }
        type = 'button' >
        <span>{t('quizzes.create.cancel')}</span>
      </button>
      <button
        aria-label = { t('quizzes.create.send') }
        className = 'poll-button poll-button-primary poll-button-short'
        disabled = { isSubmitDisabled }
        type = 'submit' >
        <span>{t('quizzes.create.send')}</span>
      </button>
    </div>
  </form>;
};

export default AbstractQuizCreate(QuizCreate);

const autogrow = ev => {
  const el = ev.target;

  el.style.height = '1px';
  el.style.height = `${el.scrollHeight + 2}px`;
}