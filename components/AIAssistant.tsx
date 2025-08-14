'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DataEntity, ValidationError } from '@/app/page';
import { Bot, Lightbulb, Zap, RefreshCw, CheckCircle, X } from 'lucide-react';

interface AIAssistantProps {
  data: {
    clients: DataEntity[];
    workers: DataEntity[];
    tasks: DataEntity[];
  };
  validationErrors: ValidationError[];
  onSuggestionApply: (suggestion: any) => void;
}

interface Suggestion {
  id: string;
  type: 'data_fix' | 'rule_recommendation' | 'optimization';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  action?: any;
}

export function AIAssistant({ data, validationErrors, onSuggestionApply }: AIAssistantProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([
    {
      id: '1',
      type: 'data_fix',
      title: 'Missing skill mappings detected',
      description: 'Found 3 tasks requiring "JavaScript" but no workers have this exact skill. Consider adding this skill to qualifying workers.',
      confidence: 85,
      impact: 'high',
      action: { type: 'add_skill', skill: 'JavaScript', workers: ['W001', 'W003'] }
    },
    {
      id: '2',
      type: 'rule_recommendation',
      title: 'Co-run opportunity identified',
      description: 'Tasks T001 and T002 are frequently requested together by high-priority clients. Consider creating a co-run rule.',
      confidence: 92,
      impact: 'medium',
      action: { type: 'create_rule', rule: 'co-run', tasks: ['T001', 'T002'] }
    },
    {
      id: '3',
      type: 'optimization',
      title: 'Load balancing suggestion',
      description: 'Worker W005 is available in all phases but currently underutilized. Consider adjusting load limits.',
      confidence: 78,
      impact: 'low',
      action: { type: 'adjust_load', worker: 'W005', suggestion: 'increase' }
    }
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [appliedSuggestions, setAppliedSuggestions] = useState<string[]>([]);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // In a real implementation, this would call an AI service
    // to analyze the data and generate suggestions
    setIsAnalyzing(false);
  };

  const applySuggestion = (suggestion: Suggestion) => {
    onSuggestionApply(suggestion.action);
    setAppliedSuggestions(prev => [...prev, suggestion.id]);
  };

  const dismissSuggestion = (suggestionId: string) => {
    setDismissedSuggestions(prev => [...prev, suggestionId]);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'bg-green-100 text-green-800';
    if (confidence >= 75) return 'bg-blue-100 text-blue-800';
    if (confidence >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-orange-100 text-orange-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const activeSuggestions = suggestions.filter(s => 
    !appliedSuggestions.includes(s.id) && !dismissedSuggestions.includes(s.id)
  );

  return (
    <Card className="h-fit sticky top-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            AI Assistant
          </CardTitle>
          {/* <Button
            size="sm"
            variant="outline"
            onClick={runAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : (
              <Zap className="h-3 w-3" />
            )}
          </Button> */}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAnalyzing && (
          <Alert className="bg-purple-50 border-purple-200">
            <Bot className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-purple-800">
              <div className="font-medium mb-1">AI is analyzing your data...</div>
              <div className="text-sm">Looking for optimization opportunities and potential issues</div>
            </AlertDescription>
          </Alert>
        )}

        {/* Data Summary */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">Data Overview</h4>
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="flex justify-between">
              <span>Total Records:</span>
              <Badge variant="outline" className="text-xs">
                {data.clients.length + data.workers.length + data.tasks.length}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span>Validation Errors:</span>
              <Badge variant={validationErrors.length > 0 ? 'destructive' : 'default'} className="text-xs">
                {validationErrors.length}
              </Badge>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        {activeSuggestions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-sm text-gray-700">AI Suggestions</h4>
            </div>
            
            {activeSuggestions.map(suggestion => (
              <div key={suggestion.id} className="p-3 border rounded-lg space-y-2">
                <div className="flex items-start justify-between">
                  <h5 className="font-medium text-xs">{suggestion.title}</h5>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => dismissSuggestion(suggestion.id)}
                    className="h-4 w-4 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                
                <p className="text-xs text-gray-600 leading-relaxed">
                  {suggestion.description}
                </p>
                
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${getConfidenceColor(suggestion.confidence)}`}>
                    {suggestion.confidence}% confident
                  </Badge>
                  <Badge className={`text-xs ${getImpactColor(suggestion.impact)}`}>
                    {suggestion.impact} impact
                  </Badge>
                </div>
                
                <Button
                  size="sm"
                  onClick={() => applySuggestion(suggestion)}
                  className="w-full text-xs"
                  variant="outline"
                >
                  Apply Suggestion
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Applied Suggestions */}
        {appliedSuggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-gray-700 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              Applied ({appliedSuggestions.length})
            </h4>
            <div className="space-y-1">
              {suggestions.filter(s => appliedSuggestions.includes(s.id)).map(suggestion => (
                <div key={suggestion.id} className="text-xs p-2 bg-green-50 border border-green-200 rounded">
                  {suggestion.title}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* {activeSuggestions.length === 0 && !isAnalyzing && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800 text-sm">
              Your data looks great! No immediate suggestions at this time.
            </AlertDescription>
          </Alert>
        )} */}
      </CardContent>
    </Card>
  );
}