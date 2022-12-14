// @flow

import React, { useCallback, useState } from 'react';
import type { AbstractComponent } from 'react';
import { useSelector } from 'react-redux';
import { COMMAND_NEW_QUIZ } from '../constants';
import { getParticipantDisplayName } from '../../base/participants';
import { createQuizEvent, sendAnalytics } from '../../analytics';
import { useTranslation } from 'react-i18next';

type InputProps = {
  setCreateMode: boolean => void,
};

export type AbstractProps = InputProps & {
  onSubmit: Function,
  isSubmitDisabled: boolean,
  options: Array<{ name: string, isCorrect: boolean }>,
  setOption: (number, ?string, ?boolean) => void,
  addOption: (?number) => void,
  moveOption: (number, number) => void,
  removeOption: (number) => void,
  question: string,
  setQuestion: string => void,
  t: Function,
};

const AbstractQuizCreate = (Component: AbstractComponent<AbstractProps>) => (props: InputProps) => {
  const { setCreateMode } = props;
  
  const conference = useSelector(state => state['features/base/conference'].conference);
  const myId = conference.myUserId();
  const myName = useSelector(state => getParticipantDisplayName(state, myId));

  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<Array<{ name: string, isCorrect: boolean }>>([{ name: '', isCorrect: false }, { name: '', isCorrect: false }]);
  
  const onSubmit = useCallback((ev) => {
    if (ev) {
      ev.preventDefault();
    }
    
    const o = options.filter(option => option.name.trim().length > 0);

    if (o.length < 2) return;

    conference.sendMessage({
      type: COMMAND_NEW_QUIZ,
      quizId: Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(36),
      creatorId: myId,
      creatorName: myName,
      question,
      options: o,
    });

    sendAnalytics(createQuizEvent('created'));

    setCreateMode(false);
  }, [conference, question, options]);

  const isSubmitDisabled = question.trim().length <= 0 || options.filter(option => option.name.trim().length > 0).length < 2;

  const setOption = (i, optionName: ?string, isCorrect: ?boolean) => {
    setOptions((options) => {
      return options.map((option, idx) => {
        if (idx === i) {
          return {
            name: optionName ? optionName : option.name,
            isCorrect: typeof isCorrect === 'boolean' ? isCorrect : option.isCorrect,
          }
        } else {
          return option;
        }
      })
    });
  };
  const addOption = (i: ?number) => {
    if (i === null || i === undefined) i = options.length;
    if (typeof i !== 'number') return;
    sendAnalytics(createQuizEvent('option.added'));
    setOptions((options) => {
      const newOptions = options.map((option) => ({ name: option.name, isCorrect: false }));
      // $FlowFixMe
      newOptions.splice(i, 0, { name: ''});
      return newOptions;
    });
  };
  const moveOption = (i, j) => {
    sendAnalytics(createQuizEvent('option.moved'));
    setOptions((options) => {
      const targetOption = options[i];
      const newOptions = options.filter((_, idx) => i !== idx);
      newOptions.splice(j, 0, targetOption);
      return newOptions;
    })
  };
  const removeOption = (i) => {
    if (options.length <= 2) return;

    sendAnalytics(createQuizEvent('option.removed'));
    setOptions((options) => {
      return options.filter((_, idx) => i !== idx);
    });
  };

  const { t } = useTranslation();

  return (
    <Component 
      setCreateMode={setCreateMode}
      onSubmit={onSubmit}
      isSubmitDisabled={isSubmitDisabled}
      options={options}
      setOption={setOption}
      addOption={addOption}
      moveOption={moveOption}
      removeOption={removeOption}
      question={question}
      setQuestion={setQuestion}
      t={t}
    />
  )
};

export default AbstractQuizCreate;