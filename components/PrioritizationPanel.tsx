'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PrioritizationPanelProps {
  priorities: Record<string, number>;
  onPrioritiesUpdate: (priorities: Record<string, number>) => void;
}

interface PriorityItem {
  key: string;
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const priorityItems: PriorityItem[] = [
  {
    key: 'client_priority',
    label: 'Client Priority Level',
    description: 'How much weight to give to client priority ratings (1-5)',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 70
  },
  {
    key: 'task_fulfillment',
    label: 'Task Fulfillment Rate',
    description: 'Priority for completing requested tasks',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 85
  },
  {
    key: 'worker_fairness',
    label: 'Worker Load Fairness',
    description: 'Ensure equitable distribution of work among workers',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 60
  },
  {
    key: 'skill_matching',
    label: 'Skill Matching Accuracy',
    description: 'Prioritize matching required skills precisely',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 90
  },
  {
    key: 'phase_efficiency',
    label: 'Phase Efficiency',
    description: 'Optimize for minimal phase duration and resource usage',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 75
  },
  {
    key: 'deadline_adherence',
    label: 'Deadline Adherence',
    description: 'Prioritize meeting task deadlines and preferred phases',
    min: 0,
    max: 100,
    step: 5,
    defaultValue: 80
  }
];

const presets = {
  'maximize_fulfillment': {
    name: 'Maximize Fulfillment',
    description: 'Focus on completing as many tasks as possible',
    values: {
      client_priority: 60,
      task_fulfillment: 95,
      worker_fairness: 40,
      skill_matching: 85,
      phase_efficiency: 70,
      deadline_adherence: 90
    }
  },
  'fair_distribution': {
    name: 'Fair Distribution',
    description: 'Ensure equitable workload distribution',
    values: {
      client_priority: 50,
      task_fulfillment: 70,
      worker_fairness: 95,
      skill_matching: 80,
      phase_efficiency: 60,
      deadline_adherence: 70
    }
  },
  'minimize_workload': {
    name: 'Minimize Workload',
    description: 'Optimize for efficiency and reduced resource usage',
    values: {
      client_priority: 70,
      task_fulfillment: 60,
      worker_fairness: 80,
      skill_matching: 75,
      phase_efficiency: 95,
      deadline_adherence: 85
    }
  },
  'quality_focused': {
    name: 'Quality Focused',
    description: 'Prioritize skill matching and high-quality assignments',
    values: {
      client_priority: 80,
      task_fulfillment: 75,
      worker_fairness: 65,
      skill_matching: 95,
      phase_efficiency: 70,
      deadline_adherence: 85
    }
  }
};

export function PrioritizationPanel({ priorities, onPrioritiesUpdate }: PrioritizationPanelProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // const currentPriorities = { ...priorityItems.reduce((acc, item) => ({ ...acc, [item.key]: item.defaultValue }), {}), ...priorities };
const currentPriorities: Record<string, number> = {
    ...priorityItems.reduce<Record<string, number>>((acc, item) => {
      acc[item.key] = item.defaultValue;
      return acc;
    }, {}),
    ...priorities
  };

  const updatePriority = (key: string, value: number[]) => {
    const newPriorities = { ...currentPriorities, [key]: value[0] };
    onPrioritiesUpdate(newPriorities);
    setHasUnsavedChanges(true);
  };

  const applyPreset = (presetKey: string) => {
    const preset = presets[presetKey as keyof typeof presets];
    if (preset) {
      onPrioritiesUpdate(preset.values);
      setSelectedPreset(presetKey);
      setHasUnsavedChanges(false);
    }
  };

  const resetToDefaults = () => {
    const defaults = priorityItems.reduce((acc, item) => ({ ...acc, [item.key]: item.defaultValue }), {});
    onPrioritiesUpdate(defaults);
    setSelectedPreset('');
    setHasUnsavedChanges(false);
  };

  const saveChanges = () => {
    // In a real app, this would save to backend
    setHasUnsavedChanges(false);
  };

  return (
    <div className="space-y-6">
      {/* Preset Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Priority Presets
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedPreset} onValueChange={applyPreset}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a preset configuration" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(presets).map(([key, preset]) => (
                <SelectItem key={key} value={key}>
                  <div>
                    <div className="font-medium">{preset.name}</div>
                    <div className="text-xs text-gray-500">{preset.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex gap-2">
            <Button variant="outline" onClick={resetToDefaults} className="flex items-center gap-2">
              Reset to Defaults
            </Button>
            {hasUnsavedChanges && (
              <Button onClick={saveChanges} className="flex items-center gap-2">
                Save Changes
              </Button>
            )}
          </div>

          {selectedPreset && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <Badge variant="default" className="mb-2">
                {presets[selectedPreset as keyof typeof presets].name}
              </Badge>
              <p className="text-sm text-blue-800">
                {presets[selectedPreset as keyof typeof presets].description}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Priority Sliders */}
      <Card>
        <CardHeader>
          <CardTitle>Priority Weights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {priorityItems.map(item => (
            <div key={item.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{item.label}</h4>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono min-w-12 text-center">
                    {currentPriorities[item.key]}%
                  </span>
                </div>
              </div>
              
              <Slider
                value={[currentPriorities[item.key]]}
                onValueChange={(value) => updatePriority(item.key, value)}
                min={item.min}
                max={item.max}
                step={item.step}
                className="py-4"
              />
              
              <div className="flex justify-between text-xs text-gray-500">
                <span>Low Priority ({item.min}%)</span>
                <span>High Priority ({item.max}%)</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card> 
    </div>
  );
}

// import React, { useState } from "react";

// interface PriorityItem {
//   key: string;
//   label: string;
//   defaultValue: number;
// }

// interface Presets {
//   [presetName: string]: Record<string, number>;
// }

// interface Props {
//   priorityItems: PriorityItem[];
//   priorities: Record<string, number>;
//   updatePriority: (key: string, value: number) => void;
// }

// export default function PrioritizationPanel({
//   priorityItems,
//   priorities,
//   updatePriority
// }: Props) {
//   // Example presets - adjust as needed
//   const presets: Presets = {
//     balanced: {
//       importance: 5,
//       urgency: 5
//     },
//     highImpact: {
//       importance: 9,
//       urgency: 4
//     }
//   };

//   // ✅ FIX: Explicitly typed as Record<string, number>
//   const currentPriorities: Record<string, number> = {
//     ...priorityItems.reduce<Record<string, number>>((acc, item) => {
//       acc[item.key] = item.defaultValue;
//       return acc;
//     }, {}),
//     ...priorities
//   };

//   const [selectedPreset, setSelectedPreset] = useState<string>("");

//   const applyPreset = (presetName: string) => {
//     const presetValues = presets[presetName];
//     if (presetValues) {
//       Object.entries(presetValues).forEach(([key, value]) => {
//         updatePriority(key, value);
//       });
//       setSelectedPreset(presetName);
//     }
//   };

//   return (
//     <div>
//       <h2>Prioritization Panel</h2>
//       <div>
//         {priorityItems.map((item) => (
//           <div key={item.key}>
//             <label>{item.label}</label>
//             <input
//               type="number"
//               value={currentPriorities[item.key]}
//               onChange={(e) =>
//                 updatePriority(item.key, Number(e.target.value))
//               }
//             />
//           </div>
//         ))}
//       </div>

//       <div>
//         <h3>Presets</h3>
//         {Object.keys(presets).map((presetName) => (
//           <button
//             key={presetName}
//             onClick={() => applyPreset(presetName)}
//             style={{
//               fontWeight: presetName === selectedPreset ? "bold" : "normal"
//             }}
//           >
//             {presetName}
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// }
