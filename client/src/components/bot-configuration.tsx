import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { insertBotConfigSchema, type BotConfig, type GoogleSheet } from '@shared/schema';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageStepBuilder } from './message-step-builder';
import { Settings, Loader2, Save } from 'lucide-react';
import { useEffect } from 'react';

export function BotConfiguration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sheets } = useQuery<GoogleSheet[]>({
    queryKey: ['/api/google-sheet/list'],
  });

  const { data: botConfig, isLoading } = useQuery<BotConfig>({
    queryKey: ['/api/bot/config'],
  });

  const form = useForm<z.infer<typeof insertBotConfigSchema>>({
    resolver: zodResolver(insertBotConfigSchema),
    defaultValues: {
      apiToken: '',
      fromNumber: '',
      sheetId: '',
      messageSteps: [],
    },
  });

  useEffect(() => {
    if (botConfig) {
      form.reset({
        apiToken: botConfig.apiToken,
        fromNumber: botConfig.fromNumber,
        sheetId: botConfig.sheetId,
        messageSteps: botConfig.messageSteps,
      });
    }
  }, [botConfig, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertBotConfigSchema>) => {
      return await apiRequest('POST', '/api/bot/save', data);
    },
    onSuccess: () => {
      toast({
        title: 'Configuration saved!',
        description: 'Your bot configuration has been updated.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bot/config'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Save failed',
        description: error.message || 'Could not save bot configuration',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: z.infer<typeof insertBotConfigSchema>) => {
    saveMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <CardTitle>Bot Setup</CardTitle>
        </div>
        <CardDescription>
          Configure your WhatsApp API credentials and message sequence
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="apiToken"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Token *</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your API token"
                        className="font-mono"
                        data-testid="input-api-token"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Your WhatsApp API authentication token
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fromNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From Number *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="+1234567890"
                        className="font-mono"
                        data-testid="input-from-number"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Your WhatsApp business number (with country code)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sheetId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Google Sheet *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-sheet">
                        <SelectValue placeholder="Choose a connected sheet" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sheets && sheets.length > 0 ? (
                        sheets.map((sheet) => (
                          <SelectItem key={sheet.id} value={sheet.id} data-testid={`option-sheet-${sheet.id}`}>
                            {sheet.sheetName} ({sheet.contacts.length} contacts)
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No sheets connected
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Select which Google Sheet to use for contacts
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="border-t pt-6">
              <MessageStepBuilder control={form.control} name="messageSteps" />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                data-testid="button-save-config"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Configuration
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
