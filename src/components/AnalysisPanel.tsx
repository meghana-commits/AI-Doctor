import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Heart, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Trash2,
  Shield
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisPanelProps {
  showHistory?: boolean;
}

// Mock data for demonstration
const mockSymptoms = [
  "Mild headache for 2 hours",
  "Slight fatigue",
  "No fever detected"
];

const mockRecommendations = [
  "Stay hydrated - drink plenty of water",
  "Get adequate rest",
  "Monitor symptoms for changes",
  "Consider over-the-counter pain relief if needed"
];

const mockSessions = [
  {
    id: 1,
    date: "Today, 2:30 PM",
    severity: "mild",
    symptoms: "Headache, fatigue",
    duration: "8 min"
  },
  {
    id: 2,
    date: "Yesterday, 10:15 AM", 
    severity: "moderate",
    symptoms: "Sore throat, cough",
    duration: "12 min"
  }
];

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ showHistory = false }) => {
  const [activeTab, setActiveTab] = useState(showHistory ? "history" : "analysis");
  const [distressLevel] = useState(25); // Mock distress level
  const currentSeverity = "mild";

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "mild": return "text-severity-mild bg-severity-mild/10 border-severity-mild/20";
      case "moderate": return "text-severity-moderate bg-severity-moderate/10 border-severity-moderate/20";
      case "critical": return "text-severity-critical bg-severity-critical/10 border-severity-critical/20";
      default: return "text-muted-foreground bg-muted/10 border-muted/20";
    }
  };

  return (
    <div className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">Advice</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        
        <div className="flex-1 overflow-hidden">
          {/* Real-time Analysis */}
          <TabsContent value="analysis" className="h-full space-y-4 overflow-y-auto">
            {/* Distress Monitor */}
            <Card className="shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Heart className="w-4 h-4 text-primary" />
                  Distress Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Progress value={distressLevel} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Low</span>
                    <span className="font-medium">{distressLevel}%</span>
                    <span className="text-muted-foreground">High</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Assessment */}
            <Card className="shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="w-4 h-4 text-primary" />
                  AI Interpretation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium">Severity:</span>
                    <Badge className={cn("capitalize", getSeverityColor(currentSeverity))}>
                      {currentSeverity}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Detected Symptoms:</h4>
                    <ul className="space-y-1">
                      {mockSymptoms.map((symptom, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                          {symptom}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Voice Activity */}
            <Card className="shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Voice Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                    <span className="text-success font-medium">Listening</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recommendations */}
          <TabsContent value="recommendations" className="h-full space-y-4 overflow-y-auto">
            <Card className="shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockRecommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-accent rounded-lg">
                      <div className="w-1.5 h-1.5 bg-success rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Medical Disclaimer */}
            <Card className="bg-warning/5 border-warning/20 shadow-soft">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-warning mb-1">Medical Disclaimer</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      This assessment is not a medical diagnosis. For persistent or severe symptoms, 
                      consult a healthcare professional.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Session History */}
          <TabsContent value="history" className="h-full space-y-4 overflow-y-auto">
            <Card className="shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  Recent Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockSessions.map((session) => (
                    <div key={session.id} className="p-3 border border-input-border rounded-lg hover:bg-accent transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{session.date}</span>
                        <Badge className={cn("text-xs", getSeverityColor(session.severity))}>
                          {session.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{session.symptoms}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{session.duration}</span>
                        <Button variant="ghost" size="sm" className="h-auto p-1">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};