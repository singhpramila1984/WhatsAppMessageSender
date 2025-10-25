import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { insertGoogleSheetSchema, type GoogleSheet } from '@shared/schema';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, Loader2, CheckCircle2, X, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function GoogleSheetConnection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sheets, isLoading } = useQuery<GoogleSheet[]>({
    queryKey: ['/api/google-sheet/list'],
  });

  const form = useForm<z.infer<typeof insertGoogleSheetSchema>>({
    resolver: zodResolver(insertGoogleSheetSchema),
    defaultValues: {
      sheetUrl: '',
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertGoogleSheetSchema>) => {
      return await apiRequest('POST', '/api/google-sheet/connect', data);
    },
    onSuccess: () => {
      toast({
        title: 'Sheet connected!',
        description: 'Your Google Sheet has been successfully connected.',
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/google-sheet/list'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Connection failed',
        description: error.message || 'Could not connect to the Google Sheet',
        variant: 'destructive',
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (sheetId: string) => {
      return await apiRequest('DELETE', `/api/google-sheet/${sheetId}`, {});
    },
    onSuccess: () => {
      toast({
        title: 'Sheet disconnected',
        description: 'Google Sheet has been removed.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/google-sheet/list'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Could not disconnect the sheet',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: z.infer<typeof insertGoogleSheetSchema>) => {
    connectMutation.mutate(data);
  };

  const connectedSheet = sheets && sheets.length > 0 ? sheets[0] : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sheet className="h-5 w-5 text-primary" />
          <CardTitle>Connect Google Sheet</CardTitle>
        </div>
        <CardDescription>
          Link a Google Sheet containing contact information (name and number columns required)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!connectedSheet ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="sheetUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Google Sheet URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://docs.google.com/spreadsheets/d/..."
                        data-testid="input-sheet-url"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Paste the full URL of your Google Sheet. Make sure it's shared with appropriate permissions.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                disabled={connectMutation.isPending}
                data-testid="button-connect-sheet"
              >
                {connectMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Sheet className="mr-2 h-4 w-4" />
                    Connect Sheet
                  </>
                )}
              </Button>
            </form>
          </Form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 p-4 rounded-lg border bg-card">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold" data-testid="text-sheet-name">{connectedSheet.sheetName}</h3>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <Badge variant="secondary" data-testid="text-contact-count">
                    {connectedSheet.contacts.length} contacts
                  </Badge>
                  <a
                    href={connectedSheet.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover-elevate"
                    data-testid="link-view-sheet"
                  >
                    View Sheet
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => disconnectMutation.mutate(connectedSheet.id)}
                disabled={disconnectMutation.isPending}
                data-testid="button-disconnect-sheet"
              >
                {disconnectMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <X className="h-4 w-4" />
                )}
              </Button>
            </div>

            {connectedSheet.contacts.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Preview (first 5 contacts)</h4>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Number</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {connectedSheet.contacts.slice(0, 5).map((contact, index) => (
                        <TableRow key={index} data-testid={`row-contact-${index}`}>
                          <TableCell className="font-medium">{contact.name}</TableCell>
                          <TableCell className="font-mono text-sm">{contact.number}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {connectedSheet.contacts.length > 5 && (
                  <p className="text-xs text-muted-foreground text-center">
                    and {connectedSheet.contacts.length - 5} more contacts...
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
