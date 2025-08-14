
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, RefreshCw } from 'lucide-react';

interface NaturalLanguageSearchProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
  results: any[];
}

export function NaturalLanguageSearch({ onSearch, isSearching, results }: NaturalLanguageSearchProps) {
  const [query, setQuery] = useState('');
  const [recentQueries] = useState([
    'All tasks with duration more than 2 phases',
    'Workers available in phase 1 and 3',
    'High priority clients requesting task T001',
    'Tasks requiring JavaScript skills',
    'Workers in Engineering group with qualification level above 3'
  ]);

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query);
    }
  };

  const handleExample = (exampleQuery: string) => {
    setQuery(exampleQuery);
    onSearch(exampleQuery);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Natural Language Search
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Ask anything about your data... "
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch} disabled={isSearching || !query.trim()}>
            {isSearching ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700">Try these examples:</h4>
          <div className="flex flex-wrap gap-2">
            {recentQueries.map((example, index) => (
              <Badge
                key={index}
                variant="outline"
                className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={() => handleExample(example)}
              >
                {example}
              </Badge>
            ))}
          </div>
        </div>

        {isSearching && (
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
            <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">AI is analyzing your query...</p>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Search Results</h4>
              <Badge variant="outline">{results.length} matches found</Badge>
            </div>
            
            <div className="max-h-64 overflow-y-auto space-y-2">
              {results.map((result, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary">
                      {result.entityType}
                    </Badge>
                    <span className="font-medium text-sm">
                      {result.ClientID || result.WorkerID || result.TaskID || result.id}
                    </span>
                    {result.matchReason && (
                      <Badge variant="outline" className="text-xs">
                        {result.matchReason}
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    {result.entityType === 'clients' && (
                      <div>
                        <strong>{result.ClientName}</strong> - Priority: {result.PriorityLevel}, 
                        Tasks: {result.RequestedTaskIDs}
                      </div>
                    )}
                    {result.entityType === 'workers' && (
                      <div>
                        <strong>{result.WorkerName}</strong> - Skills: {result.Skills}, 
                        Group: {result.WorkerGroup}, Level: {result.QualificationLevel}
                      </div>
                    )}
                    {result.entityType === 'tasks' && (
                      <div>
                        <strong>{result.TaskName}</strong> - Duration: {result.Duration}, 
                        Skills: {result.RequiredSkills}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}