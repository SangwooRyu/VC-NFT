// @flow

import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, IconGiftBox } from '../../../base/icons';
import { getParticipantDisplayName } from '../../../base/participants';
import { finishFloatEvent } from '../../actions';
import { COMMAND_CATCH_FLOAT_EVENT } from '../../constants';

const speed = 0.2;

const getDirection = (cnt) => {
  return parseInt(cnt / 50) % 2 === 0 ? 1 : -1;
}

const getInitPosition = () => ({ top: 0, left: Math.random() * 60 + 20, cnt: 0 });

type Props = {};

const FloatEvent = (props: Props) => {
  const [position, setPosition] = useState(getInitPosition());
  const isStarted = useSelector(state => state['features/events/floatEvent'].floatEvent.isStarted);
  const dispatch = useDispatch();
  const conference = useSelector(state => state['features/base/conference'].conference);
  const myId = useMemo(() => { return conference?.myUserId(); }, [conference]);
  const myName = useSelector(state => getParticipantDisplayName(state, myId));
  useEffect(() => {
    if (isStarted) {
      setPosition(getInitPosition());
      const interval = setInterval(() => {
        setPosition((position) => {
          return {
            top: position.top + speed,
            left: position.left + speed * getDirection(position.cnt),
            cnt: position.cnt + 1
          };
        });
      }, 20);
      return () => {
        clearInterval(interval);
      }
    }
    
  }, [isStarted]);

  useEffect(() => {
    if (position.top >= 100) {
      dispatch(finishFloatEvent());
    }
  }, [position]);

  return (
    <>
      {
        isStarted && (
          <div style={{ 
            display: 'flex', 
            cursor: 'pointer',
            position: 'absolute', 
            top: `${position.top}%`, 
            left: `${position.left}%` 
          }} onClick={() => {
            conference.sendMessage({ type: COMMAND_CATCH_FLOAT_EVENT, id: myId, name: myName });
          }}>
            <Icon size="50px" src={IconGiftBox} />
          </div>
        )
      }
    </>
  );
};

export default FloatEvent;