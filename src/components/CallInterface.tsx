import React, { useState } from 'react';
import { VideoCall } from './VideoCall';
import { AnalysisPanel } from './AnalysisPanel';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, History, Settings } from "lucide-react";

interface CallInterfaceProps {
  onEndCall: () => void;
}

export const CallInterface: React.FC<CallInterfaceProps> = ({ onEndCall }) => {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="min-h-screen bg-background p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onEndCall}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">AI Health Consultation</h1>
            <p className="text-sm text-muted-foreground">Your personal AI doctor is ready to help</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setShowHistory(!showHistory)}
          >
            <History className="w-5 h-5" />
          </Button>
          <Button variant="outline" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
        {/* Video Call - Takes up 2/3 on large screens */}
        <div className="xl:col-span-2">
          <VideoCall onEndCall={onEndCall} />
        </div>
        
        {/* Analysis Panel - Takes up 1/3 on large screens */}
        <div className="xl:col-span-1">
          <AnalysisPanel showHistory={showHistory} />
        </div>
      </div>
    </div>
  );
};