import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Stethoscope, MessageSquare, Activity } from "lucide-react";

interface LandingPageProps {
  onStartCall: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartCall }) => {
  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <header className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">VocalWell AI</h1>
              <p className="text-sm text-muted-foreground">Your AI Health Companion</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            Your Personal
            <span className="bg-gradient-primary bg-clip-text text-transparent"> AI Doctor</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Get immediate health assessments through voice and video consultations. 
            Our AI analyzes your symptoms, expressions, and provides personalized recommendations.
          </p>
          
          <Button 
            variant="call" 
            size="xl"
            onClick={onStartCall}
            className="mb-4"
          >
            Start AI Health Call
          </Button>
          
          <p className="text-sm text-muted-foreground">
            Free • No registration required • Completely private
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="shadow-soft hover:shadow-medical transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Voice Analysis</h3>
              <p className="text-sm text-muted-foreground">Speak naturally about your symptoms and get instant transcription</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft hover:shadow-medical transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Facial Monitoring</h3>
              <p className="text-sm text-muted-foreground">AI detects distress levels through facial expression analysis</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft hover:shadow-medical transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Smart Assessment</h3>
              <p className="text-sm text-muted-foreground">Color-coded severity analysis with actionable recommendations</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft hover:shadow-medical transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Privacy First</h3>
              <p className="text-sm text-muted-foreground">Your data stays private with optional session history</p>
            </CardContent>
          </Card>
        </div>

        {/* Medical Disclaimer */}
        <Card className="bg-warning/5 border-warning/20 shadow-soft">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-warning flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-warning mb-2">Important Medical Disclaimer</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This AI health companion is an educational tool and does not provide medical diagnosis. 
                  Always consult with a licensed healthcare professional for medical advice. 
                  In case of emergency, contact your local emergency services immediately.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};