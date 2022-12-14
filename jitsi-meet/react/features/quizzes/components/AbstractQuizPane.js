// @flow

import React, { useState } from 'react';
import type { AbstractComponent } from 'react';
import { useSelector } from 'react-redux';
import { isEnabled } from '../../av-moderation/functions';
import { isLocalParticipantModerator } from '../../base/participants';
import { useTranslation } from 'react-i18next';

export type AbstractProps = {
  createMode: boolean,
  setCreateMode: (boolean) => void,
  isModerationEnabled: boolean,
  t: Function,
};

const AbstractQuizPane = (Component: AbstractComponent<AbstractProps>) => () => {
  const [createMode, setCreateMode] = useState(false);

  // TODO: 작동하는지 확인 필요.
  const quizModerationEnabled = useSelector(isEnabled('quiz'));
  const isModerator = useSelector(isLocalParticipantModerator);

  const { t } = useTranslation();

  return (
    <Component
      createMode={createMode}
      setCreateMode={setCreateMode}
      isModerationEnabled={quizModerationEnabled && !isModerator}
      t={t}
    />
  );
};

export default AbstractQuizPane;