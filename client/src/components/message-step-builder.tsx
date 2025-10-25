import { useState } from 'react';
import { useFieldArray, useForm, Control } from 'react-hook-form';
import { MessageType, MessageStep } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Plus, GripVertical, X, MessageSquare, Image, Video, Music, FileText, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

const messageTypeIcons: Record<MessageType, any> = {
  text: MessageSquare,
  image: Image,
  video: Video,
  audio: Music,
  document: FileText,
  location: MapPin,
};

const messageTypeLabels: Record<MessageType, string> = {
  text: 'Text Message',
  image: 'Image Message',
  video: 'Video Message',
  audio: 'Audio Message',
  document: 'Document Message',
  location: 'Location Message',
};

interface MessageStepBuilderProps {
  control: Control<any>;
  name: string;
}

export function MessageStepBuilder({ control, name }: MessageStepBuilderProps) {
  const { fields, append, remove, move } = useFieldArray({
    control,
    name,
  });

  const addMessageStep = (type: MessageType) => {
    const newStep: MessageStep = {
      id: `step-${Date.now()}`,
      type,
      order: fields.length,
      data: getDefaultDataForType(type),
    };
    append(newStep);
  };

  const getDefaultDataForType = (type: MessageType): any => {
    switch (type) {
      case 'text':
        return { text: '' };
      case 'image':
        return { imageUrl: '', caption: '' };
      case 'video':
        return { videoUrl: '', caption: '' };
      case 'audio':
        return { aacUrl: '' };
      case 'document':
        return { docUrl: '', caption: '' };
      case 'location':
        return { lat: 0, long: 0, title: '' };
      default:
        return {};
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Message Steps</h3>
        <div className="flex gap-2">
          <Select onValueChange={(value) => addMessageStep(value as MessageType)}>
            <SelectTrigger className="w-[200px]" data-testid="select-add-message-type">
              <SelectValue placeholder="Add Message Step" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(messageTypeLabels).map(([type, label]) => {
                const Icon = messageTypeIcons[type as MessageType];
                return (
                  <SelectItem key={type} value={type} data-testid={`option-message-type-${type}`}>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {label}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {fields.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No message steps yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add message steps to create your automated sequence
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {fields.map((field: any, index) => {
            const Icon = messageTypeIcons[field.type];
            return (
              <Card key={field.id} className="border-l-4 border-l-primary" data-testid={`card-message-step-${index}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                        <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">{index + 1}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <Badge variant="secondary">{messageTypeLabels[field.type]}</Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      data-testid={`button-remove-step-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <MessageStepFields control={control} index={index} type={field.type} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MessageStepFieldsProps {
  control: Control<any>;
  index: number;
  type: MessageType;
}

function MessageStepFields({ control, index, type }: MessageStepFieldsProps) {
  switch (type) {
    case 'text':
      return (
        <FormField
          control={control}
          name={`messageSteps.${index}.data.text`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message Text *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter your message..."
                  className="resize-none min-h-[100px]"
                  data-testid={`input-text-${index}`}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case 'image':
      return (
        <>
          <FormField
            control={control}
            name={`messageSteps.${index}.data.imageUrl`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Image URL *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://example.com/image.jpg"
                    data-testid={`input-image-url-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`messageSteps.${index}.data.caption`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Caption (Optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Image caption..."
                    data-testid={`input-image-caption-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      );

    case 'video':
      return (
        <>
          <FormField
            control={control}
            name={`messageSteps.${index}.data.videoUrl`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Video URL *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://example.com/video.mp4"
                    data-testid={`input-video-url-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`messageSteps.${index}.data.caption`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Caption (Optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Video caption..."
                    data-testid={`input-video-caption-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      );

    case 'audio':
      return (
        <FormField
          control={control}
          name={`messageSteps.${index}.data.aacUrl`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Audio URL *</FormLabel>
              <FormControl>
                <Input
                  placeholder="https://example.com/audio.aac"
                  data-testid={`input-audio-url-${index}`}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case 'document':
      return (
        <>
          <FormField
            control={control}
            name={`messageSteps.${index}.data.docUrl`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Document URL *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://example.com/document.pdf"
                    data-testid={`input-document-url-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`messageSteps.${index}.data.caption`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Caption (Optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Document caption..."
                    data-testid={`input-document-caption-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      );

    case 'location':
      return (
        <>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={control}
              name={`messageSteps.${index}.data.lat`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Latitude *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="37.7749"
                      data-testid={`input-latitude-${index}`}
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name={`messageSteps.${index}.data.long`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Longitude *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="-122.4194"
                      data-testid={`input-longitude-${index}`}
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={control}
            name={`messageSteps.${index}.data.title`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location Title (Optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Office Location"
                    data-testid={`input-location-title-${index}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      );

    default:
      return null;
  }
}
