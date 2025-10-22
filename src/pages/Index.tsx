import React, { useState } from 'react';
import { LandingPage } from '@/components/LandingPage';
import { CallInterface } from '@/components/CallInterface';

const Index = () => {
  const [isInCall, setIsInCall] = useState(false);

  const handleStartCall = () => {
    setIsInCall(true);
  };

  const handleEndCall = () => {
    setIsInCall(false);
  };

  if (isInCall) {
    return <CallInterface onEndCall={handleEndCall} />;
  }

  return <LandingPage onStartCall={handleStartCall} />;
};

export default Index;
