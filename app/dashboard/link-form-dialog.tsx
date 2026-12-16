'use client';

import { PencilIcon, PlusIcon } from 'lucide-react';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';
import { createLinkAction, updateLinkAction } from './actions';

type EditableLink = {
  id: number;
  originalUrl: string;
  shortCode: string;
};

export function LinkFormDialog({ link }: { link?: EditableLink }) {
  const isEditing = link !== undefined;
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setUrl(link?.originalUrl ?? '');
      setShortCode(link?.shortCode ?? '');
      setError(null);
    }
    setOpen(nextOpen);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const trimmedCode = shortCode.trim();
      const result = link
        ? await updateLinkAction({ id: link.id, url, shortCode: trimmedCode })
        : await createLinkAction({
            url,
            shortCode: trimmedCode === '' ? undefined : trimmedCode,
          });

      if (!result.success) {
        setError(result.error);
        return;
      }

      toast.add({
        type: 'success',
        title: isEditing ? 'Link updated' : 'Link created',
      });
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {isEditing ? (
        <DialogTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label="Edit link"
        >
          <PencilIcon />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit link' : 'Create a new link'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Change the destination or the short code of this link.'
                : 'Paste a long URL to get a short link you can share.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="link-url">Destination URL</FieldLabel>
              <Input
                id="link-url"
                type="url"
                placeholder="https://example.com/a/very/long/url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                aria-invalid={error ? true : undefined}
                required
                autoFocus
              />
            </Field>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="link-short-code">Short code</FieldLabel>
              <Input
                id="link-short-code"
                placeholder={isEditing ? undefined : 'Leave empty to generate one'}
                value={shortCode}
                onChange={(event) => setShortCode(event.target.value)}
                aria-invalid={error ? true : undefined}
                required={isEditing}
                minLength={3}
                maxLength={32}
              />
              <FieldDescription>
                3–32 letters, numbers, &quot;-&quot; or &quot;_&quot;.
              </FieldDescription>
              {error ? <FieldError>{error}</FieldError> : null}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Spinner data-icon="inline-start" /> : null}
              {isEditing ? 'Save changes' : 'Create link'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
