'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BusinessRule, DataEntity } from '@/app/page';
import { Settings, Plus, Trash2, Sparkles, Lightbulb } from 'lucide-react';

interface RulesBuilderProps {
  rules: BusinessRule[];
  clients: DataEntity[];
  workers: DataEntity[];
  tasks: DataEntity[];
  onRulesUpdate: (rules: BusinessRule[]) => void;
}

export function RulesBuilder({ rules, clients, workers, tasks, onRulesUpdate }: RulesBuilderProps) {
  const [newRuleText, setNewRuleText] = useState('');
  const [isGeneratingRule, setIsGeneratingRule] = useState(false);
  const [ruleType, setRuleType] = useState<string>('');
  const [suggestions] = useState([
    'Tasks T001 and T002 should always run together',
    'Engineering workers should not exceed 4 tasks per phase',
    'High priority clients get preference in phase 1',
    'Tasks requiring JavaScript must be assigned to qualified developers',
    'No worker should work more than 3 consecutive phases'
  ]);

  const ruleTypes = [
    { value: 'co-run', label: 'Co-Run Tasks' },
    { value: 'load-limit', label: 'Load Limit' },
    { value: 'phase-window', label: 'Phase Window' },
    { value: 'skill-match', label: 'Skill Matching' },
    { value: 'precedence', label: 'Precedence Override' },
    { value: 'custom', label: 'Custom Rule' }
  ];

  const generateRuleFromText = async () => {
    if (!newRuleText.trim()) return;

    setIsGeneratingRule(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const newRule: BusinessRule = {
      id: `rule_${Date.now()}`,
      type: ruleType || 'custom',
      name: newRuleText.slice(0, 50) + (newRuleText.length > 50 ? '...' : ''),
      description: newRuleText,
      config: {
        generatedFrom: 'natural-language',
        originalText: newRuleText,
        // AI would generate appropriate configuration based on the text
      },
      active: true
    };

    onRulesUpdate([...rules, newRule]);
    setNewRuleText('');
    setRuleType('');
    setIsGeneratingRule(false);
  };

  const removeRule = (ruleId: string) => {
    onRulesUpdate(rules.filter(rule => rule.id !== ruleId));
  };

  const toggleRule = (ruleId: string) => {
    onRulesUpdate(rules.map(rule => 
      rule.id === ruleId ? { ...rule, active: !rule.active } : rule
    ));
  };


  return (
    <div className="space-y-6">
      {/* Rule Creation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Create Business Rules with AI
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <label className="text-sm font-medium">Rule Type</label>
            <Select value={ruleType} onValueChange={setRuleType}>
              <SelectTrigger>
                <SelectValue placeholder="Select rule type" />
              </SelectTrigger>
              <SelectContent>
                {ruleTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Describe your rule</label>
            <Textarea
              placeholder="e.g., 'Tasks T001 and T002 should always be assigned to the same worker' or 'Engineering team members cannot work more than 5 hours per phase'"
              value={newRuleText}
              onChange={(e) => setNewRuleText(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={generateRuleFromText}
              disabled={isGeneratingRule || !newRuleText.trim()}
              className="flex items-center gap-2"
            >
              {isGeneratingRule ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Generating Rule...
                </>
              ) : (
                <>
                  Generate Rule
                </>
              )}
            </Button>
          </div>

          {/* <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Suggestions based on your data:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors"
                  onClick={() => useSuggestion(suggestion)}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </div> */}
        </CardContent>
      </Card>

      {/* Existing Rules */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              Business Rules ({rules.length})
            </CardTitle>
            <Badge variant="outline">
              {rules.filter(r => r.active).length} Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {rules.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg font-medium mb-2">No rules created yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rules.map(rule => (
                <div
                  key={rule.id}
                  className={`p-4 rounded-lg border transition-all ${
                    rule.active ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium">{rule.name}</h4>
                        <Badge
                          variant={rule.active ? 'default' : 'secondary'}
                          className={rule.active ? 'bg-green-600' : ''}
                        >
                          {rule.active ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">{rule.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                      {rule.config.originalText && (
                        <div className="text-xs text-gray-500 bg-white p-2 rounded border">
                          <span className="font-medium">Original input:</span> "{rule.config.originalText}"
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleRule(rule.id)}
                      >
                        {rule.active ? 'Disable' : 'Enable'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeRule(rule.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}