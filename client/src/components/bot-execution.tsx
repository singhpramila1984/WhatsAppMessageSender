import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Loader2, CheckCircle2, XCircle, Pause } from 'lucide-react';
import { BotConfig } from '@shared/schema';

interface ExecutionLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

export function BotExecution() {
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentContact, setCurrentContact] = useState('');
  const [logs, setLogs] = useState<ExecutionLog[]>([]);

  const { data: botConfig } = useQuery<BotConfig>({
    queryKey: ['/api/bot/config'],
  });

  const startBotMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/bot/start', {});
    },
    onMutate: () => {
      setIsRunning(true);
      setProgress(0);
      setLogs([]);
      addLog('Starting bot execution...', 'info');
    },
    onSuccess: (data: { totalSent: number; totalContacts: number; logs: ExecutionLog[] }) => {
      setProgress(100);
      setIsRunning(false);
      addLog(`Successfully sent messages to ${data.totalSent} out of ${data.totalContacts} contacts`, 'success');
      toast({
        title: 'Bot execution completed!',
        description: `Messages sent to ${data.totalSent} contacts.`,
      });
      
      if (data.logs) {
        data.logs.forEach(log => addLog(log.message, log.type));
      }
    },
    onError: (error: any) => {
      setIsRunning(false);
      addLog(`Error: ${error.message || 'Failed to execute bot'}`, 'error');
      toast({
        title: 'Execution failed',
        description: error.message || 'Could not complete bot execution',
        variant: 'destructive',
      });
    },
  });

  const addLog = (message: string, type: 'info' | 'success' | 'error') => {
    setLogs((prev) => [
      ...prev,
      {
        timestamp: new Date().toLocaleTimeString(),
        message,
        type,
      },
    ]);
  };

  const handleStart = () => {
    if (!botConfig) {
      toast({
        title: 'Configuration required',
        description: 'Please save your bot configuration before starting',
        variant: 'destructive',
      });
      return;
    }

    if (!botConfig.messageSteps || botConfig.messageSteps.length === 0) {
      toast({
        title: 'No message steps',
        description: 'Please add at least one message step',
        variant: 'destructive',
      });
      return;
    }

    startBotMutation.mutate();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Bot Execution</CardTitle>
            <CardDescription>
              Start sending messages to all contacts in your Google Sheet
            </CardDescription>
          </div>
          <Button
            onClick={handleStart}
            disabled={isRunning || !botConfig}
            size="lg"
            data-testid="button-start-bot"
          >
            {isRunning ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="mr-2 h-5 w-5" />
                Start Bot
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {isRunning && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium" data-testid="text-progress">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-bar" />
            {currentContact && (
              <p className="text-sm text-muted-foreground" data-testid="text-current-contact">
                Sending to: {currentContact}
              </p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Activity Log</h4>
            {logs.length > 0 && (
              <Badge variant="secondary">{logs.length} entries</Badge>
            )}
          </div>
          <ScrollArea className="h-[300px] w-full rounded-md border p-4">
            {logs.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                No activity yet. Click "Start Bot" to begin.
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2 text-sm"
                    data-testid={`log-entry-${index}`}
                  >
                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                      {log.timestamp}
                    </span>
                    {log.type === 'success' && (
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                    )}
                    {log.type === 'error' && (
                      <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                    )}
                    {log.type === 'info' && (
                      <div className="h-4 w-4 shrink-0" />
                    )}
                    <span className={log.type === 'error' ? 'text-destructive' : ''}>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
